import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function create(veiculoData) {
  const result = await database.query({
    text: `
      INSERT INTO veiculos (placa, marca, modelo, cor, ano_fabricacao, ano_modelo, chassi, logo_montadora_url, cliente_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;`,
    values: [
      veiculoData.placa,
      veiculoData.marca,
      veiculoData.modelo,
      veiculoData.cor || null,
      veiculoData.ano_fabricacao || null,
      veiculoData.ano_modelo || null,
      veiculoData.chassi || null,
      veiculoData.logo_montadora_url || null,
      veiculoData.cliente_id,
    ],
  });

  return result.rows[0];
}

async function findOneById(id) {
  const result = await database.query({
    text: `
      SELECT *
      FROM veiculos
      WHERE id = $1
      LIMIT 1;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Veiculo nao encontrado.",
      action: "Verifique se o id informado esta correto.",
    });
  }

  return result.rows[0];
}

async function findAllByClienteId(clienteId) {
  const result = await database.query({
    text: `
      SELECT *
      FROM veiculos
      WHERE cliente_id = $1
      ORDER BY created_at DESC;`,
    values: [clienteId],
  });

  return result.rows;
}

async function update(id, veiculoData) {
  const result = await database.query({
    text: `
      UPDATE veiculos
      SET placa = COALESCE($1, placa),
          marca = COALESCE($2, marca),
          modelo = COALESCE($3, modelo),
          cor = COALESCE($4, cor),
          ano_fabricacao = COALESCE($5, ano_fabricacao),
          ano_modelo = COALESCE($6, ano_modelo),
          chassi = COALESCE($7, chassi),
          logo_montadora_url = COALESCE($8, logo_montadora_url),
          updated_at = timezone('utc', now())
      WHERE id = $9
      RETURNING *;`,
    values: [
      veiculoData.placa || null,
      veiculoData.marca || null,
      veiculoData.modelo || null,
      veiculoData.cor || null,
      veiculoData.ano_fabricacao || null,
      veiculoData.ano_modelo || null,
      veiculoData.chassi || null,
      veiculoData.logo_montadora_url || null,
      id,
    ],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Veiculo nao encontrado.",
    });
  }

  return result.rows[0];
}

const veiculo = {
  create,
  findOneById,
  findAllByClienteId,
  update,
};

export default veiculo;
