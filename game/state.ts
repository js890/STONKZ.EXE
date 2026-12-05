export type AssetCategory = "Stock" | "ETF" | "Bond" | "Crypto";

export type Asset = {
  id: string;
  ticker: string;
  name: string;
  category: AssetCategory;
  price: number;
  risk: number;
  sector: string;
};

export type Holding = {
  quantity: number;
  costBasis: number;
};

export type Transaction = {
  id: string;
  type: "buy" | "sell" | "salary";
  ticker: string;
  quantity: number;
  price: number;
  date: string;
  realizedPnl?: number;
};

export type NewsItem = {
  headline: string;
  description: string;
  date: string;
  category: string;
  ticker?: string;
};

export type GameState = {
  version: 1;
  date: string;
  daysElapsed: number;
  cash: number;
  assets: Asset[];
  holdings: Record<string, Holding>;
  transactions: Transaction[];
  news: NewsItem[];
  dialogue: string;
  seed: number;
  wealthHistory: number[];
};

const money = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const quantityPrecision = (value: number) => Math.round(value * 1000) / 1000;

function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(`${value}T12:00:00Z`)) &&
    new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value
  );
}

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== "object") return false;
  const transaction = value as Partial<Transaction>;
  return (
    typeof transaction.id === "string" &&
    (transaction.type === "buy" || transaction.type === "sell" || transaction.type === "salary") &&
    typeof transaction.ticker === "string" &&
    typeof transaction.quantity === "number" &&
    Number.isFinite(transaction.quantity) &&
    transaction.quantity > 0 &&
    typeof transaction.price === "number" &&
    Number.isFinite(transaction.price) &&
    transaction.price >= 0 &&
    isValidDate(transaction.date) &&
    (transaction.realizedPnl === undefined || Number.isFinite(transaction.realizedPnl))
  );
}

function isNewsItem(value: unknown): value is NewsItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<NewsItem>;
  return (
    typeof item.headline === "string" &&
    typeof item.description === "string" &&
    isValidDate(item.date) &&
    typeof item.category === "string" &&
    (item.ticker === undefined || typeof item.ticker === "string")
  );
}

const startingAssets: Asset[] = [
  { id: "nimbus", ticker: "NMB", name: "Nimbus Computing", category: "Stock", price: 142.5, risk: 0.035, sector: "Technology" },
  { id: "greenbyte", ticker: "GBY", name: "GreenByte Energy", category: "Stock", price: 68.2, risk: 0.045, sector: "Energy" },
  { id: "whole", ticker: "WHOLE", name: "Broad Market ETF", category: "ETF", price: 103.15, risk: 0.015, sector: "Broad market" },
  { id: "treasury", ticker: "GOVT", name: "Government Bond Fund", category: "Bond", price: 100, risk: 0.004, sector: "Government" },
  { id: "moon", ticker: "MOON", name: "Lunar Network Token", category: "Crypto", price: 28.4, risk: 0.09, sector: "Digital assets" },
];

export function createInitialState(): GameState {
  const state: GameState = {
    version: 1,
    date: "2025-01-01",
    daysElapsed: 0,
    cash: 10_000,
    assets: startingAssets.map((asset) => ({ ...asset })),
    holdings: {},
    transactions: [],
    news: [],
    dialogue: "A $10,000 inheritance. I should decide what to do with it before it disappears into checking.",
    seed: 890,
    wealthHistory: [10_000],
  };
  return state;
}

export function holdingValue(state: GameState, assetId: string): number {
  const holding = state.holdings[assetId];
  const asset = state.assets.find((item) => item.id === assetId);
  return holding && asset ? money(holding.quantity * asset.price) : 0;
}

export function portfolioValue(state: GameState): number {
  return money(
    Object.keys(state.holdings).reduce((total, assetId) => total + holdingValue(state, assetId), 0),
  );
}

export function unrealizedProfitLoss(state: GameState, assetId?: string): number {
  const entries: [string, Holding | undefined][] = assetId
    ? [[assetId, state.holdings[assetId]]]
    : Object.entries(state.holdings);
  return money(
    entries.reduce(
      (total, [id, holding]) => total + (holding ? holdingValue(state, id) - holding.costBasis : 0),
      0,
    ),
  );
}

export function realizedProfitLoss(state: GameState): number {
  return money(
    state.transactions.reduce(
      (total, transaction) => total + (transaction.realizedPnl ?? 0),
      0,
    ),
  );
}

export function netWorth(state: GameState): number {
  return money(state.cash + portfolioValue(state));
}

export function averagePurchasePrice(state: GameState, assetId: string): number {
  const holding = state.holdings[assetId];
  return holding && holding.quantity > 0 ? money(holding.costBasis / holding.quantity) : 0;
}

function transactionId(state: GameState): string {
  return `${state.daysElapsed}-${state.transactions.length}-${state.seed}`;
}

export function buyAsset(
  state: GameState,
  assetId: string,
  requestedQuantity: number,
): GameState {
  const asset = state.assets.find((item) => item.id === assetId);
  const quantity = quantityPrecision(requestedQuantity);
  if (!asset || !Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Choose a valid asset and quantity.");
  }
  const cost = money(asset.price * quantity);
  if (cost <= 0 || cost > state.cash) {
    throw new Error("That order costs more than your available cash.");
  }

  const current = state.holdings[assetId] ?? { quantity: 0, costBasis: 0 };
  const next = {
    ...state,
    cash: money(state.cash - cost),
    holdings: {
      ...state.holdings,
      [assetId]: {
        quantity: quantityPrecision(current.quantity + quantity),
        costBasis: money(current.costBasis + cost),
      },
    },
    transactions: [
      {
        id: transactionId(state),
        type: "buy" as const,
        ticker: asset.ticker,
        quantity,
        price: asset.price,
        date: state.date,
      },
      ...state.transactions,
    ],
  };
  return next;
}

export function sellAsset(
  state: GameState,
  assetId: string,
  requestedQuantity: number,
): GameState {
  const asset = state.assets.find((item) => item.id === assetId);
  const holding = state.holdings[assetId];
  const quantity = quantityPrecision(requestedQuantity);
  if (!asset || !Number.isFinite(quantity) || quantity <= 0 || !holding || quantity > holding.quantity) {
    throw new Error("You can't sell more than you own.");
  }

  const proceeds = money(asset.price * quantity);
  const basis = money(holding.costBasis * (quantity / holding.quantity));
  const remainingQuantity = quantityPrecision(holding.quantity - quantity);
  const holdings = { ...state.holdings };
  if (remainingQuantity === 0) {
    delete holdings[assetId];
  } else {
    holdings[assetId] = {
      quantity: remainingQuantity,
      costBasis: money(holding.costBasis - basis),
    };
  }

  return {
    ...state,
    cash: money(state.cash + proceeds),
    holdings,
    transactions: [
      {
        id: transactionId(state),
        type: "sell",
        ticker: asset.ticker,
        quantity,
        price: asset.price,
        date: state.date,
        realizedPnl: money(proceeds - basis),
      },
      ...state.transactions,
    ],
  };
}

function nextRandom(seed: number): [number, number] {
  const nextSeed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return [nextSeed / 4294967296, nextSeed];
}

const marketEvents = [
  {
    headline: "Central bank holds rates steady",
    description: "Borrowing costs are unchanged. Bond funds and equities trade with little direction from rates.",
    category: "Economy",
    dialogue: "Rates are unchanged. That gives bonds little reason to move today.",
    impact: (asset: Asset) => (asset.category === "Bond" ? 0.003 : 0.001),
  },
  {
    headline: "Nimbus Computing reports stronger-than-expected earnings",
    description: "The company reports a strong quarter, lifting its shares and broad-market funds slightly.",
    category: "Company news",
    ticker: "NMB",
    dialogue: "Nimbus beat earnings expectations. Its shares are up; the broader effect is smaller.",
    impact: (asset: Asset) => (asset.ticker === "NMB" ? 0.035 : asset.category === "ETF" ? 0.006 : 0),
  },
  {
    headline: "New grants support clean energy projects",
    description: "The incentives improve the outlook for clean energy companies and modestly lift broad-market funds.",
    category: "Industry",
    ticker: "GBY",
    dialogue: "The new grants lifted GreenByte. Policy changes can matter to companies in the affected industry.",
    impact: (asset: Asset) => (asset.ticker === "GBY" ? 0.03 : asset.category === "ETF" ? 0.003 : 0),
  },
  {
    headline: "Digital assets rise as investor demand increases",
    description: "Increased demand lifts digital asset prices. Sentiment can change quickly in this market.",
    category: "Market",
    ticker: "MOON",
    dialogue: "Digital assets are up today. Demand can move prices quickly, in either direction.",
    impact: (asset: Asset) => (asset.category === "Crypto" ? 0.045 : 0),
  },
  {
    headline: "Investors move toward government bonds",
    description: "Uncertainty lifts government bonds while riskier assets decline.",
    category: "Economy",
    dialogue: "Markets are down today. Volatility comes with investing, and it cuts both ways.",
    impact: (asset: Asset) => (asset.category === "Bond" ? 0.008 : asset.category === "Crypto" ? -0.035 : -0.012),
  },
];

export function advanceDay(state: GameState): GameState {
  const date = new Date(`${state.date}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  const nextDate = date.toISOString().slice(0, 10);
  const [eventIndexRandom, seedAfterEvent] = nextRandom(state.seed);
  const event = marketEvents[Math.floor(eventIndexRandom * marketEvents.length)];
  let seed = seedAfterEvent;
  const assets = state.assets.map((asset) => {
    const [random, nextSeedValue] = nextRandom(seed);
    seed = nextSeedValue;
    const fluctuation = (random - 0.5) * asset.risk;
    const change = Math.max(-0.2, Math.min(0.2, event.impact(asset) + fluctuation));
    return { ...asset, price: Math.max(0.01, money(asset.price * (1 + change))) };
  });

  const daysElapsed = state.daysElapsed + 1;
  let cash = state.cash;
  const transactions = state.transactions.slice();
  let dialogue = event.dialogue;
  if (daysElapsed % 30 === 0) {
    cash = money(cash + 1_000);
    transactions.unshift({
      id: `${daysElapsed}-salary-${seed}`,
      type: "salary",
      ticker: "PAY",
      quantity: 1,
      price: 1_000,
      date: nextDate,
    });
    dialogue = "Payday: $1,000 deposited.";
  }

  const news: NewsItem = {
    headline: event.headline,
    description: event.description,
    date: nextDate,
    category: event.category,
    ...(event.ticker ? { ticker: event.ticker } : {}),
  };
  const next: GameState = {
    ...state,
    date: nextDate,
    daysElapsed,
    cash,
    assets,
    transactions,
    news: [news, ...state.news].slice(0, 30),
    dialogue,
    seed,
    wealthHistory: [...state.wealthHistory, money(cash + portfolioValue({ ...state, assets, cash }))].slice(-30),
  };
  return next;
}

export function loadGameState(saved: string | null): GameState {
  if (!saved) return createInitialState();
  try {
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object") return createInitialState();
    const candidate = parsed as Partial<GameState>;
    if (
      candidate.version !== 1 ||
      !isValidDate(candidate.date) ||
      !Number.isInteger(candidate.daysElapsed) ||
      (candidate.daysElapsed as number) < 0 ||
      !Number.isFinite(candidate.cash) ||
      (candidate.cash as number) < 0 ||
      !Number.isInteger(candidate.seed) ||
      typeof candidate.dialogue !== "string" ||
      !Array.isArray(candidate.assets) ||
      !Array.isArray(candidate.transactions) ||
      !Array.isArray(candidate.news) ||
      !candidate.holdings ||
      typeof candidate.holdings !== "object" ||
      !Array.isArray(candidate.wealthHistory)
    ) {
      return createInitialState();
    }
    if (
      !(candidate.transactions as unknown[]).every(isTransaction) ||
      !(candidate.news as unknown[]).every(isNewsItem) ||
      !(candidate.wealthHistory as number[]).every(Number.isFinite)
    ) {
      return createInitialState();
    }

    const initial = createInitialState();
    if (candidate.assets.length !== initial.assets.length) return initial;
    const validAssets = initial.assets.map((known) => {
      const saved = candidate.assets!.find((asset) => asset?.id === known.id);
      if (!saved || !Number.isFinite(saved.price) || saved.price <= 0) return null;
      return { ...known, price: money(saved.price) };
    });
    if (validAssets.some((asset) => asset === null)) return initial;
    const restoredAssets = validAssets as Asset[];

    const holdings: Record<string, Holding> = {};
    for (const [assetId, holding] of Object.entries(candidate.holdings)) {
      if (
        !restoredAssets.some((asset) => asset.id === assetId) ||
        !Number.isFinite(holding?.quantity) ||
        !Number.isFinite(holding?.costBasis) ||
        holding.quantity <= 0 ||
        holding.costBasis < 0
      ) {
        return initial;
      }
      holdings[assetId] = {
        quantity: quantityPrecision(holding.quantity),
        costBasis: money(holding.costBasis),
      };
    }
    return {
      ...initial,
      ...candidate,
      cash: money(candidate.cash as number),
      assets: restoredAssets,
      holdings,
      transactions: candidate.transactions.slice(0, 500),
      news: candidate.news.slice(0, 30),
      wealthHistory: candidate.wealthHistory.slice(-30),
    } as GameState;
  } catch {
    return createInitialState();
  }
}
