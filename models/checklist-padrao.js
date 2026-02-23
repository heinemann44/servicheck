import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function findAllByOficinaId(oficinaId) {
  const result = await database.query({
    text: `
      SELECT *
      FROM checklist_padrao
      WHERE oficina_id = $1 AND ativo = true
      ORDER BY categoria ASC, ordem ASC;`,
    values: [oficinaId],
  });

  return result.rows;
}

async function findById(id) {
  const result = await database.query({
    text: `
      SELECT *
      FROM checklist_padrao
      WHERE id = $1;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Item padrao nao encontrado.",
    });
  }

  return result.rows[0];
}

async function create(itemData) {
  const nextOrdem = await getNextOrdem(itemData.oficina_id, itemData.categoria);

  const result = await database.query({
    text: `
      INSERT INTO checklist_padrao (oficina_id, categoria, nome, ordem)
      VALUES ($1, $2, $3, $4)
      RETURNING *;`,
    values: [
      itemData.oficina_id,
      itemData.categoria,
      itemData.nome,
      itemData.ordem ?? nextOrdem,
    ],
  });

  return result.rows[0];
}

async function update(id, itemData) {
  const setClauses = [];
  const values = [];
  let paramIndex = 1;

  if (itemData.nome !== undefined) {
    setClauses.push(`nome = $${paramIndex++}`);
    values.push(itemData.nome);
  }

  if (itemData.categoria !== undefined) {
    setClauses.push(`categoria = $${paramIndex++}`);
    values.push(itemData.categoria);
  }

  if (itemData.ordem !== undefined) {
    setClauses.push(`ordem = $${paramIndex++}`);
    values.push(itemData.ordem);
  }

  if (itemData.ativo !== undefined) {
    setClauses.push(`ativo = $${paramIndex++}`);
    values.push(itemData.ativo);
  }

  if (setClauses.length === 0) {
    return findById(id);
  }

  setClauses.push(`updated_at = timezone('utc', now())`);
  values.push(id);

  const result = await database.query({
    text: `
      UPDATE checklist_padrao
      SET ${setClauses.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *;`,
    values,
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Item padrao nao encontrado.",
    });
  }

  return result.rows[0];
}

async function remove(id) {
  const result = await database.query({
    text: `
      DELETE FROM checklist_padrao
      WHERE id = $1
      RETURNING *;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Item padrao nao encontrado.",
    });
  }

  return result.rows[0];
}

async function getNextOrdem(oficinaId, categoria) {
  const result = await database.query({
    text: `
      SELECT COALESCE(MAX(ordem), 0) + 1 AS next_ordem
      FROM checklist_padrao
      WHERE oficina_id = $1 AND categoria = $2;`,
    values: [oficinaId, categoria],
  });

  return result.rows[0].next_ordem;
}

const checklistPadrao = {
  findAllByOficinaId,
  findById,
  create,
  update,
  remove,
  getNextOrdem,
};

export default checklistPadrao;
