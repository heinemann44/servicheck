import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function create(ordemData) {
  const result = await database.query({
    text: `
      INSERT INTO ordens_servico (cliente_id, veiculo_id, oficina_id, data_entrada, previsao_entrega, status, observacoes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;`,
    values: [
      ordemData.cliente_id,
      ordemData.veiculo_id,
      ordemData.oficina_id,
      ordemData.data_entrada || new Date().toISOString(),
      ordemData.previsao_entrega || null,
      ordemData.status || "NAO_FINALIZADO",
      ordemData.observacoes || null,
    ],
  });

  const ordem = result.rows[0];

  // Auto-popular checklist a partir dos itens padrao da oficina
  const checklistPadraoResult = await database.query({
    text: `
      SELECT categoria, nome
      FROM checklist_padrao
      WHERE oficina_id = $1 AND ativo = true
      ORDER BY categoria ASC, ordem ASC;`,
    values: [ordemData.oficina_id],
  });

  if (checklistPadraoResult.rowCount > 0) {
    const insertValues = checklistPadraoResult.rows
      .map(
        (_, i) =>
          `($1, $${i * 2 + 2}, $${i * 2 + 3}, 'NAO_VERIFICADO')`,
      )
      .join(", ");

    const insertParams = [ordem.id];
    checklistPadraoResult.rows.forEach((item) => {
      insertParams.push(item.categoria);
      insertParams.push(item.nome);
    });

    await database.query({
      text: `
        INSERT INTO checklist_itens (ordem_servico_id, categoria, nome, status)
        VALUES ${insertValues};`,
      values: insertParams,
    });
  }

  return ordem;
}

async function findOneById(id) {
  const result = await database.query({
    text: `
      SELECT *
      FROM ordens_servico
      WHERE id = $1
      LIMIT 1;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Ordem de servico nao encontrada.",
      action: "Verifique se o id informado esta correto.",
    });
  }

  return result.rows[0];
}

async function findOneCompleteById(id) {
  const ordemResult = await database.query({
    text: `
      SELECT
        os.id,
        os.status,
        os.data_entrada,
        os.previsao_entrega,
        os.observacoes,
        os.created_at,
        os.updated_at,
        json_build_object(
          'id', c.id,
          'nome', c.nome,
          'telefone', c.telefone
        ) AS cliente,
        json_build_object(
          'id', v.id,
          'placa', v.placa,
          'marca', v.marca,
          'modelo', v.modelo,
          'cor', v.cor,
          'ano_fabricacao', v.ano_fabricacao,
          'ano_modelo', v.ano_modelo,
          'chassi', v.chassi,
          'logo_montadora_url', v.logo_montadora_url
        ) AS veiculo,
        json_build_object(
          'nome', o.nome,
          'endereco', o.endereco,
          'telefone', o.telefone,
          'logo_url', o.logo_url,
          'google_review_url', o.google_review_url
        ) AS oficina
      FROM ordens_servico os
      JOIN clientes c ON c.id = os.cliente_id
      JOIN veiculos v ON v.id = os.veiculo_id
      JOIN oficinas o ON o.id = os.oficina_id
      WHERE os.id = $1
      LIMIT 1;`,
    values: [id],
  });

  if (ordemResult.rowCount === 0) {
    throw new NotFoundError({
      message: "Ordem de servico nao encontrada.",
      action: "Verifique se o id informado esta correto.",
    });
  }

  const ordem = ordemResult.rows[0];

  const checklistResult = await database.query({
    text: `
      SELECT id, categoria, nome, status, imagem_antes, imagem_depois, anotacao
      FROM checklist_itens
      WHERE ordem_servico_id = $1
      ORDER BY created_at ASC;`,
    values: [id],
  });

  const mapItem = ({ id, nome, status, imagem_antes, imagem_depois, anotacao }) => ({
    id,
    nome,
    status,
    imagem_antes,
    imagem_depois,
    anotacao,
  });

  const checklistEntrada = checklistResult.rows.filter(
    (item) => item.categoria === "CHECKLIST_ENTRADA",
  );
  const checklistTecnica = checklistResult.rows.filter(
    (item) => item.categoria === "TECNICA_DESEMPENHO",
  );

  const checklist = [];
  if (checklistEntrada.length > 0) {
    checklist.push({
      categoria: "CHECKLIST_ENTRADA",
      itens: checklistEntrada.map(mapItem),
    });
  }
  if (checklistTecnica.length > 0) {
    checklist.push({
      categoria: "TECNICA_DESEMPENHO",
      itens: checklistTecnica.map(mapItem),
    });
  }

  const fotosResult = await database.query({
    text: `
      SELECT id, url, legenda, ordem
      FROM fotos
      WHERE ordem_servico_id = $1
      ORDER BY ordem ASC;`,
    values: [id],
  });

  const avaliacaoResult = await database.query({
    text: `
      SELECT id, nota, comentario, created_at
      FROM avaliacoes
      WHERE ordem_servico_id = $1
      LIMIT 1;`,
    values: [id],
  });

  return {
    ...ordem,
    checklist,
    fotos: fotosResult.rows,
    avaliacao: avaliacaoResult.rowCount > 0 ? avaliacaoResult.rows[0] : null,
  };
}

async function findAllByClienteId(clienteId) {
  const result = await database.query({
    text: `
      SELECT
        os.id,
        os.status,
        os.data_entrada,
        os.previsao_entrega,
        v.placa,
        v.marca,
        v.modelo,
        v.cor
      FROM ordens_servico os
      JOIN veiculos v ON v.id = os.veiculo_id
      WHERE os.cliente_id = $1
      ORDER BY os.data_entrada DESC;`,
    values: [clienteId],
  });

  return result.rows.map((row) => ({
    id: row.id,
    veiculo: `${row.marca}/${row.modelo} - ${row.cor}`,
    placa: row.placa,
    data_entrada: row.data_entrada,
    previsao_entrega: row.previsao_entrega,
    status: row.status,
  }));
}

async function findAllByOficinaId(oficinaId) {
  const result = await database.query({
    text: `
      SELECT
        os.id,
        os.status,
        os.data_entrada,
        c.nome AS cliente_nome,
        v.placa,
        v.marca,
        v.modelo
      FROM ordens_servico os
      JOIN clientes c ON c.id = os.cliente_id
      JOIN veiculos v ON v.id = os.veiculo_id
      WHERE os.oficina_id = $1
      ORDER BY os.data_entrada DESC;`,
    values: [oficinaId],
  });

  return result.rows;
}

async function updateStatus(id, status) {
  const result = await database.query({
    text: `
      UPDATE ordens_servico
      SET status = $1,
          updated_at = timezone('utc', now())
      WHERE id = $2
      RETURNING *;`,
    values: [status, id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Ordem de servico nao encontrada.",
    });
  }

  return result.rows[0];
}

const ordemServico = {
  create,
  findOneById,
  findOneCompleteById,
  findAllByClienteId,
  findAllByOficinaId,
  updateStatus,
};

export default ordemServico;
