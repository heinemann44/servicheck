import database from "infra/database.js";
import { UnauthorizedError } from "infra/erros.js";
import crypto from "node:crypto";

const EXPIRATION_IN_MILLISECONDS = 1000 * 60 * 60 * 24 * 30; // 30 dias

async function create(userId, userType) {
  const token = crypto.randomBytes(48).toString("hex");
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const result = await database.query({
    text: `
      INSERT INTO sessions (token, user_id, user_type, expires_at)
      VALUES ($1, $2, $3, $4)
      RETURNING *;`,
    values: [token, userId, userType, expiresAt],
  });

  return result.rows[0];
}

async function findOneValidByToken(token) {
  const result = await database.query({
    text: `
      SELECT *
      FROM sessions
      WHERE token = $1
        AND expires_at > NOW()
      LIMIT 1;`,
    values: [token],
  });

  if (result.rowCount === 0) {
    throw new UnauthorizedError({
      message: "Usuario nao possui sessao ativa.",
      action: "Verifique se o usuario esta logado e tente novamente.",
    });
  }

  return result.rows[0];
}

async function renew(sessionId) {
  const expiresAt = new Date(Date.now() + EXPIRATION_IN_MILLISECONDS);

  const result = await database.query({
    text: `
      UPDATE sessions
      SET expires_at = $1,
          updated_at = timezone('utc', now())
      WHERE id = $2
      RETURNING *;`,
    values: [expiresAt, sessionId],
  });

  return result.rows[0];
}

async function expireById(sessionId) {
  const result = await database.query({
    text: `
      UPDATE sessions
      SET expires_at = expires_at - interval '1 year',
          updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *;`,
    values: [sessionId],
  });

  return result.rows[0];
}

const session = {
  create,
  findOneValidByToken,
  renew,
  expireById,
  EXPIRATION_IN_MILLISECONDS,
};

export default session;
