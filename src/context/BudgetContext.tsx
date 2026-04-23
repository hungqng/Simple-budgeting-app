import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { parseAmount, toMonthly, type IncomePeriod } from '../lib/money';
import { buildBudgetLlmContextV1 } from '../future/llmBridge';

export type ExpenseCategory = 'essential' | 'savings' | 'optional';

export type ExpenseItem = {
  id: string;
  name: string;
  amount: string;
};

type BudgetContextValue = {
  gross: string;
  period: IncomePeriod;
  net: string;
  essential: ExpenseItem[];
  savings: ExpenseItem[];
  optional: ExpenseItem[];
} & {
  monthlyGross: number;
  /** Zero when no net was entered. */
  monthlyNet: number;
  hasNet: boolean;
  /** Denominator for expense percentages (net monthly if set, else gross monthly). */
  incomeBaseForPercent: number;
  setGross: (v: string) => void;
  setPeriod: (p: IncomePeriod) => void;
  setNet: (v: string) => void;
  addExpense: (category: ExpenseCategory) => void;
  updateExpense: (
    category: ExpenseCategory,
    id: string,
    field: 'name' | 'amount',
    value: string
  ) => void;
  removeExpense: (category: ExpenseCategory, id: string) => void;
  /** Exposes a stable snapshot for future LLM use (no side effects). */
  getLlmContextSnapshot: () => ReturnType<typeof buildBudgetLlmContextV1>;
};

const defaultRow = (id: string): ExpenseItem => ({ id, name: '', amount: '' });

const defaultExpenses: Record<ExpenseCategory, ExpenseItem[]> = {
  essential: [defaultRow('e-1')],
  savings: [defaultRow('s-1')],
  optional: [defaultRow('o-1')],
};

const BudgetContext = createContext<BudgetContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function ensureAtLeastOne(list: ExpenseItem[]): ExpenseItem[] {
  if (list.length > 0) {
    return list;
  }
  return [defaultRow(makeId('x'))];
}

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [gross, setGross] = useState('');
  const [period, setPeriod] = useState<IncomePeriod>('monthly');
  const [net, setNet] = useState('');
  const [essential, setEssential] = useState<ExpenseItem[]>(defaultExpenses.essential);
  const [savings, setSavings] = useState<ExpenseItem[]>(defaultExpenses.savings);
  const [optional, setOptional] = useState<ExpenseItem[]>(defaultExpenses.optional);

  const monthlyGross = useMemo(
    () => toMonthly(parseAmount(gross), period),
    [gross, period]
  );
  const hasNet = net.trim() !== '';
  const monthlyNet = useMemo(
    () => (hasNet ? toMonthly(parseAmount(net), period) : 0),
    [net, period, hasNet]
  );
  const incomeBaseForPercent = hasNet && monthlyNet > 0 ? monthlyNet : monthlyGross;

  const addExpense = useCallback((category: ExpenseCategory) => {
    const id = makeId(
      category === 'essential' ? 'e' : category === 'savings' ? 's' : 'o'
    );
    const row = { id, name: '', amount: '' };
    if (category === 'essential') {
      setEssential((prev) => [...prev, row]);
    } else if (category === 'savings') {
      setSavings((prev) => [...prev, row]);
    } else {
      setOptional((prev) => [...prev, row]);
    }
  }, []);

  const updateExpense = useCallback(
    (category: ExpenseCategory, id: string, field: 'name' | 'amount', value: string) => {
      const mapList = (list: ExpenseItem[]) =>
        list.map((item) => (item.id === id ? { ...item, [field]: value } : item));
      if (category === 'essential') {
        setEssential((prev) => mapList(prev));
      } else if (category === 'savings') {
        setSavings((prev) => mapList(prev));
      } else {
        setOptional((prev) => mapList(prev));
      }
    },
    []
  );

  const removeExpense = useCallback((category: ExpenseCategory, id: string) => {
    if (category === 'essential') {
      setEssential((prev) => ensureAtLeastOne(prev.filter((e) => e.id !== id)));
    } else if (category === 'savings') {
      setSavings((prev) => ensureAtLeastOne(prev.filter((e) => e.id !== id)));
    } else {
      setOptional((prev) => ensureAtLeastOne(prev.filter((e) => e.id !== id)));
    }
  }, []);

  const getLlmContextSnapshot = useCallback(() => {
    return buildBudgetLlmContextV1({
      gross,
      period,
      net,
      expenses: {
        essential: essential.map((e) => ({ ...e })),
        savings: savings.map((e) => ({ ...e })),
        optional: optional.map((e) => ({ ...e })),
      },
    });
  }, [essential, gross, net, optional, period, savings]);

  const value = useMemo((): BudgetContextValue => {
    return {
      gross,
      period,
      net,
      essential,
      savings,
      optional,
      monthlyGross,
      monthlyNet: hasNet ? monthlyNet : 0,
      hasNet,
      incomeBaseForPercent,
      setGross,
      setPeriod,
      setNet,
      addExpense,
      updateExpense,
      removeExpense,
      getLlmContextSnapshot,
    };
  }, [
    addExpense,
    essential,
    getLlmContextSnapshot,
    gross,
    hasNet,
    incomeBaseForPercent,
    monthlyGross,
    monthlyNet,
    net,
    optional,
    period,
    removeExpense,
    savings,
    setNet,
    updateExpense,
  ]);

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) {
    throw new Error('useBudget must be used within BudgetProvider');
  }
  return ctx;
}
