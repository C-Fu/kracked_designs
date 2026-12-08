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

function failUsage(err) {
  console.error(`error: ${err.message}\n`);
  console.error(USAGE);
  process.exitCode = 2;
}

async function main() {
  let parsed;
  try {
    parsed = parsePromptArgs(process.argv.slice(2));
  } catch (err) {
    if (err instanceof UsageError) {
      failUsage(err);
      return;
    }
    throw err;
  }

  if (parsed.help) {
    console.log(USAGE);
    return;
  }

  try {
    console.log(assemblePrompt(parsed.options));
  } catch (err) {
    if (err instanceof UsageError) {
      failUsage(err);
      return;
    }
    throw err;
  }
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exitCode = 1;
});
