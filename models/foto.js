import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function create(fotoData) {
  const result = await database.query({
    text: `
      INSERT INTO fotos (ordem_servico_id, url, legenda, ordem)
      VALUES ($1, $2, $3, $4)
      RETURNING *;`,
    values: [
      fotoData.ordem_servico_id,
      fotoData.url,
      fotoData.legenda || null,
      fotoData.ordem || 0,
    ],
  });

  return result.rows[0];
}

async function findAllByOrdemServicoId(ordemServicoId) {
  const result = await database.query({
    text: `
      SELECT *
      FROM fotos
      WHERE ordem_servico_id = $1
      ORDER BY ordem ASC;`,
    values: [ordemServicoId],
  });

  return result.rows;
}

async function deleteById(id) {
  const result = await database.query({
    text: `
      DELETE FROM fotos
      WHERE id = $1
      RETURNING *;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Foto nao encontrada.",
    });
  }

  return result.rows[0];
}

const foto = {
  create,
  findAllByOrdemServicoId,
  deleteById,
};

export default foto;
