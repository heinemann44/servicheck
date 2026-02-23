import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function create(oficinaData) {
  const result = await database.query({
    text: `
      INSERT INTO oficinas (nome, endereco, telefone, logo_url, google_review_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;`,
    values: [
      oficinaData.nome,
      oficinaData.endereco || null,
      oficinaData.telefone || null,
      oficinaData.logo_url || null,
      oficinaData.google_review_url || null,
    ],
  });

  return result.rows[0];
}

async function findOneById(id) {
  const result = await database.query({
    text: `
      SELECT *
      FROM oficinas
      WHERE id = $1
      LIMIT 1;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Oficina nao encontrada.",
      action: "Verifique se o id informado esta correto.",
    });
  }

  return result.rows[0];
}

async function findAll() {
  const result = await database.query({
    text: `SELECT * FROM oficinas ORDER BY created_at DESC;`,
  });

  return result.rows;
}

const oficina = {
  create,
  findOneById,
  findAll,
};

export default oficina;
