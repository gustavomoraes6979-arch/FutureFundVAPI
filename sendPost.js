// sendPost.js
const axios = require('axios');
const chalk = require('chalk');
const fs = require('fs').promises;
const scenarios = require('./scenarios');

const WEBHOOK_URL = 'https://webhook.site/65cf52b3-fbf4-4a27-a46a-eaf46578991b';
const TOKEN = '99fafcbd-02fc-436d-a640-2267b8720d91';
const LOG_FILE = 'logs.json'; // arquivo onde salvamos os resultados

async function appendLog(entry) {
  try {
    // ler arquivo existente
    let data = [];
    try {
      const raw = await fs.readFile(LOG_FILE, 'utf8');
      data = JSON.parse(raw || '[]');
    } catch (e) {
      data = [];
    }
    data.push(entry);
    await fs.writeFile(LOG_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(chalk.yellow('⚠️ Erro ao salvar log:'), err.message);
  }
}

async function sendScenario(scenario) {
  const ts = new Date().toLocaleString();
  console.log(chalk.cyan(`[${ts}] Enviando ID ${scenario.appointment_id} ...`));

  const entry = {
    appointment_id: scenario.appointment_id,
    action: scenario.action,
    reason: scenario.reason,
    status: scenario.status,
    timestamp: ts,
    result: null,
    httpStatus: null,
    responseBody: null,
    errorMessage: null
  };

  try {
    const response = await axios.post(WEBHOOK_URL, scenario, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
      },
      timeout: 10000
    });

    entry.result = 'success';
    entry.httpStatus = response.status;
    entry.responseBody = response.data;

    console.log(chalk.green(`  ✅ POST enviado com sucesso: ID ${scenario.appointment_id}`));
  } catch (error) {
    entry.result = 'error';
    if (error.response) {
      entry.httpStatus = error.response.status;
      entry.responseBody = error.response.data;
      entry.errorMessage = `HTTP ${error.response.status}`;
    } else {
      entry.errorMessage = error.message;
    }

    console.log(chalk.red(`  ❌ Falha ao enviar ID ${scenario.appointment_id}`));
    if (entry.httpStatus) console.log(chalk.yellow(`  Status: ${entry.httpStatus}`));
    else console.log(chalk.yellow(`  Erro: ${entry.errorMessage}`));
  }

  // salvar no arquivo de logs
  await appendLog(entry);
}

async function runTests() {
  console.log(chalk.blue("\n🚀 Iniciando testes de cenários...\n"));
  // resetar/limpar logs.json antes de rodar (opcional)
  try {
    await fs.writeFile(LOG_FILE, JSON.stringify([], null, 2), 'utf8');
  } catch (e) {}
  for (const scenario of scenarios) {
    await sendScenario(scenario);
  }
  console.log(chalk.magenta("\n🎯 Todos os cenários foram testados.\n"));
}

runTests();
