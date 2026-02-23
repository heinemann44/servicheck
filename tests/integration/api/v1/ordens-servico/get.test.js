import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

beforeEach(async () => {
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/ordens-servico/[id]", () => {
  describe("Usuario anonimo", () => {
    test("Retorna ordem de servico completa por id", async () => {
      const { ordem, cliente, veiculo, oficina } =
        await orchestrator.createFullOrdemServico();

      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/ordens-servico/${ordem.id}`,
      );

      expect(response.status).toBe(200);

      const body = await response.json();

      expect(body.id).toBe(ordem.id);
      expect(body.status).toBe("NAO_FINALIZADO");

      // Cliente
      expect(body.cliente).toBeDefined();
      expect(body.cliente.id).toBe(cliente.id);
      expect(body.cliente.nome).toBe(cliente.nome);

      // Veiculo
      expect(body.veiculo).toBeDefined();
      expect(body.veiculo.placa).toBe(veiculo.placa);
      expect(body.veiculo.marca).toBe(veiculo.marca);
      expect(body.veiculo.modelo).toBe(veiculo.modelo);

      // Oficina
      expect(body.oficina).toBeDefined();
      expect(body.oficina.nome).toBe(oficina.nome);

      // Checklist
      expect(body.checklist).toBeDefined();
      expect(body.checklist.length).toBe(2);

      const checklistEntrada = body.checklist.find(
        (g) => g.categoria === "CHECKLIST_ENTRADA",
      );
      expect(checklistEntrada).toBeDefined();
      expect(checklistEntrada.itens.length).toBe(1);
      expect(checklistEntrada.itens[0].nome).toBe("OLEO DO MOTOR");

      const checklistTecnico = body.checklist.find(
        (g) => g.categoria === "TECNICA_DESEMPENHO",
      );
      expect(checklistTecnico).toBeDefined();
      expect(checklistTecnico.itens.length).toBe(1);
      expect(checklistTecnico.itens[0].status).toBe("REPROVADO");

      // Fotos
      expect(body.fotos).toBeDefined();
      expect(body.fotos.length).toBe(1);
      expect(body.fotos[0].legenda).toBe("Foto de entrada");

      // Avaliacao (nenhuma ainda)
      expect(body.avaliacao).toBeNull();
    });

    test("Retorna 404 para ordem inexistente", async () => {
      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/ordens-servico/00000000-0000-0000-0000-000000000000`,
      );

      expect(response.status).toBe(404);

      const body = await response.json();
      expect(body.name).toBe("NotFoundError");
    });
  });
});
