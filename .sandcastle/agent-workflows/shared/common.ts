import * as fs from "node:fs";
import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";

export const outputDir = (): string => process.env.OUTPUT_DIR ?? "/tmp";

export const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing required env var: ${name}`);
    process.exit(1);
  }
  return value;
};

export const writeJson = (filename: string, value: unknown): void => {
  fs.mkdirSync(outputDir(), { recursive: true });
  fs.writeFileSync(
    path.join(outputDir(), filename),
    JSON.stringify(value, null, 2)
  );
};

// The one agent every factory workflow runs. Each workflow installs it and
// passes it the repository secret below.
// Agent: Codex
// Install: npm install -g @openai/codex
// Secret: CODEX_AUTH_JSON
//
// Codex runs on a ChatGPT subscription, not an API key. Each workflow writes
// the secret to ~/.codex/auth.json, where Codex finds it, and saves it back
// afterwards because Codex renews it. This repository is public, so every
// workflow only hands the agent issues opened by the owner or a collaborator.
// A ChatGPT login accepts fewer models than an API key: gpt-5.4 is refused.
//
// Sandcastle runs every agent with its permission checks skipped, so it can
// use any tool.
export const claudeAgent = () => sandcastle.codex("gpt-6.2-sol");
