import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import avaliacao from "models/avaliacao.js";

const router = createRouter();

router.post(postHandler);

export default router.handler(controller.errorHandler);

async function postHandler(request, response) {
  const { ordem_servico_id, nota, comentario } = request.body;

  if (!ordem_servico_id || !nota) {
    throw new ValidationError({
      message: "ordem_servico_id e nota sao obrigatorios.",
      action: "Informe a ordem de servico e a nota da avaliacao.",
    });
  }

  if (nota < 1 || nota > 5) {
    throw new ValidationError({
      message: "A nota deve ser entre 1 e 5.",
      action: "Informe uma nota valida.",
    });
  }

  const created = await avaliacao.create({
    ordem_servico_id,
    nota,
    comentario,
  });

  response.status(201).json(created);
}
