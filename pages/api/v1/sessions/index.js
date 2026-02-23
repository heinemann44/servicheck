import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { UnauthorizedError, ValidationError } from "infra/erros.js";
import usuario from "models/usuario.js";
import password from "models/password.js";
import session from "models/session.js";

const router = createRouter();

router.post(postHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandler);

async function postHandler(request, response) {
  const { email, password: plainPassword } = request.body;

  if (!email || !plainPassword) {
    throw new ValidationError({
      message: "Email e senha sao obrigatorios.",
      action: "Informe email e senha para realizar o login.",
    });
  }

  const user = await usuario.findOneByEmail(email);
  const isPasswordValid = await password.compare(plainPassword, user.password);

  if (!isPasswordValid) {
    throw new UnauthorizedError({
      message: "Senha incorreta.",
      action: "Verifique a senha e tente novamente.",
    });
  }

  const sessionCreated = await session.create(user.id, "admin");
  controller.setSessionCookie(response, sessionCreated.token);

  response.status(201).json({
    id: user.id,
    username: user.username,
    email: user.email,
    oficina_id: user.oficina_id,
  });
}

async function deleteHandler(request, response) {
  const token = controller.getSessionToken(request);

  if (!token) {
    throw new UnauthorizedError({
      message: "Usuario nao autenticado.",
    });
  }

  const sessionObject = await session.findOneValidByToken(token);
  await session.expireById(sessionObject.id);
  controller.clearSessionCookie(response);

  response.status(200).json({ message: "Sessao encerrada com sucesso." });
}
