const { exec } = require("node:child_process");

function checkPostgres() {
  exec(
    "docker exec servicheck-postgres-dev pg_isready --host localhost",
    (error, stdout) => {
      if (stdout.search("accepting connections") === -1) {
        process.stdout.write(".");
        checkPostgres();
        return;
      }

      console.log("\n\nPostgres esta pronto!");
    },
  );
}

process.stdout.write("\nAguardando Postgres!");
checkPostgres();
