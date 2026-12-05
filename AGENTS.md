# STONKZ.EXE — AI Development Instructions

## 1. Project Overview

STONKZ.EXE is a lighthearted, browser-based financial simulation game aimed primarily at high school students.

The entire game takes place inside the fictional computer of the protagonist.

The protagonist is a junior programmer earning $1,000 per month. They unexpectedly receive a $10,000 inheritance from a previously unknown relative and decide to try investing.

The protagonist is:
- Unusually knowledgeable about financial concepts.
- Sarcastic, occasionally lazy, and humorous.
- Fascinated by large numbers.
- Protective of their free time.
- Interested in making as much money as possible.

The game's primary objective is to grow the player's wealth through simulated investments.

The game is educational, but education should emerge naturally through gameplay and character dialogue rather than conventional tutorials.

**Important:** STONKZ.EXE is a game, not a real financial service. All money and investments are simulated.

## 2. Core Design Philosophy

Follow these principles throughout development:

1. Gameplay comes first. Every feature should contribute to the experience.
2. Keep the game accessible to people with little or no financial knowledge.
3. Prioritize functionality over unnecessary complexity.
4. Maintain a consistent visual identity.
5. Use humor and character dialogue to make financial education entertaining.
6. Keep financial calculations logically consistent.
7. Avoid unnecessary external APIs and paid services.
8. Build incrementally. Do not implement multiple unrelated features simultaneously.

Do not turn the project into a generic banking application, trading platform, or SaaS dashboard.

## 3. Technology Stack

Use the following technologies:

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Lucide React for icons
- Recharts for financial charts
- LocalStorage for initial game persistence
- Vercel for deployment

Use the latest compatible stable versions already installed in the project.

Do not introduce additional dependencies without a clear reason.

## 4. The Fictional Computer

The computer is the game's primary interface.

The fictional operating system is called **OSn't**.

The desktop should include:
- Desktop wallpaper.
- Application icons.
- Taskbar.
- Clock and simulated date.
- Start menu or application launcher.
- Application windows.

Applications should open within the desktop environment rather than navigating to unrelated website pages.

### Window management

Windows should support:
- Opening.
- Closing.
- Minimizing.
- Maximizing.
- Restoring.
- Dragging.
- Resizing where appropriate.
- Bringing the active window to the foreground.

Create reusable window-management logic.

Avoid duplicating window functionality across applications.

### Initial applications

| Application | Function |
|---|---|
| Elgoog | Fictional search engine |
| Stonkz | Investment and trading platform |
| Monay | Banking and account management |
| The Daily Byte | Financial news |
| Calc.exe | Calculator |

Applications may initially contain placeholder content, but their visual appearance should be consistent with the fictional operating system.

## 5. Game Mechanics

The game will eventually include the following systems.

### Starting conditions

- Initial inheritance: $10,000.
- Monthly salary: $1,000.
- Starting investments: None.
- Starting employment: Junior programmer.
- Initial objective: Grow total wealth.

The inheritance is a one-time event, not recurring income.

### Investment categories

The simulation should eventually support:

- Individual stocks.
- Exchange-traded funds (ETFs).
- Government bonds.
- Corporate bonds.
- Cryptocurrencies.
- Commodities.
- Cash and savings accounts.

Assets should have different characteristics, risk profiles, volatility levels, and market sensitivities.

### Financial calculations

Keep financial calculations separate from UI components.

Implement reusable functions for:
- Buying assets.
- Selling assets.
- Calculating holdings.
- Calculating average purchase prices.
- Calculating realized profit and loss.
- Calculating unrealized profit and loss.
- Calculating total portfolio value.
- Calculating total net worth.

Never allow purchases that exceed available cash.

Prevent invalid transactions, negative quantities, and other inconsistent financial states.

Use appropriate precision when handling monetary values. Avoid relying on floating-point arithmetic without rounding or other safeguards.

### Time progression

The player should be able to advance the simulation by one day.

Advancing time should eventually:
- Update asset prices.
- Generate economic events.
- Generate corresponding news.
- Process salary payments when applicable.
- Update the simulated date.

Browsing applications and reading news should not independently advance time.

## 6. Market Simulation

The market should be simulated locally.

Do not require real financial market APIs for the initial version.

Asset prices should be influenced by:
- Individual asset characteristics.
- General economic conditions.
- Interest rates.
- Inflation.
- Sector developments.
- Company-specific news.
- Random market fluctuations.

News and price movements must originate from the same underlying economic events.

For example, an interest rate increase should influence relevant assets consistently with the event.

Use a seeded random number generator where practical so that simulation scenarios can be reproduced during testing.

Avoid arbitrary price changes that contradict the events presented to the player.

The simulation does not need to be a perfect representation of real financial markets, but its assumptions should be internally consistent and understandable.

## 7. News System

The Daily Byte is the game's fictional news application.

News should include:
- Economic developments.
- Company announcements.
- Industry developments.
- Market events.
- Occasionally humorous or absurd stories.

News must be connected to the simulation engine.

Do not independently generate random headlines unrelated to actual simulated events.

Each news item should ideally contain:
- Headline.
- Short description.
- Publication date.
- Relevant assets or economic variables.
- Event category.

## 8. Character Dialogue and Education

The protagonist's internal monologue is the primary educational mechanism.

Do not introduce conventional tutorial popups unless absolutely necessary.

Instead, trigger contextual dialogue when relevant events occur.

Examples:

- First ETF purchase: explain diversification.
- First bond purchase: explain coupons and maturity.
- Concentrated portfolio: introduce concentration risk.
- Market decline: explain volatility.
- First salary payment: explain recurring income.

Dialogue should be:
- Short.
- Conversational.
- Occasionally sarcastic.
- Easy to understand.
- Appropriate for high school students.

The protagonist should sound knowledgeable, not like a textbook.

Avoid repeating explanations the player has already received.

Track previously displayed educational dialogue where appropriate.

## 9. Visual Design

The game should look like a polished fictional computer operating system.

### Visual direction

Aim for:
- Modern desktop UI.
- Clean typography.
- Consistent spacing.
- Subtle shadows and borders.
- Distinct application identities.
- Carefully chosen accent colors.
- Smooth but restrained animations.

The aesthetic should be playful without looking childish.

Financial applications can use professional data visualizations, but they must still feel like applications inside the same fictional computer.

### Important restrictions

Avoid:
- Generic SaaS landing pages.
- Excessive gradients.
- Excessive glassmorphism.
- Unnecessary animations.
- Inconsistent component styling.
- Oversized dashboard cards.
- Unnecessary visual clutter.

Prioritize desktop-sized screens, since the computer interface is the central gameplay environment.

Maintain reasonable responsiveness for smaller screens.

## 10. Architecture and Code Quality

Keep the codebase modular and maintainable.

Suggested organization:

- `app/` — Next.js routes and application entry points.
- `components/desktop/` — Desktop environment and window management.
- `components/apps/` — Individual in-game applications.
- `components/ui/` — Reusable interface components.
- `game/engine/` — Simulation and market logic.
- `game/finance/` — Financial calculations and transactions.
- `game/events/` — Economic event generation.
- `game/dialogue/` — Character dialogue and educational triggers.
- `game/data/` — Initial assets and configuration.
- `hooks/` — Reusable React hooks.
- `types/` — Shared TypeScript types.
- `lib/` — General utilities.

This is a suggested structure, not a requirement to create every directory immediately.

Keep business logic independent of React components wherever possible.

Use centralized game state. Applications such as Stonkz and Monay must read from the same underlying financial state.

Use descriptive variable and function names.

Avoid:
- `any` unless genuinely unavoidable.
- Massive components.
- Duplicated business logic.
- Unnecessary abstractions.
- Hardcoded financial calculations inside UI components.

## 11. Persistence

Initially, persist game state using LocalStorage.

Persist:
- Player balance.
- Portfolio holdings.
- Transaction history.
- Current simulation date.
- Market prices and relevant economic variables.
- Previously displayed dialogue.
- Game settings.

Ensure the game survives browser refreshes.

Validate saved state when loading it.

Handle missing, corrupted, or outdated saved data gracefully.

Do not introduce authentication or a database until explicitly requested.

## 12. Testing and Reliability

Financial calculations must be tested.

Prioritize tests for:
- Buying and selling.
- Cash balance updates.
- Portfolio valuation.
- Profit and loss calculations.
- Salary payments.
- Time progression.
- Market event processing.
- Persistence and restoration.

After implementing a feature:

1. Check for TypeScript errors.
2. Check for build errors.
3. Test relevant interactions.
4. Check for regressions in existing functionality.

Never claim a feature is working without actually checking it.

## 13. Development Workflow for AI Agents

Work incrementally.

Before implementing a substantial feature:

1. Inspect the existing project structure.
2. Identify relevant files.
3. Understand existing state management and conventions.
4. Propose a short implementation plan.
5. Implement only the requested feature.

When modifying existing code:
- Preserve working functionality.
- Avoid unnecessary rewrites.
- Keep changes focused.
- Reuse existing components and utilities.
- Do not overwrite unrelated work.

After implementation, explain:
- What changed.
- Which files were modified.
- Any dependencies added.
- Any remaining issues.
- How the feature was tested.

If a requirement is ambiguous, ask for clarification rather than inventing major functionality.

## 14. Scope Management

The project will be developed in stages.

Do not attempt to implement the entire game in one operation.

The initial prototype should prioritize:

1. Functional desktop environment.
2. Application window management.
3. Banking application.
4. Investment platform.
5. Buy/sell functionality.
6. Daily simulation.
7. Contextual news.
8. Character dialogue.
9. Persistence.

Features such as multiplayer, online leaderboards, authentication, and advanced economic models are explicitly outside the initial prototype scope.

**Final instruction: Build a coherent, entertaining game. Do not sacrifice functionality, maintainability, or the game's personality for unnecessary technical sophistication.**

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
