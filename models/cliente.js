import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";

async function create(clienteData) {
  const result = await database.query({
    text: `
      INSERT INTO clientes (nome, telefone, email, oficina_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *;`,
    values: [
      clienteData.nome,
      clienteData.telefone,
      clienteData.email || null,
      clienteData.oficina_id,
    ],
  });

  return result.rows[0];
}

async function findOneById(id) {
  const result = await database.query({
    text: `
      SELECT *
      FROM clientes
      WHERE id = $1
      LIMIT 1;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Cliente nao encontrado.",
      action: "Verifique se o id informado esta correto.",
    });
  }

  return result.rows[0];
}

async function findOneByTelefone(telefone) {
  const result = await database.query({
    text: `
      SELECT *
      FROM clientes
      WHERE telefone = $1
      LIMIT 1;`,
    values: [telefone],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Telefone nao encontrado.",
      action: "Verifique se o telefone informado esta correto.",
    });
  }

  return result.rows[0];
}

async function findAllByOficinaId(oficinaId) {
  const result = await database.query({
    text: `
      SELECT *
      FROM clientes
      WHERE oficina_id = $1
      ORDER BY nome ASC;`,
    values: [oficinaId],
  });

  return result.rows;
}

async function update(id, clienteData) {
  const result = await database.query({
    text: `
      UPDATE clientes
      SET nome = COALESCE($1, nome),
          telefone = COALESCE($2, telefone),
          email = COALESCE($3, email),
          updated_at = timezone('utc', now())
      WHERE id = $4
      RETURNING *;`,
    values: [
      clienteData.nome || null,
      clienteData.telefone || null,
      clienteData.email || null,
      id,
    ],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Cliente nao encontrado.",
    });
  }

  return result.rows[0];
}

const cliente = {
  create,
  findOneById,
  findOneByTelefone,
  findAllByOficinaId,
  update,
};

export default cliente;
