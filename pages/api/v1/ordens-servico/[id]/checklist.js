import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import checklist from "models/checklist.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);
router.patch(patchHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { id } = request.query;
  const itens = await checklist.findAllByOrdemServicoId(id);

  response.status(200).json(itens);
}

async function postHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const { categoria, nome, status } = request.body;

  if (!categoria || !nome) {
    throw new ValidationError({
      message: "Categoria e nome sao obrigatorios.",
      action: "Informe os dados obrigatorios para criar o item do checklist.",
    });
  }

  const created = await checklist.create({
    ordem_servico_id: id,
    categoria,
    nome,
    status,
  });

  response.status(201).json(created);
}

async function patchHandler(request, response) {
  await authentication.getAdminSession(request);
  const { item_id, status, imagem_antes, imagem_depois, anotacao } =
    request.body;

  if (!item_id) {
    throw new ValidationError({
      message: "item_id e obrigatorio.",
      action: "Informe o id do item.",
    });
  }

  const updated = await checklist.updateItem(item_id, {
    status,
    imagem_antes,
    imagem_depois,
    anotacao,
  });

  response.status(200).json(updated);
}
