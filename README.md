# Simple Budgeting

A focused mobile budgeting app that helps you compare **income** to **monthly expenses** in three categories—**essential**, **savings**, and **optional**—and review a **summary** with per-line percentages against your income. Built with **Expo** and **React Native** so one codebase runs on **iOS** and **Android**.

## Features

- **Income** — Enter gross income with a **monthly** or **annual** period; annual values are normalized to a monthly view across the app. Optional **net (take-home)** uses the same period and appears on the summary when provided.
- **Expenses** — For each category, add labeled lines with amounts. All expense amounts are **per month**. Remove or add lines as needed.
- **Summary** — Shows normalized monthly **gross** and **net**, lists expenses by section with each line’s **share of income** (percentages use **net** when it is entered and positive; otherwise **gross**), subtotals by section, and total expenses.
- **Future LLM support** — A small `src/future/llmBridge` module and `getLlmContextSnapshot()` on the budget context define a versioned data shape for optional future integrations (categorization, natural-language input, and similar features). No model calls are made today.

## Tech stack

- [Expo](https://expo.dev/) ~54, [React Native](https://reactnative.dev/) 0.81, React 19, TypeScript
- [React Navigation](https://reactnavigation.org/) (native stack)
- [React Native Safe Area Context](https://github.com/th3rdwave/react-native-safe-area-context)

## Prerequisites

- **Node.js** (LTS recommended) and **npm**
- For **iOS**: macOS with Xcode, or a physical iPhone with [Expo Go](https://expo.dev/go)
- For **Android**: Android Studio / emulator, or a device with Expo Go
- A network connection the first time you run `npm install` and `expo start`

## Getting started

```bash
cd SimpleBudgetingApp
npm install
```

Start the development server:

```bash
npm start
```

Then:

- Press **`i`** for the iOS simulator, **`a`** for Android, or scan the QR code with **Expo Go** on a device.
- Or run: `npm run ios` or `npm run android` (requires a configured local iOS/Android environment).

A web build is also available: `npm run web`.

## Project structure

| Path | Purpose |
|------|---------|
| `App.tsx` | App root, safe area, budget provider, navigator |
| `src/context/BudgetContext.tsx` | Global budget state and actions, LLM snapshot helper |
| `src/navigation/RootNavigator.tsx` | Screen stack: Income → Expenses → Summary |
| `src/screens/` | `IncomeScreen`, `ExpensesScreen`, `SummaryScreen` |
| `src/lib/money.ts` | Parsing, monthly normalization, currency/percent formatting |
| `src/future/llmBridge.ts` | Versioned `BudgetLlmContextV1` and builder for future LLM use |
| `src/components/` | Shared UI (e.g. primary button) |
| `src/theme.ts` | Colors, spacing, radii |

## Development notes

- **Typecheck**: `npx tsc --noEmit`
- Data is **in memory** only; closing the app clears entries unless you add persistence later (e.g. `AsyncStorage` or a backend).

## License

Private; all rights reserved unless you add an explicit open-source license.
