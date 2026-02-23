import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import checklistPadrao from "models/checklist-padrao.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);
  const itens = await checklistPadrao.findAllByOficinaId(user.oficina_id);

  response.status(200).json(itens);
}

async function postHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);
  const { categoria, nome, ordem } = request.body;

  if (!categoria || !nome) {
    throw new ValidationError({
      message: "Categoria e nome sao obrigatorios.",
      action: "Informe categoria e nome para cadastrar o item.",
    });
  }

  if (!["CHECKLIST_ENTRADA", "TECNICA_DESEMPENHO"].includes(categoria)) {
    throw new ValidationError({
      message: "Categoria invalida.",
      action: "Use CHECKLIST_ENTRADA ou TECNICA_DESEMPENHO.",
    });
  }

  const created = await checklistPadrao.create({
    oficina_id: user.oficina_id,
    categoria,
    nome: nome.trim().toUpperCase(),
    ordem,
  });

  response.status(201).json(created);
}
