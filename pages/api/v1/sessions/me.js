import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authentication from "models/authentication.js";

const router = createRouter();

router.get(getHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);

  response.status(200).json({
    id: user.id,
    username: user.username,
    email: user.email,
    oficina_id: user.oficina_id,
  });
}
