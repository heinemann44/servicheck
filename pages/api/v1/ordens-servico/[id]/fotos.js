import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import foto from "models/foto.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { id } = request.query;
  const fotos = await foto.findAllByOrdemServicoId(id);

  response.status(200).json(fotos);
}

async function postHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const { url, legenda, ordem } = request.body;

  if (!url) {
    throw new ValidationError({
      message: "A url da foto e obrigatoria.",
      action: "Informe a url da foto.",
    });
  }

  const created = await foto.create({
    ordem_servico_id: id,
    url,
    legenda,
    ordem,
  });

  response.status(201).json(created);
}

async function deleteHandler(request, response) {
  await authentication.getAdminSession(request);
  const { foto_id } = request.body;

  if (!foto_id) {
    throw new ValidationError({
      message: "O foto_id e obrigatorio.",
      action: "Informe o id da foto a ser removida.",
    });
  }

  const deleted = await foto.deleteById(foto_id);

  response.status(200).json(deleted);
}
