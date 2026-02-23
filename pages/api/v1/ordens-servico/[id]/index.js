import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import ordemServico from "models/ordem-servico.js";

const router = createRouter();

router.get(getHandler);
router.patch(patchHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { id } = request.query;
  const ordem = await ordemServico.findOneCompleteById(id);

  response.status(200).json(ordem);
}

async function patchHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const { status } = request.body;

  if (!status) {
    throw new ValidationError({
      message: "O status e obrigatorio.",
      action: "Informe o novo status da ordem de servico.",
    });
  }

  const updated = await ordemServico.updateStatus(id, status);

  response.status(200).json(updated);
}
