// logger.js — versão final compatível com ESModules (Dia 7)

import fs from "fs";
import path from "path";
import chalk from "chalk";

const logsDir = path.resolve("./logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const logFile = path.join(logsDir, "autoDemo_log.txt");

// Função unificada de log
function log(message, type = "info") {
  const timestamp = new Date().toISOString();
  const entry = `[${timestamp}] [${type.toUpperCase()}] ${message}`;

  // Cor no terminal
  switch (type) {
    case "error":
      console.log(chalk.red(entry));
      break;
    case "success":
      console.log(chalk.green(entry));
      break;
    case "warn":
      console.log(chalk.yellow(entry));
      break;
    default:
      console.log(chalk.gray(entry));
  }

  // Grava no arquivo
  try {
    fs.appendFileSync(logFile, entry + "\n");
  } catch (err) {
    console.error("Erro ao salvar log:", err.message);
  }
}

// Export padrão e nomeado
export { log };
export default { log };
