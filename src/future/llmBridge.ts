import type { IncomePeriod } from '../lib/money';

/**
 * Reserved for a future LLM layer (categorization, natural-language entry, tips).
 * Keep all budgeting math and persistence in the main app; this module is only for
 * opt-in, provider-agnostic LLM calls later.
 */

export type BudgetLlmContextV1 = {
  version: 1;
  gross: string;
  period: IncomePeriod;
  net: string;
  expenses: {
    essential: { id: string; name: string; amount: string }[];
    savings: { id: string; name: string; amount: string }[];
    optional: { id: string; name: string; amount: string }[];
  };
};

/** When you add an LLM, serialize user-entered data here; do not send PII you do not intend to. */
export function buildBudgetLlmContextV1(
  p: Omit<BudgetLlmContextV1, 'version'>
): BudgetLlmContextV1 {
  return { version: 1, ...p };
}
