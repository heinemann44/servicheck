import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

beforeEach(async () => {
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/avaliacoes", () => {
  describe("Usuario anonimo", () => {
    test("Cria avaliacao com nota valida", async () => {
      const { ordem } = await orchestrator.createFullOrdemServico();

      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/avaliacoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ordem_servico_id: ordem.id,
            nota: 5,
            comentario: "Excelente servico!",
          }),
        },
      );

      expect(response.status).toBe(201);

      const body = await response.json();

      expect(body.id).toBeDefined();
      expect(body.ordem_servico_id).toBe(ordem.id);
      expect(body.nota).toBe(5);
      expect(body.comentario).toBe("Excelente servico!");
    });

    test("Cria avaliacao sem comentario", async () => {
      const { ordem } = await orchestrator.createFullOrdemServico();

      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/avaliacoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ordem_servico_id: ordem.id,
            nota: 3,
          }),
        },
      );

      expect(response.status).toBe(201);

      const body = await response.json();
      expect(body.nota).toBe(3);
      expect(body.comentario).toBeNull();
    });

    test("Rejeita avaliacao duplicada para mesma ordem", async () => {
      const { ordem } = await orchestrator.createFullOrdemServico();

      const response1 = await fetch(
        `${orchestrator.webserverUrl}/api/v1/avaliacoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ordem_servico_id: ordem.id,
            nota: 4,
          }),
        },
      );

      expect(response1.status).toBe(201);

      const response2 = await fetch(
        `${orchestrator.webserverUrl}/api/v1/avaliacoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ordem_servico_id: ordem.id,
            nota: 2,
          }),
        },
      );

      expect(response2.status).toBe(400);

      const body = await response2.json();
      expect(body.name).toBe("ValidationError");
      expect(body.message).toBe(
        "Esta ordem de servico ja possui uma avaliacao.",
      );
    });

    test("Rejeita avaliacao sem campos obrigatorios", async () => {
      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/avaliacoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );

      expect(response.status).toBe(400);

      const body = await response.json();
      expect(body.name).toBe("ValidationError");
      expect(body.message).toBe("ordem_servico_id e nota sao obrigatorios.");
    });

    test("Rejeita avaliacao com nota fora do intervalo", async () => {
      const { ordem } = await orchestrator.createFullOrdemServico();

      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/avaliacoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ordem_servico_id: ordem.id,
            nota: 6,
          }),
        },
      );

      expect(response.status).toBe(400);

      const body = await response.json();
      expect(body.name).toBe("ValidationError");
      expect(body.message).toBe("A nota deve ser entre 1 e 5.");
    });

    test("Avaliacao aparece na ordem de servico completa", async () => {
      const { ordem } = await orchestrator.createFullOrdemServico();

      await fetch(`${orchestrator.webserverUrl}/api/v1/avaliacoes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ordem_servico_id: ordem.id,
          nota: 5,
        }),
      });

      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/ordens-servico/${ordem.id}`,
      );

      expect(response.status).toBe(200);

      const body = await response.json();
      expect(body.avaliacao).toBeDefined();
      expect(body.avaliacao).not.toBeNull();
      expect(body.avaliacao.nota).toBe(5);
    });
  });
});
