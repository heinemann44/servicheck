import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import { ValidationError } from "infra/erros.js";
import authentication from "models/authentication.js";
import veiculo from "models/veiculo.js";

const router = createRouter();

router.get(getHandler);
router.post(postHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  await authentication.getAdminSession(request);
  const { cliente_id } = request.query;

  if (!cliente_id) {
    throw new ValidationError({
      message: "O parametro cliente_id e obrigatorio.",
      action: "Informe o cliente_id como query parameter.",
    });
  }

  const veiculos = await veiculo.findAllByClienteId(cliente_id);

  response.status(200).json(veiculos);
}

async function postHandler(request, response) {
  await authentication.getAdminSession(request);

  const {
    placa,
    marca,
    modelo,
    cor,
    ano_fabricacao,
    ano_modelo,
    chassi,
    logo_montadora_url,
    cliente_id,
  } = request.body;

  if (!placa || !marca || !modelo || !cliente_id) {
    throw new ValidationError({
      message: "Placa, marca, modelo e cliente_id sao obrigatorios.",
      action: "Informe os dados obrigatorios para cadastrar o veiculo.",
    });
  }

  const created = await veiculo.create({
    placa,
    marca,
    modelo,
    cor,
    ano_fabricacao,
    ano_modelo,
    chassi,
    logo_montadora_url,
    cliente_id,
  });

  response.status(201).json(created);
}
