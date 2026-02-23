import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import authentication from "models/authentication.js";
import database from "infra/database.js";

const router = createRouter();

router.get(getHandler);

export default router.handler(controller.errorHandler);

async function getHandler(request, response) {
  const { user } = await authentication.getAdminSession(request);

  const clientesResult = await database.query({
    text: `SELECT COUNT(*) as total FROM clientes WHERE oficina_id = $1;`,
    values: [user.oficina_id],
  });

  const veiculosResult = await database.query({
    text: `
      SELECT COUNT(*) as total
      FROM veiculos v
      JOIN clientes c ON c.id = v.cliente_id
      WHERE c.oficina_id = $1;`,
    values: [user.oficina_id],
  });

  const ordensAbertasResult = await database.query({
    text: `
      SELECT COUNT(*) as total
      FROM ordens_servico
      WHERE oficina_id = $1 AND status != 'FINALIZADO';`,
    values: [user.oficina_id],
  });

  const ordensFinalizadasResult = await database.query({
    text: `
      SELECT COUNT(*) as total
      FROM ordens_servico
      WHERE oficina_id = $1 AND status = 'FINALIZADO';`,
    values: [user.oficina_id],
  });

  const ordensRecentesResult = await database.query({
    text: `
      SELECT
        os.id,
        os.status,
        os.data_entrada,
        c.nome as cliente_nome,
        v.placa,
        v.marca,
        v.modelo
      FROM ordens_servico os
      JOIN clientes c ON c.id = os.cliente_id
      JOIN veiculos v ON v.id = os.veiculo_id
      WHERE os.oficina_id = $1
      ORDER BY os.created_at DESC
      LIMIT 5;`,
    values: [user.oficina_id],
  });

  response.status(200).json({
    estatisticas: {
      totalClientes: parseInt(clientesResult.rows[0].total, 10),
      totalVeiculos: parseInt(veiculosResult.rows[0].total, 10),
      ordensAbertas: parseInt(ordensAbertasResult.rows[0].total, 10),
      ordensFinalizadas: parseInt(ordensFinalizadasResult.rows[0].total, 10),
    },
    ordensRecentes: ordensRecentesResult.rows,
  });
}
