/**
 * Prompt-formula assembly for kracked_designs mockups.
 *
 * Pure module: no writes, no side effects on import, node: builtins plus
 * ./manifest.mjs only. The assembled prompt mirrors the formula documented in
 * the root README.md's phrase table; the CLI (scripts/prompt.mjs) is the only
 * place that touches argv and stdio.
 *
 * Deterministic by design: no Date, no locale formatting, no randomness, no
 * environment reads. Same options -> identical bytes.
 */

import { parseArgs } from 'node:util';

import { DENSITIES } from './manifest.mjs';

export const DEFAULT_DENSITY = 'enterprise';
export const DEFAULT_PRESERVE_CLAUSES = Object.freeze(['colour/style/everything else necessary']);

/** A usage error: the CLI maps it to exit code 2. */
export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

export const USAGE = `kracked_designs prompt-formula helper

Usage:
  node scripts/prompt.mjs --subject "<text>" [options]
  node scripts/prompt.mjs --help

Assembles the mockup-authoring prompt documented in README.md's prompt formula.

Options:
  --subject <text>            Required. What the mockup is for (single line).
  --density <mode>            consumer|enterprise (default: enterprise).
                              consumer describes lots of negative space;
                              enterprise describes packed, information-first UI.
  --preserve <clause>         Repeatable. What to preserve from the reference
                              (default: colour/style/everything else necessary).
                              Clauses join in the order given, with ", ".
  --no-interactivity          Omit the "have some interactivity" clause.
  --no-component-separation   Omit the "clear separation between UI components
                              for AI reference" clause.
  -h, --help                  Print this help and exit 0.

Exit: 0 ok, 2 usage`;

/** Fixed clause strings, each traceable to a README phrase-table row. */
const CLAUSES = Object.freeze({
  frame: 'Generate a one page html mockup for',
  whether: "whether it's personal/consumer/home",
  consumerMode: 'lots of negative space',
  enterpriseMode: 'packed with information, no negative space',
  preserveTail: 'to show UI components',
  interactivity: 'Have some interactivity',
  separation: 'clear separation between UI components for AI reference',
});

/**
 * Parse argv for the prompt CLI.
 *
 * Returns `{ help: true }` for --help (even without --subject), otherwise
 * `{ help: false, options }` with resolved defaults. Throws UsageError on
 * unknown flags, positionals, an invalid --density or a missing --subject.
 */
export function parsePromptArgs(argv) {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      strict: true,
      options: {
        subject: { type: 'string' },
        density: { type: 'string' },
        preserve: { type: 'string', multiple: true },
        'no-interactivity': { type: 'boolean', default: false },
        'no-component-separation': { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
      },
    }));
  } catch (err) {
    throw new UsageError(err.message);
  }

  if (values.help) return { help: true };

  if (values.subject === undefined) {
    throw new UsageError('--subject is required (pass the mockup subject as a single line)');
  }

  const density = values.density ?? DEFAULT_DENSITY;
  if (!DENSITIES.includes(density)) {
    throw new UsageError(`--density "${density}" is not one of: ${DENSITIES.join(', ')}`);
  }

  return {
    help: false,
    options: {
      subject: values.subject,
      density,
      preserve: values.preserve ?? DEFAULT_PRESERVE_CLAUSES,
      interactivity: !values['no-interactivity'],
      componentSeparation: !values['no-component-separation'],
    },
  };
}

/**
 * Assemble the single-line authoring prompt.
 *
 * Throws UsageError on invalid input (defence in depth; the CLI already
 * validates): empty/whitespace or multi-line subject, unknown density, or an
 * empty/multi-line preserve clause.
 */
export function assemblePrompt({
  subject,
  density = DEFAULT_DENSITY,
  preserve = DEFAULT_PRESERVE_CLAUSES,
  interactivity = true,
  componentSeparation = true,
} = {}) {
  if (typeof subject !== 'string' || subject.trim() === '') {
    throw new UsageError('subject must be a non-empty string');
  }
  if (subject.includes('\n') || subject.includes('\r')) {
    throw new UsageError('subject must be a single line (no CR or LF)');
  }
  if (!DENSITIES.includes(density)) {
    throw new UsageError(`density "${density}" is not one of: ${DENSITIES.join(', ')}`);
  }
  if (!Array.isArray(preserve) || preserve.length === 0) {
    throw new UsageError('preserve must be a non-empty array of clauses');
  }
  const clauses = preserve.map((clause) => {
    if (typeof clause !== 'string' || clause.trim() === '') {
      throw new UsageError('each preserve clause must be a non-empty string');
    }
    if (clause.includes('\n') || clause.includes('\r')) {
      throw new UsageError('each preserve clause must be a single line (no CR or LF)');
    }
    return clause.trim();
  });

  const lots = density === 'consumer' ? ` (${CLAUSES.consumerMode})` : '';
  const packed = density === 'enterprise' ? ` (${CLAUSES.enterpriseMode})` : '';

  let tail = '';
  if (interactivity && componentSeparation) {
    tail = `${CLAUSES.interactivity}, and ${CLAUSES.separation}.`;
  } else if (interactivity) {
    tail = `${CLAUSES.interactivity}.`;
  } else if (componentSeparation) {
    tail = `Have ${CLAUSES.separation}.`;
  }

  const head = `${CLAUSES.frame} ${subject.trim()}, ${CLAUSES.whether}${lots} or enterprise${packed}. Preserve ${clauses.join(', ')} ${CLAUSES.preserveTail}.`;
  return tail ? `${head} ${tail}` : head;
}
