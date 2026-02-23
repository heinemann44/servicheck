import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function create(itemData) {
  const result = await database.query({
    text: `
      INSERT INTO checklist_itens (ordem_servico_id, categoria, nome, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *;`,
    values: [
      itemData.ordem_servico_id,
      itemData.categoria,
      itemData.nome,
      itemData.status || "NAO_VERIFICADO",
    ],
  });

  return result.rows[0];
}

async function findAllByOrdemServicoId(ordemServicoId) {
  const result = await database.query({
    text: `
      SELECT *
      FROM checklist_itens
      WHERE ordem_servico_id = $1
      ORDER BY created_at ASC;`,
    values: [ordemServicoId],
  });

  return result.rows;
}

async function updateStatus(id, status) {
  const result = await database.query({
    text: `
      UPDATE checklist_itens
      SET status = $1,
          updated_at = timezone('utc', now())
      WHERE id = $2
      RETURNING *;`,
    values: [status, id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Item do checklist nao encontrado.",
    });
  }

  return result.rows[0];
}

async function updateItem(id, itemData) {
  const setClauses = [];
  const values = [];
  let paramIndex = 1;

  if (itemData.status !== undefined) {
    setClauses.push(`status = $${paramIndex++}`);
    values.push(itemData.status);
  }

  if (itemData.imagem_antes !== undefined) {
    setClauses.push(`imagem_antes = $${paramIndex++}`);
    values.push(itemData.imagem_antes || null);
  }

  if (itemData.imagem_depois !== undefined) {
    setClauses.push(`imagem_depois = $${paramIndex++}`);
    values.push(itemData.imagem_depois || null);
  }

  if (itemData.anotacao !== undefined) {
    setClauses.push(`anotacao = $${paramIndex++}`);
    values.push(itemData.anotacao || null);
  }

  if (setClauses.length === 0) {
    throw new NotFoundError({
      message: "Nenhum campo para atualizar.",
    });
  }

  setClauses.push(`updated_at = timezone('utc', now())`);
  values.push(id);

  const result = await database.query({
    text: `
      UPDATE checklist_itens
      SET ${setClauses.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *;`,
    values,
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Item do checklist nao encontrado.",
    });
  }

  return result.rows[0];
}

const checklist = {
  create,
  findAllByOrdemServicoId,
  updateStatus,
  updateItem,
};

export default checklist;
