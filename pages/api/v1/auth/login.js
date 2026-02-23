import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import cliente from "models/cliente.js";
import ordemServico from "models/ordem-servico.js";
import session from "models/session.js";

const router = createRouter();

router.post(postHandler);

export default router.handler(controller.errorHandler);

async function postHandler(request, response) {
  const { telefone } = request.body;

  if (!telefone) {
    throw new ValidationError({
      message: "O telefone e obrigatorio.",
      action: "Informe o telefone para realizar o login.",
    });
  }

  const clienteFound = await cliente.findOneByTelefone(telefone);
  const sessionCreated = await session.create(clienteFound.id, "cliente");
  controller.setSessionCookie(response, sessionCreated.token);

  const ordens = await ordemServico.findAllByClienteId(clienteFound.id);

  response.status(200).json({
    cliente: {
      id: clienteFound.id,
      nome: clienteFound.nome,
      telefone: clienteFound.telefone,
    },
    ordens,
  });
}
