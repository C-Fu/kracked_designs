#!/usr/bin/env node
/**
 * Prompt-formula helper CLI.
 *
 *   node scripts/prompt.mjs --subject "<text>" [options]
 *   node scripts/prompt.mjs --help
 *
 * Exit codes
 *   0 — prompt printed (or help)
 *   2 — usage error
 */

import { UsageError, parsePromptArgs, assemblePrompt, USAGE } from './lib/prompt.mjs';

async function main() {
  let parsed;
  try {
    parsed = parsePromptArgs(process.argv.slice(2));
  } catch (err) {
    if (err instanceof UsageError) {
      console.error(`error: ${err.message}\n`);
      console.error(USAGE);
      process.exitCode = 2;
      return;
    }
    throw err;
  }

  if (parsed.help) {
    console.log(USAGE);
    return;
  }

  console.log(assemblePrompt(parsed.options));
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exitCode = 1;
});
