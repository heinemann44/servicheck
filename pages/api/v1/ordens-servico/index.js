import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import ordemServico from "models/ordem-servico.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);
  const ordens = await ordemServico.findAllByOficinaId(user.oficina_id);

  response.status(200).json(ordens);
}

async function postHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);

  const {
    cliente_id,
    veiculo_id,
    data_entrada,
    previsao_entrega,
    status,
    observacoes,
  } = request.body;

  if (!cliente_id || !veiculo_id) {
    throw new ValidationError({
      message: "cliente_id e veiculo_id sao obrigatorios.",
      action: "Informe os dados obrigatorios para criar a ordem de servico.",
    });
  }

  const created = await ordemServico.create({
    cliente_id,
    veiculo_id,
    oficina_id: user.oficina_id,
    data_entrada,
    previsao_entrega,
    status,
    observacoes,
  });

  response.status(201).json(created);
}
