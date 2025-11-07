#!/usr/bin/env node
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const packageRoot = path.resolve(__dirname, "..");

const userRoot = process.env.INIT_CWD;

const env = {
  ...process.env,
  USER_ROOT: userRoot,
};

const child = spawn("npm", ["run", "start"], {
  stdio: "inherit",
  cwd: packageRoot,
  shell: true,
  env,
});

child.on("exit", (code) => {
  process.exit(code);
});
