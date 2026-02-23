import database from "infra/database.js";
import { NotFoundError, ValidationError } from "infra/erros.js";
import password from "models/password.js";

async function create(usuarioData) {
  await validateUsernameDuplicated(usuarioData.username);
  await validateEmailDuplicated(usuarioData.email);

  const hashedPassword = await password.hash(usuarioData.password);

  const result = await database.query({
    text: `
      INSERT INTO usuarios (username, email, password, oficina_id)
      VALUES ($1, $2, $3, $4)
      RETURNING id, username, email, oficina_id, created_at, updated_at;`,
    values: [
      usuarioData.username,
      usuarioData.email,
      hashedPassword,
      usuarioData.oficina_id,
    ],
  });

  return result.rows[0];
}

async function findOneById(id) {
  const result = await database.query({
    text: `
      SELECT id, username, email, oficina_id, created_at, updated_at
      FROM usuarios
      WHERE id = $1
      LIMIT 1;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Usuario nao encontrado.",
      action: "Verifique se o id informado esta correto.",
    });
  }

  return result.rows[0];
}

async function findOneByEmail(email) {
  const result = await database.query({
    text: `
      SELECT *
      FROM usuarios
      WHERE LOWER(email) = LOWER($1)
      LIMIT 1;`,
    values: [email],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "O email informado nao foi encontrado.",
      action: "Verifique se o email informado esta correto.",
    });
  }

  return result.rows[0];
}

async function validateUsernameDuplicated(username) {
  const result = await database.query({
    text: `
      SELECT username
      FROM usuarios
      WHERE LOWER(username) = LOWER($1);`,
    values: [username],
  });

  if (result.rowCount > 0) {
    throw new ValidationError({
      message: "O username informado ja esta sendo utilizado.",
      action: "Utilize outro username para realizar esta operacao.",
    });
  }
}

async function validateEmailDuplicated(email) {
  const result = await database.query({
    text: `
      SELECT email
      FROM usuarios
      WHERE LOWER(email) = LOWER($1);`,
    values: [email],
  });

  if (result.rowCount > 0) {
    throw new ValidationError({
      message: "O email informado ja esta sendo utilizado.",
      action: "Utilize outro email para realizar esta operacao.",
    });
  }
}

const usuario = {
  create,
  findOneById,
  findOneByEmail,
};

export default usuario;
