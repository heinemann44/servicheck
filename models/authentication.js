import session from "models/session.js";
import usuario from "models/usuario.js";
import cliente from "models/cliente.js";
import controller from "infra/controller.js";
import { UnauthorizedError } from "infra/erros.js";

async function getAdminSession(request) {
  const token = controller.getSessionToken(request);

  if (!token) {
    throw new UnauthorizedError({
      message: "Usuario nao autenticado.",
      action: "Faca login para continuar.",
    });
  }

  const sessionObject = await session.findOneValidByToken(token);

  if (sessionObject.user_type !== "admin") {
    throw new UnauthorizedError({
      message: "Acesso restrito a administradores.",
      action: "Faca login como administrador.",
    });
  }

  const user = await usuario.findOneById(sessionObject.user_id);

  return { session: sessionObject, user };
}

async function getClienteSession(request) {
  const token = controller.getSessionToken(request);

  if (!token) {
    throw new UnauthorizedError({
      message: "Usuario nao autenticado.",
      action: "Faca login para continuar.",
    });
  }

  const sessionObject = await session.findOneValidByToken(token);

  if (sessionObject.user_type !== "cliente") {
    throw new UnauthorizedError({
      message: "Acesso restrito a clientes.",
    });
  }

  const clienteObject = await cliente.findOneById(sessionObject.user_id);

  return { session: sessionObject, cliente: clienteObject };
}

async function getAnySession(request) {
  const token = controller.getSessionToken(request);

  if (!token) {
    throw new UnauthorizedError({
      message: "Usuario nao autenticado.",
      action: "Faca login para continuar.",
    });
  }

  return await session.findOneValidByToken(token);
}

const authentication = {
  getAdminSession,
  getClienteSession,
  getAnySession,
};

export default authentication;
