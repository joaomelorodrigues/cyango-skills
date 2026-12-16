#!/usr/bin/env node
// Builds the OpenAI plugin ZIP: manifest, the hosted MCP server URL, skills and icon.
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginDir = path.join(root, "plugin");
const openaiDir = path.join(root, "openai");
const buildDir = path.join(root, "build", "openai");
const stageDir = path.join(buildDir, "cyango");

const manifest = JSON.parse(fs.readFileSync(path.join(openaiDir, "plugin.json"), "utf8"));
const mcp = JSON.parse(fs.readFileSync(path.join(openaiDir, "mcp.json"), "utf8"));
const auth = mcp.mcpServers?.cyango?.extensions?.["com.openai"]?.auth;
if (auth?.type !== "oauth" || auth?.client?.mode !== "dcr" || !auth.baseScopes?.includes("mcp")) {
  throw new Error("openai/mcp.json must declare OAuth DCR with the mcp scope");
}
// OpenAI rejects the upload without these, even though the server publishes them in its OAuth metadata.
for (const field of ["authorizationUrl", "tokenUrl", "registrationUrl"]) {
  if (!auth[field]?.startsWith("https://")) throw new Error(`openai/mcp.json auth needs an https ${field}`);
}
fs.rmSync(buildDir, { recursive: true, force: true });
fs.mkdirSync(path.join(stageDir, "assets"), { recursive: true });

fs.copyFileSync(path.join(openaiDir, "plugin.json"), path.join(stageDir, "plugin.json"));
fs.copyFileSync(path.join(openaiDir, "mcp.json"), path.join(stageDir, "mcp.json"));
fs.copyFileSync(path.join(pluginDir, "LICENSE"), path.join(stageDir, "LICENSE"));
fs.copyFileSync(path.join(pluginDir, ".claude-plugin", "icon.png"), path.join(stageDir, "assets", "icon.png"));
fs.cpSync(path.join(pluginDir, "skills"), path.join(stageDir, "skills"), { recursive: true });
fs.cpSync(path.join(openaiDir, "skills"), path.join(stageDir, "skills"), { recursive: true });

const zipPath = path.join(buildDir, `cyango-openai-${manifest.version}.zip`);
execSync(`zip -qr -X "${zipPath}" . -x "*.DS_Store"`, { cwd: stageDir, stdio: "inherit" });
console.log(`Built ${path.relative(root, zipPath)}`);
