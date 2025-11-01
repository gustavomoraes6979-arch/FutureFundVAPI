// logger.js
import fs from "fs";
import path from "path";

const logDir = path.resolve("./logs");
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);

export function logToFile(entry) {
  const filePath = path.join(logDir, "logs.json");
  const logEntry = {
    timestamp: new Date().toISOString(),
    ...entry
  };

  let existing = [];
  if (fs.existsSync(filePath)) {
    try {
      existing = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch {
      existing = [];
    }
  }

  existing.push(logEntry);
  fs.writeFileSync(filePath, JSON.stringify(existing, null, 2));
}

export function logToConsole(type, message) {
  const color = {
    success: "\x1b[32m%s\x1b[0m",
    error: "\x1b[31m%s\x1b[0m",
    info: "\x1b[36m%s\x1b[0m"
  }[type] || "\x1b[37m%s\x1b[0m";

  console.log(color, `[${new Date().toLocaleTimeString()}] ${message}`);
}
