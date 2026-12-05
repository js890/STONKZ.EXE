"use client";

import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  Clock3,
  Globe2,
  Landmark,
  Minus,
  Newspaper,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
  Maximize2,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  advanceDay,
  averagePurchasePrice,
  buyAsset,
  createInitialState,
  loadGameState,
  netWorth,
  portfolioValue,
  realizedProfitLoss,
  sellAsset,
  unrealizedProfitLoss,
  type GameState,
} from "../game/state";

type AppId = "stonkz" | "monay" | "news" | "elgoog" | "calc";
type WindowInfo = { x: number; y: number; minimized: boolean; maximized: boolean };

const appDetails: Record<AppId, { name: string; subtitle: string; icon: typeof TrendingUp; color: string }> = {
  elgoog: { name: "Elgoog", subtitle: "Search the web, backwards", icon: Search, color: "#86a8ff" },
  stonkz: { name: "Stonkz", subtitle: "Stocks & other guesses", icon: TrendingUp, color: "#7ee1ad" },
  monay: { name: "Monay", subtitle: "Your money, allegedly", icon: Wallet, color: "#ffd27a" },
  news: { name: "The Daily Byte", subtitle: "News without the paper cuts", icon: Newspaper, color: "#ff9d8b" },
  calc: { name: "Calc.exe", subtitle: "Calculator", icon: Calculator, color: "#c5a5ff" },
};

const dollars = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

function WindowFrame({
  app,
  info,
  active,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onMove,
  children,
}: {
  app: AppId;
  info: WindowInfo;
  active: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onMove: (x: number, y: number) => void;
  children: ReactNode;
}) {
  const drag = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    onFocus();
    if (info.maximized) return;
    drag.current = { x: event.clientX, y: event.clientY, originX: info.x, originY: info.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || info.maximized) return;
    onMove(
      Math.max(8, Math.min(window.innerWidth - 360, drag.current.originX + event.clientX - drag.current.x)),
      Math.max(8, Math.min(window.innerHeight - 220, drag.current.originY + event.clientY - drag.current.y)),
    );
  };

  return (
    <section
      className={`window ${active ? "window-active" : ""} ${info.maximized ? "window-maximized" : ""}`}
      style={info.maximized ? undefined : { left: info.x, top: info.y }}
      onPointerDown={onFocus}
      aria-label={`${appDetails[app].name} window`}
    >
      <div
        className="window-titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <div className="window-appname">
          <span className="app-dot" style={{ backgroundColor: appDetails[app].color }} />
          <span>{appDetails[app].name}</span>
        </div>
        <div className="window-controls">
          <button type="button" aria-label="Minimize window" onClick={onMinimize}><Minus size={15} /></button>
          <button type="button" aria-label="Maximize window" onClick={onMaximize}><Maximize2 size={13} /></button>
          <button type="button" aria-label="Close window" className="close-control" onClick={onClose}><X size={15} /></button>
        </div>
      </div>
      <div className="window-content">{children}</div>
    </section>
  );
}

function StonkzApp({
  game,
  onBuy,
  onSell,
}: {
  game: GameState;
  onBuy: (id: string, quantity: number) => void;
  onSell: (id: string, quantity: number) => void;
}) {
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const chartData = game.wealthHistory.map((worth, index) => ({ day: index + 1, worth }));
  const owned = Object.entries(game.holdings);

  return (
    <div className="stonkz-app">
      <header className="app-heading">
        <div><p className="eyebrow">MARKET IS OPEN(ISH)</p><h1>Stonkz</h1></div>
        <div className="market-value"><span>Total net worth</span><strong>{dollars(netWorth(game))}</strong></div>
      </header>
      <div className="metric-row">
        <div className="metric-card"><span>Available cash</span><strong>{dollars(game.cash)}</strong></div>
        <div className="metric-card"><span>Invested</span><strong>{dollars(portfolioValue(game))}</strong></div>
        <div className="metric-card"><span>Open P&amp;L</span><strong className={unrealizedProfitLoss(game) >= 0 ? "positive" : "negative"}>{unrealizedProfitLoss(game) > 0 ? "+" : ""}{dollars(unrealizedProfitLoss(game))}</strong></div>
        <div className="metric-card"><span>Positions</span><strong>{owned.length}</strong></div>
      </div>
      <div className="chart-card">
        <div className="section-title"><span>Net worth</span><span className="muted">Simulated history</span></div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs><linearGradient id="worthFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#70ddb0" stopOpacity={0.28} /><stop offset="95%" stopColor="#70ddb0" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#283342" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="day" hide />
              <YAxis hide domain={["dataMin - 50", "dataMax + 50"]} />
              <Tooltip formatter={(value) => dollars(Number(value))} contentStyle={{ background: "#151d29", border: "1px solid #303d4e", borderRadius: 9 }} />
              <Area type="monotone" dataKey="worth" stroke="#70ddb0" fill="url(#worthFill)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="section-title assets-title"><span>Market</span><span className="muted">Prices update when you advance a day</span></div>
      <div className="asset-list">
        {game.assets.map((asset) => {
          const holding = game.holdings[asset.id];
          const quantity = quantities[asset.id] ?? "1";
          return (
            <div className="asset-row" key={asset.id}>
              <div className="asset-name"><span className={`asset-icon ${asset.category.toLowerCase()}`}>{asset.ticker.slice(0, 1)}</span><div><strong>{asset.name}</strong><small>{asset.ticker} · {asset.category}</small></div></div>
              <div className="asset-price"><strong>{dollars(asset.price)}</strong>{holding && <small>{holding.quantity} units · avg {dollars(averagePurchasePrice(game, asset.id))}</small>}</div>
              <input aria-label={`Quantity for ${asset.ticker}`} type="number" min="0.001" step="0.001" value={quantity} onChange={(event) => setQuantities({ ...quantities, [asset.id]: event.target.value })} />
              <button className="buy-button" onClick={() => onBuy(asset.id, Number(quantity))}>Buy</button>
              {holding && <button className="sell-button" onClick={() => onSell(asset.id, Number(quantity))}>Sell</button>}
            </div>
          );
        })}
      </div>
      {game.dialogue && <div className="dialogue"><Sparkles size={16} /><span>{game.dialogue}</span></div>}
    </div>
  );
}

function MonayApp({ game }: { game: GameState }) {
  return (
    <div className="monay-app">
      <div className="monay-hero"><span>AVAILABLE BALANCE</span><strong>{dollars(game.cash)}</strong><small>Checking account · the boring good kind</small></div>
      <div className="account-grid">
        <div className="metric-card"><span>Investments</span><strong>{dollars(portfolioValue(game))}</strong></div>
        <div className="metric-card"><span>Total net worth</span><strong>{dollars(netWorth(game))}</strong></div>
        <div className="metric-card"><span>Realized P&amp;L</span><strong className={realizedProfitLoss(game) >= 0 ? "positive" : "negative"}>{realizedProfitLoss(game) > 0 ? "+" : ""}{dollars(realizedProfitLoss(game))}</strong></div>
      </div>
      <div className="section-title"><span>Recent activity</span><span className="muted">{game.transactions.length} transactions</span></div>
      {game.transactions.length ? <div className="transactions">{game.transactions.slice(0, 12).map((transaction) => <div className="transaction-row" key={transaction.id}><span className={`transaction-icon ${transaction.type}`}>{transaction.type === "sell" ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}</span><div><strong>{transaction.type === "salary" ? "Monthly salary" : `${transaction.type === "buy" ? "Bought" : "Sold"} ${transaction.ticker}`}</strong><small>{transaction.date} · {transaction.quantity} {transaction.type === "salary" ? "payment" : "units"}</small></div><b className={transaction.type === "buy" ? "negative" : "positive"}>{transaction.type === "buy" ? "−" : "+"}{dollars(transaction.price * transaction.quantity)}</b></div>)}</div> : <div className="empty-state"><Wallet size={25} /><strong>Nothing to report.</strong><span>Not a single questionable purchase yet.</span></div>}
      <div className="fine-print"><Shield size={14} /> All money in this account is imaginary. Deposit accordingly.</div>
    </div>
  );
}

function NewsApp({ game }: { game: GameState }) {
  return (
    <div className="news-app">
      <header className="news-masthead"><div><p className="eyebrow">THE DAILY BYTE</p><h1>Markets, in context.</h1></div><span>{game.date}</span></header>
      <p className="news-intro">The headlines are connected to the same events moving your simulated market. No doomscrolling required.</p>
      {game.news.length ? game.news.map((item, index) => <article className={`news-item ${index === 0 ? "lead-story" : ""}`} key={`${item.date}-${item.headline}`}><div className="news-meta"><span>{item.category}</span><time>{item.date}</time></div><h2>{item.headline}</h2><p>{item.description}</p>{item.ticker && <span className="ticker-tag">{item.ticker}</span>}</article>) : <div className="empty-state"><Newspaper size={26} /><strong>It’s a quiet news day.</strong><span>Advance the simulation to see what the market is actually reacting to.</span></div>}
    </div>
  );
}

function ElgoogApp() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  return <div className="elgoog-app"><Globe2 size={36} /><h1>Elgoog</h1><p>Search the web, backwards.</p><form onSubmit={(event) => { event.preventDefault(); setSearched(query); }}><input aria-label="Search Elgoog" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are we pretending to research?" /><button aria-label="Search"><Search size={18} /></button></form>{searched && <div className="search-result"><strong>One result for “{searched}”</strong><p>Maybe spend less time searching and more time checking your totally fake portfolio.</p></div>}<div className="elgoog-footnote">Powered by curiosity and a suspicious amount of free time.</div></div>;
}

function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);
  const press = (key: string) => {
    if (key === "AC") { setDisplay("0"); setStored(null); setOperator(null); return; }
    if (["+", "−", "×", "÷"].includes(key)) { setStored(Number(display)); setOperator(key); setFresh(true); return; }
    if (key === "=" && stored !== null && operator) {
      const current = Number(display);
      const result = operator === "+" ? stored + current : operator === "−" ? stored - current : operator === "×" ? stored * current : current === 0 ? 0 : stored / current;
      setDisplay(String(Number(result.toFixed(8)))); setStored(null); setOperator(null); setFresh(true); return;
    }
    setDisplay(fresh || display === "0" ? key : `${display}${key}`);
    setFresh(false);
  };
  return <div className="calculator-app"><div className="calculator-display">{display}</div><div className="calculator-grid">{["AC", "÷", "×", "−", "7", "8", "9", "+", "4", "5", "6", "=", "1", "2", "3", "0", ".", ""].map((key, index) => key ? <button className={["+", "−", "×", "÷", "="].includes(key) ? "calc-accent" : ""} key={key} onClick={() => press(key)}>{key}</button> : <span key={`blank-${index}`} />)}</div></div>;
}

export default function Desktop() {
  const [game, setGame] = useState<GameState>(() => createInitialState());
  const [loaded, setLoaded] = useState(false);
  const [windows, setWindows] = useState<Partial<Record<AppId, WindowInfo>>>({});
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [clock, setClock] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setGame(loadGameState(window.localStorage.getItem("stonkz-save-v1")));
    setLoaded(true);
    const updateClock = () => setClock(new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date()));
    updateClock();
    const interval = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem("stonkz-save-v1", JSON.stringify(game));
  }, [game, loaded]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const openApp = (app: AppId) => {
    setWindows((current) => ({
      ...current,
      [app]: current[app] ? { ...current[app]!, minimized: false } : { x: 100 + Object.keys(current).length * 34, y: 52 + Object.keys(current).length * 28, minimized: false, maximized: false },
    }));
    setActiveApp(app);
    setStartOpen(false);
  };
  const updateWindow = (app: AppId, update: Partial<WindowInfo>) =>
    setWindows((current) => ({ ...current, [app]: { ...current[app]!, ...update } }));
  const flash = (message: string) => setNotice(message);

  const buy = (id: string, quantity: number) => {
    try {
      const before = game;
      const next = buyAsset(before, id, quantity);
      const asset = next.assets.find((item) => item.id === id)!;
      const firstCategoryBuy = !before.transactions.some((item) => item.type === "buy" && before.assets.find((known) => known.ticker === item.ticker)?.category === asset.category);
      const dialogue = firstCategoryBuy && asset.category === "ETF"
        ? "First ETF! One purchase spreads your money across lots of companies. Diversification: fewer eggs in one extremely stressed basket."
        : firstCategoryBuy && asset.category === "Bond"
          ? "A bond is basically a loan with scheduled interest and a maturity date. Less roller coaster, more extremely slow elevator."
          : Object.keys(next.holdings).length > 1 && portfolioValue(next) > next.cash
            ? "Most of your money is invested now. Concentration risk: one bad surprise can hit harder than your alarm clock."
            : "Order placed. My money is now doing the thing I used to do with my afternoons.";
      setGame({ ...next, dialogue });
      flash(`Bought ${quantity} ${asset.ticker}`);
    } catch (error) {
      flash(error instanceof Error ? error.message : "That order didn't work.");
    }
  };
  const sell = (id: string, quantity: number) => {
    try {
      setGame(sellAsset(game, id, quantity));
      flash("Sale complete. The money is back in checking.");
    } catch (error) {
      flash(error instanceof Error ? error.message : "That sale didn't work.");
    }
  };
  const advance = () => {
    setGame(advanceDay);
    flash("One day advanced. The market had thoughts.");
  };

  const renderApp = (app: AppId) => {
    if (app === "stonkz") return <StonkzApp game={game} onBuy={buy} onSell={sell} />;
    if (app === "monay") return <MonayApp game={game} />;
    if (app === "news") return <NewsApp game={game} />;
    if (app === "elgoog") return <ElgoogApp />;
    return <CalculatorApp />;
  };

  return (
    <main className="desktop">
      <div className="desktop-wallpaper" />
      <header className="desktop-topbar">
        <div className="os-brand"><span className="os-mark">o</span><strong>OSn’t</strong><span className="brand-divider" /><span>Desktop</span></div>
        <div className="top-status"><span><Activity size={14} /> SIMULATION ONLINE</span><span>{game.date}</span><span>{clock || "9:41 AM"}</span></div>
      </header>
      <div className="desktop-icons">
        {(Object.keys(appDetails) as AppId[]).map((app) => {
          const Icon = appDetails[app].icon;
          return <button className="desktop-icon" key={app} onDoubleClick={() => openApp(app)} onClick={() => setActiveApp(app)}>
            <span className="desktop-icon-art" style={{ backgroundColor: `${appDetails[app].color}1c`, color: appDetails[app].color }}><Icon size={25} strokeWidth={1.8} /></span>
            <span>{appDetails[app].name}</span>
          </button>;
        })}
        <div className="desktop-note"><span className="note-fold" /><strong>readme.txt</strong><p>Inheritance received.<br />Financial literacy pending.<br />Free time: under review.</p></div>
      </div>
      <div className="desktop-welcome"><span className="welcome-tag"><Sparkles size={13} /> YOUR COMPUTER, YOUR RULES</span><h1>Welcome back,<br /><em>future you.</em></h1><p>One junior programmer. $10,000. A suspiciously supportive fictional economy.</p><button onClick={advance}>Advance one day <ChevronDown size={16} /></button><div className="welcome-date"><Clock3 size={14} /> {game.date} · simulation time</div></div>
      {Object.entries(windows).map(([appKey, info]) => {
        const app = appKey as AppId;
        if (!info || info.minimized) return null;
        return <WindowFrame key={app} app={app} info={info} active={activeApp === app} onFocus={() => setActiveApp(app)} onClose={() => { setWindows((current) => { const next = { ...current }; delete next[app]; return next; }); setActiveApp(null); }} onMinimize={() => { updateWindow(app, { minimized: true }); setActiveApp(null); }} onMaximize={() => updateWindow(app, { maximized: !info.maximized })} onMove={(x, y) => updateWindow(app, { x, y })}>{renderApp(app)}</WindowFrame>;
      })}
      {startOpen && <div className="start-menu"><div className="start-user"><span className="user-avatar">J</span><div><strong>Junior Programmer</strong><small>Local account · no password, probably</small></div></div><div className="start-app-list"><p>YOUR APPS</p>{(Object.keys(appDetails) as AppId[]).map((app) => { const Icon = appDetails[app].icon; return <button key={app} onClick={() => openApp(app)}><Icon size={18} style={{ color: appDetails[app].color }} /><span>{appDetails[app].name}</span></button>; })}</div><div className="start-footer"><span>OSn’t 1.0</span><span>Not affiliated with anything real.</span></div></div>}
      <nav className="taskbar">
        <button className={`start-button ${startOpen ? "selected" : ""}`} onClick={() => setStartOpen(!startOpen)} aria-label="Open start menu"><span className="os-mark">o</span></button>
        <div className="taskbar-apps">{(Object.keys(windows) as AppId[]).map((app) => { const Icon = appDetails[app].icon; return <button key={app} className={`taskbar-app ${activeApp === app ? "active" : ""}`} onClick={() => windows[app]?.minimized ? openApp(app) : activeApp === app ? updateWindow(app, { minimized: true }) : setActiveApp(app)}><Icon size={17} /><span>{appDetails[app].name}</span></button>; })}</div>
        <button className="advance-button" onClick={advance}><Clock3 size={15} /><span>Next day</span></button>
        <div className="taskbar-clock"><strong>{clock || "9:41 AM"}</strong><span>{game.date}</span></div>
      </nav>
      {notice && <div className="toast"><span className="toast-dot" />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></div>}
    </main>
  );
}
