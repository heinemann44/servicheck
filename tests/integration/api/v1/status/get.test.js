import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("GET /api/v1/status", () => {
  describe("Usuario anonimo", () => {
    test("Retorna status do sistema com informacoes do banco", async () => {
      const response = await fetch(
        `${orchestrator.webserverUrl}/api/v1/status`,
      );
      const body = await response.json();

      expect(response.status).toBe(200);

      expect(body.updated_at).toBeDefined();
      const parsedDate = new Date(body.updated_at).toISOString();
      expect(body.updated_at).toEqual(parsedDate);

      expect(body.dependencies.database.version).toBeDefined();
      expect(body.dependencies.database.max_connections).toBeDefined();
      expect(body.dependencies.database.opened_connections).toBeDefined();
      expect(body.dependencies.database.opened_connections).toBeGreaterThan(0);
    });
  });
});
