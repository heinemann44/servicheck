import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import checklistPadrao from "models/checklist-padrao.js";

const router = createRouter();

router.get(getHandler);
router.patch(patchHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const found = await checklistPadrao.findById(id);

  response.status(200).json(found);
}

async function patchHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const { nome, categoria, ordem, ativo } = request.body;

  if (
    categoria !== undefined &&
    !["CHECKLIST_ENTRADA", "TECNICA_DESEMPENHO"].includes(categoria)
  ) {
    throw new ValidationError({
      message: "Categoria invalida.",
      action: "Use CHECKLIST_ENTRADA ou TECNICA_DESEMPENHO.",
    });
  }

  const updated = await checklistPadrao.update(id, {
    nome: nome ? nome.trim().toUpperCase() : undefined,
    categoria,
    ordem,
    ativo,
  });

  response.status(200).json(updated);
}

async function deleteHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;

  const deleted = await checklistPadrao.remove(id);

  response.status(200).json(deleted);
}
