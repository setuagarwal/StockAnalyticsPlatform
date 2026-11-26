# STOCK ANALYTICS PLATFORM --- AI CONTEXT V3

**Status:** Updated after completion and Git push of Indicator Milestone
/ Cleanup 10A--10E\
**Purpose:** Portable context for continuing development with an AI
assistant.\
**Source-of-truth rule:** This file preserves architecture, decisions,
rationale, milestones, constraints, and troubleshooting history. The
latest Git repository/source is authoritative for exact code,
dependencies, and folder structure.

## 1. Project overview

The Stock Analytics Platform is a personal-use stock analysis
application focused initially on NSE/BSE. It supports instrument search,
historical candlestick charts, technical indicators, and will later
support drawing tools, news, alerts, notes, workspace persistence, and
AI-assisted analysis.

The application should remain pragmatic, maintainable, reliable,
low-cost, and suitable for personal use. Position tracking is
acceptable, but full portfolio analytics, taxation, and broker
integration are outside current scope.

## 2. Technology and environment

Backend: Java 21, Spring Boot 3.3.5, Maven, Spring MVC,
WebClient/WebFlux client, Spring Validation, JPA, SQLite.

Frontend: React, TypeScript, Vite, Material UI, Axios, Lightweight
Charts. Zustand is available but should not be introduced merely to
reduce component size.

Environment: Windows 11, IntelliJ IDEA, Zulu JDK 21, Node through NVM.
Typical URLs are backend `http://localhost:8080` and frontend
`http://localhost:5173`.

## 3. Roadmap

``` text
v0.1 Skeleton
v0.2 Search
v0.3 Historical chart
v0.4 Indicators
v0.5 Drawing tools
v0.6 News
v0.7 Alerts
v1.0 MVP
```

Current position: v0.4 Indicators is complete, including
cleanup/regression 10A--10E. The verified latest code has been pushed to
Git. Next milestone is v0.5 Drawing Tools.

## 4. Backend architecture

``` text
MarketDataProvider
    ↓
YahooFinanceProvider / Dummy / future providers
    ↓
MarketDataProviderManager
    ↓
Services
    ↓
Controllers
```

Provider order is configurable. Automatic fallback is required. The
frontend never selects a provider. Provider identity is returned in API
responses. Yahoo Finance is currently primary. Indian exchanges receive
higher search-ranking preference.

`ProviderResult<T>` carries `data`, `providerCode`, and
`providerDisplayName`.

## 5. Current APIs

``` http
GET /api/v1/health
GET /api/v1/instruments/search?query=RELIANCE
GET /api/v1/instruments/{symbol}/historical-prices?range={range}&interval={interval}
```

The implemented search parameter is `query`; older documentation showing
`q` may be stale. Historical frontend defaults are `ONE_MONTH` and
`ONE_DAY`. Primary user-facing ranges are 1M, 1Y, 2Y, and 5Y. Intraday
remains intentionally deferred.

## 6. Search design

Search includes provider fallback, ranking, grouping, normalization,
generic query enhancement, and Indian-market preference. Historical
exchange scores: NSE 20, BSE 18, NYSE 8, NASDAQ 8, LSE 6, FRANKFURT 4.
Instrument-type scores: EQUITY 20, ETF 15, MUTUAL_FUND 10, INDEX 5,
UNKNOWN 0.

A large hard-coded alias table was rejected as the primary strategy.

## 7. Historical-price model

Daily historical prices remain date-based. Do not convert the backend
domain to timestamps until real intraday support is implemented. Revisit
`Instant`/`ZonedDateTime` and exchange timezone handling at that
milestone.

Frontend type after cleanup 10B:

``` ts
export interface HistoricalPricePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  adjustedClose: number | null;
  volume: number | null;
}

export interface HistoricalPriceResponse {
  data: HistoricalPricePoint[];
  providerCode: string;
  providerDisplayName: string;
}
```

## 8. Frontend architecture

Major components: `MainLayout`, `TopToolbar`, `LeftPanel`,
`ChartWorkspace`, `RightPanel`, `BottomPanel`.

`MainLayout` owns the selected instrument. `TopToolbar` performs
debounced search and reports selection to `MainLayout`; `ChartWorkspace`
receives the selected symbol/company.

Indicators belong functionally to the chart workspace, not the global
toolbar.

## 9. Chart workspace

Verified features include candlesticks, responsive resizing, symbol
switching, timeframe switching, loading/error handling, Volume, SMA,
EMA, RSI, MACD, custom indicator instances, legends, and warm-up
calculation history.

Resize handling uses `ResizeObserver` and `fitContent()`. Known
trade-off: `fitContent()` may reset future manual zoom/pan state.

## 10. Indicator model

``` ts
type IndicatorType = 'VOLUME' | 'SMA' | 'EMA' | 'RSI' | 'MACD';

export interface IndicatorParameters {
  period?: number;
  fastPeriod?: number;
  slowPeriod?: number;
  signalPeriod?: number;
}

export interface IndicatorConfiguration {
  id: string;
  type: IndicatorType;
  displayName: string;
  enabled: boolean;
  color: string;
  parameters: IndicatorParameters;
}
```

Multiple instances are supported. Storage remains a flat array; grouping
is a UI concern. Each instance has its own color. Volume is off by
default. Custom indicators are removable; predefined indicators are
protected. State should remain serializable for future workspace
persistence.

## 11. Indicator module structure

``` text
features/
├── chart/
│   ├── ChartWorkspace.tsx
│   ├── components/ChartCanvas.tsx
│   └── types/historicalPrice.ts
└── indicators/
    ├── components/
    │   ├── AddSmaDialog.tsx
    │   ├── AddEmaDialog.tsx
    │   ├── AddRsiDialog.tsx
    │   ├── AddMacdDialog.tsx
    │   ├── IndicatorDrawer.tsx
    │   └── IndicatorLegend.tsx
    ├── config/defaultIndicators.ts
    ├── services/
    │   ├── sma.ts
    │   ├── ema.ts
    │   ├── rsi.ts
    │   └── macd.ts
    └── types/indicator.ts
```

`ChartWorkspace` orchestrates fetch/state/dialogs. `ChartCanvas` creates
charts and renders indicators. Avoid excessive splitting solely to
reduce file length.

## 12. SMA --- complete

Rolling-sum calculation; predefined SMA 20/50/200; price-chart
rendering; legend; custom creation; positive integer validation;
duplicate prevention; colors; custom removal; predefined protection.
Warm-up history supports longer periods on short visible ranges.

## 13. EMA --- complete

Uses SMA seed and smoothing factor `2/(period+1)`. Predefined and custom
EMA rendering, legends, validation, duplicate prevention, colors, and
removal are complete.

## 14. RSI --- complete

Uses Wilder RSI. Requires a positive period and at least `period + 1`
prices. Initial average gain/loss uses the first period of changes, then
Wilder smoothing. Average loss zero gives 100; average gain zero gives
0. RSI renders in a dedicated lower panel with 70/30 reference lines,
legend, predefined RSI 14, and custom instances.

Known edge case: a completely flat sequence currently reaches the
loss-zero branch and returns 100 rather than neutral 50.

## 15. MACD --- complete

Default parameters are 12/26/9. All periods must be positive and fast \<
slow. MACD uses fast EMA minus slow EMA; signal is EMA of MACD;
histogram is MACD minus signal.

MACD renders in a dedicated lower panel with MACD line, signal line,
histogram, zero reference line, and latest-value legend. Custom MACD
instances support validation, duplicate prevention, colors, and removal.

## 16. Warm-up calculation architecture

A short visible range may not contain enough prices for longer
indicators. Indicator formulas must not be altered to force short-range
output.

Current mapping:

``` text
Visible 1M -> Calculation 1Y
Visible 1Y -> Calculation 2Y
Visible 2Y -> Calculation 5Y
Visible 5Y -> Calculation 5Y
```

Visible and calculation histories are fetched separately. Candles use
the visible response. Indicators calculate from warm-up history and are
filtered back to the visible start date. This is why default MACD now
works on 1M without changing its formula.

Known limitation: 5Y has no additional pre-range warm-up.

## 17. Lower-panel layout

RSI and MACD are separate lower panels. Approximate layout: no lower
panel = price 100%; one lower panel = price 72% / lower 28%; RSI + MACD
= price 44% / RSI 28% / MACD 28%.

Price/RSI/MACD zoom and pan are not synchronized. This is accepted for
now.

## 18. Cleanup milestone 10A--10E --- COMPLETE

### 10A

Removed temporary `[ChartWorkspace] history ranges` diagnostic logging
and obsolete debugging residue. No intended behavior change.

### 10B

Cleaned historical-price type declarations and standardized frontend
daily date to `string`. Chart/volume verified.

### 10C

Centralized canonical default MACD parameters and default indicator IDs;
removed redundant protected-ID arrays and repeated MACD fallback
literals; simplified drawer logic while preserving predefined protection
and custom removal.

### 10D

Removed the obsolete global Indicators toolbar control. The functional
Indicators control remains inside `ChartWorkspace`.
Workspace/Alerts/Settings placeholders were left unchanged.

### 10E

Full regression passed and was user-verified: - 1M / 1Y / 2Y / 5Y -
Volume off by default and toggleable - predefined/custom SMA -
predefined/custom EMA - RSI panel and 70/30 lines - custom RSI - MACD on
1M using warm-up data - MACD on 1Y/2Y/5Y - MACD signal/histogram -
custom MACD - simultaneous RSI + MACD - search/symbol switching -
enabled indicators refresh after symbol change - predefined indicators
protected - custom indicators removable - chart-local Indicators
control - obsolete global Indicators control removed - temporary warm-up
debug logging removed

**Indicator Milestone / Cleanup 10A--10E is COMPLETE. The verified
latest code was pushed to Git.**

## 19. Workspace persistence --- future

Future saved workspaces should restore symbol, timeframe, indicators,
parameters, colors/styles, drawings, support/resistance, trend-line
coordinates, visible panels, optional zoom, notes, and possibly an AI
snapshot.

SQLite is preferred for durable persistence rather than
localStorage-only persistence.

## 20. Database direction

Historical SQLite configuration:
`jdbc:sqlite:./database/stock-analytics.db`.

Conceptual future tables include instruments, workspaces,
workspace_indicators, drawings, notes, alerts, position_tracking,
user_preferences, historical_snapshots, and optional provider_cache.

Do not assume the planned schema is implemented. Inspect latest source
first. Persist user-owned state; do not store the entire market-history
universe by default.

## 21. Drawing Tools --- next milestone

Next roadmap milestone: **v0.5 Drawing Tools**.

Recommended first step: **11A --- drawing model and interaction
design**.

Start with: 1. manual trend line 2. support/resistance 3. additional
interactions 4. persistence after the model stabilizes

Proposed serializable direction:

``` ts
interface DrawingConfiguration {
  id: string;
  type: 'TREND_LINE' | 'SUPPORT' | 'RESISTANCE';
  visible: boolean;
  data: {
    startTime: string;
    startPrice: number;
    endTime: string;
    endPrice: number;
  };
}
```

This is a design direction, not necessarily implemented code.

## 22. Known technical debt

1.  `ChartWorkspace` remains a relatively large orchestration component.
2.  `ChartCanvas` remains relatively large and recreates chart/series on
    some indicator changes.
3.  Do not refactor either solely due file length.
4.  Provider-order configuration may still center on instrument search
    and be reused for historical retrieval.
5.  Some handbook/API documentation may be stale.
6.  Planned database schema is ahead of implementation.
7.  `fitContent()` can reset zoom/pan.
8.  Workspace persistence is not implemented.
9.  Drawing tools are not implemented.
10. News, alerts, and notes are future.
11. Generic plugin runtime is not implemented.
12. Chart panels do not synchronize zoom/pan.
13. RSI + MACD reduces price-chart height.
14. 5Y has no extra warm-up.
15. Flat-price RSI behavior can be revisited.
16. Intraday remains deferred.

Previously known duplicate historical-price declarations, temporary
warm-up diagnostics, and redundant global Indicators control were
addressed in milestone 10.

## 23. Troubleshooting history

Resolved/managed issues include Maven setup, JDK mismatch, Surefire
fork/temp failures, SQLite native loading, ProviderResult migration
mismatches, Yahoo configuration, ranking, frontend imports/types,
TypeScript `Array.at`, Rollup optional dependency, localhost connection,
CORS, chart resize/refit, SMA rendering/legend, missing `Button` import
during refactor, missing EMA dialog state variables, and 1M MACD
insufficient history.

The 1M MACD problem was solved through warm-up data, not formula
modification.

## 24. Decision register

-   DEC-001 Personal-use architecture; avoid enterprise overengineering.
-   DEC-002 Prefer on-demand provider calls.
-   DEC-003 Provider selection is backend-only.
-   DEC-004 Provider order is configurable.
-   DEC-005 Provider identity is returned.
-   DEC-006 Indian-market ranking priority.
-   DEC-007 Generic query enhancement.
-   DEC-008 Tracking allowed; full portfolio management excluded.
-   DEC-009 Daily before intraday.
-   DEC-010 Date-based historical model until actual intraday work.
-   DEC-011 Usable frontend chart before intraday.
-   DEC-012 Lightweight Charts.
-   DEC-013 Indicators belong to ChartWorkspace.
-   DEC-014 Volume is an indicator and off by default.
-   DEC-015 Multiple indicator instances.
-   DEC-016 Flat indicator model; UI grouping only.
-   DEC-017 Per-instance colors.
-   DEC-018 Indicator identity/parameters/latest value shown on chart.
-   DEC-019 Future saved workspace restores chart state.
-   DEC-020 SQLite preferred for durable workspace persistence.
-   DEC-021 Serializable-first UI state.
-   DEC-022 Update AI context after major milestones.
-   DEC-023 AI Markdown stores architecture/history/decisions; latest
    Git/source stores exact implementation.
-   DEC-024 RSI uses a dedicated lower panel.
-   DEC-025 MACD uses a dedicated lower panel.
-   DEC-026 Indicators may calculate from larger warm-up history than
    visible range.
-   DEC-027 Do not alter indicator formulas merely to fit short ranges.
-   DEC-028 Avoid further structural refactoring without a concrete
    need.
-   DEC-029 Remove redundant global Indicators toolbar action after
    chart-local functionality is established.

## 25. Rejected / deferred approaches

Rejected: full portfolio management; alias-heavy search; volume always
visible; single-instance indicators; simplistic indicator dropdown;
localStorage-only durable persistence; excessive component splitting;
altering MACD mathematics for 1M.

Deferred: intraday; synchronized zoom/pan; broad
ChartWorkspace/ChartCanvas refactoring; drawing persistence until model
stabilizes; generic plugin runtime; advanced workspace persistence.

## 26. Current verified baseline

Verified working before Drawing Tools: - health - instrument
search/ranking - provider fallback architecture - historical prices -
frontend build - React/Axios/backend integration - candlestick chart -
1M/1Y/2Y/5Y - symbol switching - Volume - SMA/custom SMA - EMA/custom
EMA - RSI/custom RSI - MACD/custom MACD - 1M MACD warm-up - legends -
grouped drawer - predefined protection - custom deletion - simultaneous
RSI + MACD - chart-local Indicators control - cleanup 10A--10E

The user verified the complete 10E checklist and then pushed the latest
verified changes to Git.

## 27. Instructions for future AI sessions

Treat latest Git/latest project ZIP as exact code source of truth. Use
this file for decisions and history. Preserve provider abstraction,
backend provider selection, Indian-market preference, ProviderResult
metadata, serializable multi-instance indicators, Volume-off default,
chart-local indicator configuration, and warm-up calculation history.

Do not introduce portfolio analytics, switch daily dates to timestamps,
change indicator formulas to force short-range values, or refactor large
chart components solely because of size.

Continue one small step at a time. The user reviews changes before
merge. Update this context after significant milestones.

## 28. Next action

Begin **11A --- Drawing Tools: model and interaction design**.

Initial implementation priority: **Manual Trend Line**.

Do not combine trend line, support/resistance, persistence,
auto-detection, and a large drawing framework in one change. Establish
the smallest clean serializable drawing model and interaction lifecycle
first.
