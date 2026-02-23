import database from "infra/database.js";
import { ValidationError } from "infra/erros.js";

async function create(avaliacaoData) {
  const existing = await findByOrdemServicoId(avaliacaoData.ordem_servico_id);

  if (existing) {
    throw new ValidationError({
      message: "Esta ordem de servico ja possui uma avaliacao.",
      action: "Cada ordem de servico aceita apenas uma avaliacao.",
    });
  }

  const result = await database.query({
    text: `
      INSERT INTO avaliacoes (ordem_servico_id, nota, comentario)
      VALUES ($1, $2, $3)
      RETURNING *;`,
    values: [
      avaliacaoData.ordem_servico_id,
      avaliacaoData.nota,
      avaliacaoData.comentario || null,
    ],
  });

  return result.rows[0];
}

async function findByOrdemServicoId(ordemServicoId) {
  const result = await database.query({
    text: `
      SELECT *
      FROM avaliacoes
      WHERE ordem_servico_id = $1
      LIMIT 1;`,
    values: [ordemServicoId],
  });

  return result.rowCount > 0 ? result.rows[0] : null;
}

const avaliacao = {
  create,
  findByOrdemServicoId,
};

export default avaliacao;
