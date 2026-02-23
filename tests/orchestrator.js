import retry from "async-retry";
import database from "infra/database.js";
import oficina from "models/oficina.js";
import cliente from "models/cliente.js";
import veiculo from "models/veiculo.js";
import ordemServico from "models/ordem-servico.js";
import checklist from "models/checklist.js";
import foto from "models/foto.js";

const webserverUrl = `http://localhost:${process.env.PORT || 3000}`;

async function waitForAllServices() {
  await waitForWebServer();

  async function waitForWebServer() {
    return retry(fetchStatusPage, {
      retries: 100,
      maxTimeout: 1000,
    });

    async function fetchStatusPage() {
      const response = await fetch(`${webserverUrl}/api/v1/status`);

      if (!response.ok) {
        throw Error();
      }
    }
  }
}

async function clearDatabase() {
  await database.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
}

async function runPendingMigrations() {
  const { default: migrationRunner } = await import("node-pg-migrate");
  const client = await database.getNewClient();

  try {
    await migrationRunner({
      dbClient: client,
      dir: "infra/migrations",
      direction: "up",
      migrationsTable: "pgmigrations",
      verbose: false,
    });
  } finally {
    await client.end();
  }
}

async function createOficina(override = {}) {
  return await oficina.create({
    nome: "Oficina Teste",
    endereco: "Rua Teste, 123",
    telefone: "(11) 99999-0000",
    logo_url: "/images/logo-test.svg",
    google_review_url: "https://g.page/r/test/review",
    ...override,
  });
}

async function createCliente(override = {}) {
  if (!override.oficina_id) {
    const oficinaCriada = await createOficina();
    override.oficina_id = oficinaCriada.id;
  }

  return await cliente.create({
    nome: "Cliente Teste",
    telefone: "(71) 99999-0000",
    ...override,
  });
}

async function createVeiculo(override = {}) {
  if (!override.cliente_id) {
    const clienteCriado = await createCliente();
    override.cliente_id = clienteCriado.id;
  }

  return await veiculo.create({
    placa: "TST0A00",
    marca: "FIAT",
    modelo: "UNO",
    cor: "BRANCO",
    ano_fabricacao: 2020,
    ano_modelo: 2021,
    chassi: "9BD000000Y0000001",
    ...override,
  });
}

async function createOrdemServico(override = {}) {
  let oficinaId = override.oficina_id;
  let clienteId = override.cliente_id;
  let veiculoId = override.veiculo_id;

  if (!oficinaId) {
    const oficinaCriada = await createOficina();
    oficinaId = oficinaCriada.id;
  }

  if (!clienteId) {
    const clienteCriado = await createCliente({ oficina_id: oficinaId });
    clienteId = clienteCriado.id;
  }

  if (!veiculoId) {
    const veiculoCriado = await createVeiculo({ cliente_id: clienteId });
    veiculoId = veiculoCriado.id;
  }

  return await ordemServico.create({
    data_entrada: new Date().toISOString(),
    status: "NAO_FINALIZADO",
    ...override,
    cliente_id: clienteId,
    veiculo_id: veiculoId,
    oficina_id: oficinaId,
  });
}

async function createChecklistItem(override = {}) {
  return await checklist.create({
    categoria: "CHECKLIST_ENTRADA",
    nome: "Item Teste",
    status: "APROVADO",
    ...override,
  });
}

async function createFoto(override = {}) {
  return await foto.create({
    url: "/images/sample/test.jpg",
    legenda: "Foto teste",
    ordem: 1,
    ...override,
  });
}

async function createFullOrdemServico() {
  const oficinaCriada = await createOficina();
  const clienteCriado = await createCliente({
    oficina_id: oficinaCriada.id,
    telefone: "(71) 98148-5708",
    nome: "Suleiman Oliveira",
  });
  const veiculoCriado = await createVeiculo({
    cliente_id: clienteCriado.id,
    placa: "AXF9E69",
    marca: "VW",
    modelo: "GOLF HIGHLINE AA",
    cor: "AZUL",
  });

  const ordemCriada = await createOrdemServico({
    oficina_id: oficinaCriada.id,
    cliente_id: clienteCriado.id,
    veiculo_id: veiculoCriado.id,
  });

  await createChecklistItem({
    ordem_servico_id: ordemCriada.id,
    categoria: "CHECKLIST_ENTRADA",
    nome: "OLEO DO MOTOR",
    status: "APROVADO",
  });

  await createChecklistItem({
    ordem_servico_id: ordemCriada.id,
    categoria: "TECNICA_DESEMPENHO",
    nome: "ALINHAMENTO",
    status: "REPROVADO",
  });

  await createFoto({
    ordem_servico_id: ordemCriada.id,
    url: "/images/sample/foto1.svg",
    legenda: "Foto de entrada",
    ordem: 1,
  });

  return {
    oficina: oficinaCriada,
    cliente: clienteCriado,
    veiculo: veiculoCriado,
    ordem: ordemCriada,
  };
}

const orchestrator = {
  webserverUrl,
  waitForAllServices,
  clearDatabase,
  runPendingMigrations,
  createOficina,
  createCliente,
  createVeiculo,
  createOrdemServico,
  createChecklistItem,
  createFoto,
  createFullOrdemServico,
};

export default orchestrator;
