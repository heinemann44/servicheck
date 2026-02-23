import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

beforeEach(async () => {
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/auth/login", () => {
  describe("Usuario anonimo", () => {
    test("Login com telefone valido retorna cliente e ordens", async () => {
      const { cliente, ordem } = await orchestrator.createFullOrdemServico();

      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ telefone: cliente.telefone }),
        },
      );

      expect(response.status).toBe(200);

      const body = await response.json();

      expect(body.cliente).toBeDefined();
      expect(body.cliente.id).toBe(cliente.id);
      expect(body.cliente.nome).toBe(cliente.nome);
      expect(body.cliente.telefone).toBe(cliente.telefone);

      expect(body.ordens).toBeDefined();
      expect(body.ordens.length).toBeGreaterThanOrEqual(1);
      expect(body.ordens[0].id).toBe(ordem.id);

      const setCookie = response.headers.get("set-cookie");
      expect(setCookie).toBeDefined();
      expect(setCookie).toContain("session_id=");
    });

    test("Login sem telefone retorna 400", async () => {
      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );

      expect(response.status).toBe(400);

      const body = await response.json();
      expect(body.name).toBe("ValidationError");
      expect(body.message).toBe("O telefone e obrigatorio.");
    });

    test("Login com telefone inexistente retorna 404", async () => {
      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ telefone: "(00) 00000-0000" }),
        },
      );

      expect(response.status).toBe(404);

      const body = await response.json();
      expect(body.name).toBe("NotFoundError");
    });
  });
});
