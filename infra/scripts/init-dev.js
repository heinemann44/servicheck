#!/usr/bin/env node

const { spawn, execSync } = require('child_process');

let nextDevProcess = null;

// Função para executar comandos npm sequencialmente
function runNpmScript(script) {
  console.log(`\n▶ Executando: npm run ${script}`);
  try {
    execSync(`npm run ${script}`, { stdio: 'inherit', shell: true });
  } catch (error) {
    throw new Error(`Falha ao executar 'npm run ${script}': ${error.message}`);
  }
}

// Função de cleanup
function cleanup() {
  console.log('\n🛑 Parando serviços...');
  try {
    execSync('npm run services:stop', { stdio: 'inherit', shell: true });
  } catch (error) {
    // Ignora erros no cleanup
  }
  if (nextDevProcess) {
    nextDevProcess.kill();
  }
  process.exit(0);
}

// Captura Ctrl+C e outros sinais de término
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', () => {
  if (nextDevProcess) {
    nextDevProcess.kill();
  }
});

// Executa o fluxo
async function main() {
  try {
    // 1. Inicia os serviços Docker
    runNpmScript('services:up');
    
    // 2. Aguarda o banco de dados estar pronto
    runNpmScript('services:wait:database');
    
    // 3. Executa as migrações
    runNpmScript('migrations:up');

    runNpmScript('seed');
    
    // 4. Inicia o Next.js em modo desenvolvimento
    console.log('\n▶ Iniciando Next.js em modo desenvolvimento...\n');
    nextDevProcess = spawn('npm', ['run', 'dev:next'], {
      stdio: 'inherit',
      shell: true
    });
    
    nextDevProcess.on('close', (code) => {
      process.exit(code || 0);
    });
    
    nextDevProcess.on('error', (error) => {
      console.error('Erro ao iniciar Next.js:', error.message);
      cleanup();
      process.exit(1);
    });
  } catch (error) {
    console.error('\n❌ Erro:', error.message);
    cleanup();
    process.exit(1);
  }
}

main();
