const dotenv = require("dotenv");
const dotenvExpand = require("dotenv-expand");
const { Client } = require("pg");
const bcrypt = require("bcryptjs");

const env = dotenv.config({ path: ".env.development" });
dotenvExpand.expand(env);

async function seed() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
  });

  await client.connect();
  console.log("Conectado ao banco de dados.");

  try {
    await client.query("BEGIN");

    // 1. Oficina
    const oficinaResult = await client.query(
      `INSERT INTO oficinas (nome, endereco, telefone, logo_url, google_review_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id;`,
      [
        "OFICINA VEK",
        "Rua das Flores, 123 - Centro, Salvador - BA",
        "(11) 97178-0068",
        "/images/logo-servicheck.svg",
        "https://g.page/r/exemplo/review",
      ],
    );
    const oficinaId = oficinaResult.rows[0].id;
    console.log("Oficina criada:", oficinaId);

    // 2. Cliente
    const clienteResult = await client.query(
      `INSERT INTO clientes (nome, telefone, oficina_id)
       VALUES ($1, $2, $3)
       RETURNING id;`,
      ["Suleiman Oliveira", "(71) 98148-5708", oficinaId],
    );
    const clienteId = clienteResult.rows[0].id;
    console.log("Cliente criado:", clienteId);

    // 3. Veiculo
    const veiculoResult = await client.query(
      `INSERT INTO veiculos (placa, marca, modelo, cor, ano_fabricacao, ano_modelo, chassi, logo_montadora_url, cliente_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id;`,
      [
        "AXF9E69",
        "VW",
        "GOLF HIGHLINE AA",
        "AZUL",
        2018,
        2018,
        "9BWAA05U5JT000001",
        "/images/logo-vw.svg",
        clienteId,
      ],
    );
    const veiculoId = veiculoResult.rows[0].id;
    console.log("Veiculo criado:", veiculoId);

    // 4. Ordem de Servico
    const ordemResult = await client.query(
      `INSERT INTO ordens_servico (cliente_id, veiculo_id, oficina_id, data_entrada, previsao_entrega, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id;`,
      [
        clienteId,
        veiculoId,
        oficinaId,
        "2026-01-12T11:06:00Z",
        "2026-01-12T17:06:00Z",
        "NAO_FINALIZADO",
      ],
    );
    const ordemId = ordemResult.rows[0].id;
    console.log("Ordem de servico criada:", ordemId);

    // 5. Checklist de Entrada
    const checklistEntrada = [
      { nome: "BATERIA", status: "APROVADO" },
      { nome: "BUZINA", status: "APROVADO" },
      { nome: "CINTOS DE SEGURANCA", status: "APROVADO" },
      { nome: "EXTINTOR", status: "REPROVADO" },
      { nome: "FREIOS", status: "APROVADO" },
      { nome: "LIMPADORES/LAVADORES", status: "REPROVADO" },
      { nome: "NIVEL DE AGUA", status: "APROVADO" },
      { nome: "OLEO DO MOTOR", status: "REPROVADO" },
      { nome: "PNEUS", status: "APROVADO" },
    ];

    for (const item of checklistEntrada) {
      await client.query(
        `INSERT INTO checklist_itens (ordem_servico_id, categoria, nome, status)
         VALUES ($1, $2, $3, $4);`,
        [ordemId, "CHECKLIST_ENTRADA", item.nome, item.status],
      );
    }
    console.log(
      "Checklist de entrada criado:",
      checklistEntrada.length,
      "itens",
    );

    // 6. Checklist Tecnica
    const checklistTecnica = [
      { nome: "ALINHAMENTO", status: "APROVADO" },
      { nome: "BALANCEAMENTO", status: "APROVADO" },
      { nome: "SUSPENSAO", status: "REPROVADO" },
      { nome: "SISTEMA DE ARREFECIMENTO", status: "APROVADO" },
      { nome: "CORREIA DENTADA", status: "REPROVADO" },
      { nome: "EMBREAGEM", status: "APROVADO" },
      { nome: "SISTEMA ELETRICO", status: "APROVADO" },
    ];

    for (const item of checklistTecnica) {
      await client.query(
        `INSERT INTO checklist_itens (ordem_servico_id, categoria, nome, status)
         VALUES ($1, $2, $3, $4);`,
        [ordemId, "TECNICA_DESEMPENHO", item.nome, item.status],
      );
    }
    console.log("Checklist tecnica criado:", checklistTecnica.length, "itens");

    // 7. Fotos
    const fotos = [
      {
        url: "/images/sample/motor-01.svg",
        legenda: "Motor - vista geral",
        ordem: 1,
      },
      {
        url: "/images/sample/velas-02.svg",
        legenda: "Velas de ignicao",
        ordem: 2,
      },
      {
        url: "/images/sample/correia-03.svg",
        legenda: "Correia dentada",
        ordem: 3,
      },
      {
        url: "/images/sample/suspensao-04.svg",
        legenda: "Suspensao dianteira",
        ordem: 4,
      },
      {
        url: "/images/sample/freio-05.svg",
        legenda: "Disco de freio",
        ordem: 5,
      },
      {
        url: "/images/sample/filtro-06.svg",
        legenda: "Filtro de ar",
        ordem: 6,
      },
      { url: "/images/sample/oleo-07.svg", legenda: "Troca de oleo", ordem: 7 },
      {
        url: "/images/sample/geral-08.svg",
        legenda: "Vista geral do motor",
        ordem: 8,
      },
    ];

    for (const foto of fotos) {
      await client.query(
        `INSERT INTO fotos (ordem_servico_id, url, legenda, ordem)
         VALUES ($1, $2, $3, $4);`,
        [ordemId, foto.url, foto.legenda, foto.ordem],
      );
    }
    console.log("Fotos criadas:", fotos.length);

    // 8. Usuario Admin
    const senhaHash = await bcrypt.hash("admin123", 1);
    await client.query(
      `INSERT INTO usuarios (username, email, password, oficina_id)
       VALUES ($1, $2, $3, $4);`,
      ["admin", "admin@servicheck.com", senhaHash, oficinaId],
    );
    console.log("Usuario admin criado: admin@servicheck.com / admin123");

    // 9. Checklist Padrao (itens que serao aplicados a novas ordens)
    const checklistPadraoEntrada = [
      "NIVEL DO OLEO",
      "FILTRO DE AR",
      "PALHETAS DO LIMPADOR",
      "ILUMINACAO",
      "BUZINA",
      "BATERIA",
      "CINTOS DE SEGURANCA",
      "EXTINTOR",
      "NIVEL DE AGUA",
      "PNEUS",
    ];

    for (let i = 0; i < checklistPadraoEntrada.length; i++) {
      await client.query(
        `INSERT INTO checklist_padrao (oficina_id, categoria, nome, ordem)
         VALUES ($1, $2, $3, $4);`,
        [oficinaId, "CHECKLIST_ENTRADA", checklistPadraoEntrada[i], i + 1],
      );
    }
    console.log(
      "Checklist padrao entrada criado:",
      checklistPadraoEntrada.length,
      "itens",
    );

    const checklistPadraoTecnica = [
      "FREIOS",
      "SUSPENSAO",
      "DIRECAO",
      "MOTOR",
      "TRANSMISSAO",
      "ALINHAMENTO",
      "BALANCEAMENTO",
      "SISTEMA DE ARREFECIMENTO",
      "CORREIA DENTADA",
      "SISTEMA ELETRICO",
    ];

    for (let i = 0; i < checklistPadraoTecnica.length; i++) {
      await client.query(
        `INSERT INTO checklist_padrao (oficina_id, categoria, nome, ordem)
         VALUES ($1, $2, $3, $4);`,
        [oficinaId, "TECNICA_DESEMPENHO", checklistPadraoTecnica[i], i + 1],
      );
    }
    console.log(
      "Checklist padrao tecnica criado:",
      checklistPadraoTecnica.length,
      "itens",
    );

    await client.query("COMMIT");
    console.log("\nSeed concluido com sucesso!");
    console.log("Ordem de servico ID:", ordemId);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erro no seed:", error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
