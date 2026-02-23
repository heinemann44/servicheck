import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import cliente from "models/cliente.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);
  const clientes = await cliente.findAllByOficinaId(user.oficina_id);

  response.status(200).json(clientes);
}

async function postHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);
  const { nome, telefone, email } = request.body;

  if (!nome || !telefone) {
    throw new ValidationError({
      message: "Nome e telefone sao obrigatorios.",
      action: "Informe nome e telefone para cadastrar o cliente.",
    });
  }

  const created = await cliente.create({
    nome,
    telefone,
    email,
    oficina_id: user.oficina_id,
  });

  response.status(201).json(created);
}
