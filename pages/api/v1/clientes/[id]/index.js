import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import database from "infra/database.js";
import { NotFoundError } from "infra/erros.js";
import authentication from "models/authentication.js";
import cliente from "models/cliente.js";

const router = createRouter();

router.get(getHandler);
router.patch(patchHandler);
router.delete(deleteHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const found = await cliente.findOneById(id);

  response.status(200).json(found);
}

async function patchHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;
  const { nome, telefone, email } = request.body;

  const updated = await cliente.update(id, { nome, telefone, email });

  response.status(200).json(updated);
}

async function deleteHandler(request, response) {
  await authentication.getAdminSession(request);
  const { id } = request.query;

  const result = await database.query({
    text: `DELETE FROM clientes WHERE id = $1 RETURNING *;`,
    values: [id],
  });

  if (result.rowCount === 0) {
    throw new NotFoundError({
      message: "Cliente nao encontrado.",
    });
  }

  response.status(200).json(result.rows[0]);
}
