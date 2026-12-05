"use client";

import Image from "next/image";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  Calculator,
  Clock3,
  Folder,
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
import mascot from "./icon.png";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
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
  elgoog: { name: "Elgoog", subtitle: "Search", icon: Search, color: "#86a8ff" },
  stonkz: { name: "Stonkz", subtitle: "Investments", icon: TrendingUp, color: "#7ee1ad" },
  monay: { name: "Monay", subtitle: "Accounts", icon: Wallet, color: "#ffd27a" },
  news: { name: "The Daily Byte", subtitle: "Market news", icon: Newspaper, color: "#ff9d8b" },
  calc: { name: "Calc.exe", subtitle: "Calculator", icon: Calculator, color: "#c5a5ff" },
};

const dollars = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

type GameScreen = "title" | "intro" | "desktop";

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
        <div><p className="eyebrow">MARKET OVERVIEW</p><h1>Stonkz</h1></div>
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
              <CartesianGrid stroke="#283342" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="day" hide />
              <YAxis hide domain={["dataMin - 50", "dataMax + 50"]} />
              <Tooltip formatter={(value) => dollars(Number(value))} contentStyle={{ background: "#151d29", border: "1px solid #303d4e", borderRadius: 9 }} />
              <Area type="monotone" dataKey="worth" stroke="#70ddb0" fill="#70ddb01f" strokeWidth={2} />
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
      <div className="monay-hero"><span>AVAILABLE BALANCE</span><strong>{dollars(game.cash)}</strong><small>Checking account</small></div>
      <div className="account-grid">
        <div className="metric-card"><span>Investments</span><strong>{dollars(portfolioValue(game))}</strong></div>
        <div className="metric-card"><span>Total net worth</span><strong>{dollars(netWorth(game))}</strong></div>
        <div className="metric-card"><span>Realized P&amp;L</span><strong className={realizedProfitLoss(game) >= 0 ? "positive" : "negative"}>{realizedProfitLoss(game) > 0 ? "+" : ""}{dollars(realizedProfitLoss(game))}</strong></div>
      </div>
      <div className="section-title"><span>Recent activity</span><span className="muted">{game.transactions.length} transactions</span></div>
      {game.transactions.length ? <div className="transactions">{game.transactions.slice(0, 12).map((transaction) => <div className="transaction-row" key={transaction.id}><span className={`transaction-icon ${transaction.type}`}>{transaction.type === "sell" ? <ArrowDownRight size={16} /> : <ArrowUpRight size={16} />}</span><div><strong>{transaction.type === "salary" ? "Monthly salary" : `${transaction.type === "buy" ? "Bought" : "Sold"} ${transaction.ticker}`}</strong><small>{transaction.date} · {transaction.quantity} {transaction.type === "salary" ? "payment" : "units"}</small></div><b className={transaction.type === "buy" ? "negative" : "positive"}>{transaction.type === "buy" ? "−" : "+"}{dollars(transaction.price * transaction.quantity)}</b></div>)}</div> : <div className="empty-state"><Wallet size={25} /><strong>No activity yet.</strong><span>Transactions will appear here.</span></div>}
      <div className="fine-print"><Shield size={14} /> Simulated account. No real money is involved.</div>
    </div>
  );
}

function NewsApp({ game }: { game: GameState }) {
  return (
    <div className="news-app">
      <header className="news-masthead"><div><p className="eyebrow">THE DAILY BYTE</p><h1>Markets, in context.</h1></div><span>{game.date}</span></header>
      <p className="news-intro">Market events and price movements come from the same simulation.</p>
      {game.news.length ? game.news.map((item, index) => <article className={`news-item ${index === 0 ? "lead-story" : ""}`} key={`${item.date}-${item.headline}`}><div className="news-meta"><span>{item.category}</span><time>{item.date}</time></div><h2>{item.headline}</h2><p>{item.description}</p>{item.ticker && <span className="ticker-tag">{item.ticker}</span>}</article>) : <div className="empty-state"><Newspaper size={26} /><strong>No stories yet.</strong><span>Advance a day to see the first market update.</span></div>}
    </div>
  );
}

function ElgoogApp() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  return <div className="elgoog-app"><Globe2 size={36} /><h1>Elgoog</h1><p>Search the web, backwards.</p><form onSubmit={(event) => { event.preventDefault(); setSearched(query); }}><input aria-label="Search Elgoog" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a topic" /><button aria-label="Search"><Search size={18} /></button></form>{searched && <div className="search-result"><strong>Search results for “{searched}”</strong><p>Elgoog is a local demo. Web results are not available.</p></div>}<div className="elgoog-footnote">Local search demo</div></div>;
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

function MonologueDialog({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className="monologue-dialog" aria-labelledby="monologue-message" onClose={onDismiss}>
      <blockquote id="monologue-message">{message}</blockquote>
      <button type="button" autoFocus onClick={() => dialogRef.current?.close()}>Close</button>
    </dialog>
  );
}

export default function Desktop() {
  const [game, setGame] = useState<GameState>(() => createInitialState());
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<GameScreen>("title");
  const [bootPassword, setBootPassword] = useState("");
  const [bootError, setBootError] = useState("");
  const [hasSave, setHasSave] = useState(false);
  const [introSeen, setIntroSeen] = useState(false);
  const [windows, setWindows] = useState<Partial<Record<AppId, WindowInfo>>>({});
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [internalMonologue, setInternalMonologue] = useState<string | null>(null);
  const [clock, setClock] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("stonkz-save-v1");
    setGame(loadGameState(saved));
    setHasSave(saved !== null);
    setIntroSeen(window.localStorage.getItem("stonkz-intro-seen-v1") === "true");
    setLoaded(true);
    const updateClock = () => setClock(new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date()));
    updateClock();
    const interval = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (loaded && screen === "desktop") {
      window.localStorage.setItem("stonkz-save-v1", JSON.stringify(game));
    }
  }, [game, loaded, screen]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const openApp = (app: AppId) => {
    setWindows((current) => ({
      ...current,
      [app]: current[app] ? { ...current[app]!, minimized: false } : { x: 100 + Object.keys(current).length * 34, y: 52 + Object.keys(current).length * 28, minimized: false, maximized: true },
    }));
    setActiveApp(app);
    setStartOpen(false);
  };
  const updateWindow = (app: AppId, update: Partial<WindowInfo>) =>
    setWindows((current) => ({ ...current, [app]: { ...current[app]!, ...update } }));
  const flash = (message: string) => setNotice(message);
  const showMonologue = (message: string) => setInternalMonologue(message);
  const showCodingFolderMessage = () => showMonologue("I DO NOT WORK OVERTIME!!!");

  const buy = (id: string, quantity: number) => {
    try {
      const before = game;
      const next = buyAsset(before, id, quantity);
      const asset = next.assets.find((item) => item.id === id)!;
      const firstCategoryBuy = !before.transactions.some((item) => item.type === "buy" && before.assets.find((known) => known.ticker === item.ticker)?.category === asset.category);
      const dialogue = firstCategoryBuy && asset.category === "ETF"
        ? "An ETF spreads this investment across multiple companies. That reduces single-company risk, though the market can still fall."
        : firstCategoryBuy && asset.category === "Bond"
          ? "This bond fund holds government debt. Bonds tend to move differently from stocks, but they are not risk-free."
          : Object.keys(next.holdings).length > 1 && portfolioValue(next) > next.cash
            ? "Most of my money is invested now. A concentrated portfolio can make a bad market day matter more."
            : "Order placed.";
      setGame({ ...next, dialogue });
      flash(`Bought ${quantity} ${asset.ticker}`);
    } catch (error) {
      flash(error instanceof Error ? error.message : "That order didn't work.");
    }
  };
  const sell = (id: string, quantity: number) => {
    try {
      setGame(sellAsset(game, id, quantity));
      flash("Sale complete.");
    } catch (error) {
      flash(error instanceof Error ? error.message : "That sale didn't work.");
    }
  };
  const advance = () => {
    setGame(advanceDay);
    flash("One day advanced.");
  };

  const startGame = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (bootPassword !== "START") {
      setBootError("Password not recognized. Try again.");
      return;
    }
    setBootError("");
    setScreen(hasSave || introSeen ? "desktop" : "intro");
  };

  const continueFromIntro = () => {
    window.localStorage.setItem("stonkz-intro-seen-v1", "true");
    setIntroSeen(true);
    setScreen("desktop");
  };

  const renderApp = (app: AppId) => {
    if (app === "stonkz") return <StonkzApp game={game} onBuy={buy} onSell={sell} />;
    if (app === "monay") return <MonayApp game={game} />;
    if (app === "news") return <NewsApp game={game} />;
    if (app === "elgoog") return <ElgoogApp />;
    return <CalculatorApp />;
  };

  if (!loaded || screen === "title") {
    return (
      <main className="boot-screen">
        <header className="boot-topbar">
          <div className="boot-brand"><Image src={mascot} alt="" width={36} height={36} /><div><strong>OSn’t</strong><span>PERSONAL COMPUTER</span></div></div>
          <div className="boot-status"><span className="boot-status-light" />SYSTEM READY</div>
        </header>
        <section className="boot-center" aria-labelledby="boot-title">
          <div className="boot-panel">
            <div className="boot-welcome">
              <div className="boot-mascot"><Image src={mascot} alt="OSn’t mascot" width={92} height={92} priority /></div>
              <p className="boot-edition">OSN’T OPERATING SYSTEM <span>BUILD 1.0</span></p>
              <h1 id="boot-title">Your computer<br />is ready.</h1>
              <p className="boot-description">Sign in to boot up your personal desktop.</p>
              <div className="boot-device"><span>DEVICE</span><strong>STONKZ.EXE</strong><span>USER</span><strong>JUNIOR PROGRAMMER</strong></div>
            </div>
            <div className="boot-login">
              <p className="boot-login-label">WELCOME</p>
              <h2>Unlock your computer</h2>
              <p className="boot-login-description">{hasSave ? "Enter your password to continue your session." : "Enter your password to start a new session."}</p>
              <form className="boot-form" onSubmit={startGame}>
                <label htmlFor="boot-password">PASSWORD</label>
                <div className="boot-input-row">
                  <input
                    id="boot-password"
                    type="password"
                    autoComplete="off"
                    value={bootPassword}
                    onChange={(event) => {
                      setBootPassword(event.currentTarget.value);
                      if (bootError) setBootError("");
                    }}
                    aria-invalid={Boolean(bootError)}
                    aria-describedby={bootError ? "boot-error" : "boot-hint"}
                    placeholder="Enter Password..."
                  />
                  <button type="submit" aria-label="Unlock computer" disabled={!loaded}><ArrowRight size={19} /></button>
                </div>
                {bootError
                  ? <p className="boot-error" id="boot-error" role="alert">{bootError}</p>
                  : <p className="boot-hint" id="boot-hint">Hint: The password is "START".</p>}
              </form>
              <div className="boot-security"><span className="boot-status-light" />LOCAL SESSION · SECURE</div>
            </div>
          </div>
        </section>
        <footer className="boot-footer"><span>OSN’T PERSONAL COMPUTER · 01</span><span>ALL FIGURES ARE SIMULATED</span></footer>
      </main>
    );
  }

  if (screen === "intro") {
    return (
      <main className="intro-screen">
        <div className="intro-topline"><Image className="title-mark" src={mascot} alt="" width={32} height={32} /><span>OSn’t · SESSION 01</span></div>
        <section className="intro-content">
          <p className="intro-label">A thought, before the day begins</p>
          <blockquote className="inner-monologue">
            I’m a junior programmer. I make $1,000 a month, like big numbers, and know enough about investing to be careful with them. I also prefer my evenings without a work laptop. Then a relative I barely knew left me $10,000. No instructions, no explanation—just a new decision.
          </blockquote>
          <button className="title-action" type="button" onClick={continueFromIntro}>Continue <ArrowRight size={17} /></button>
        </section>
        <footer className="title-footer"><span>STONKZ.EXE</span><span>All figures are simulated.</span></footer>
      </main>
    );
  }

  return (
    <main className="desktop">
      <div className="desktop-wallpaper" />
      <header className="desktop-topbar">
        <div className="os-brand"><Image className="os-mark" src={mascot} alt="" width={28} height={28} /><strong>OSn’t</strong><span className="brand-divider" /><span>Desktop</span></div>
        <div className="top-status"><span><span className="boot-status-light" aria-hidden="true" /> SIMULATION ONLINE</span><span>{game.date}</span><span>{clock || "9:41 AM"}</span></div>
      </header>
      <div className="desktop-icons">
        {(Object.keys(appDetails) as AppId[]).map((app) => {
          const Icon = appDetails[app].icon;
          return <button className="desktop-icon" key={app} onDoubleClick={() => openApp(app)} onClick={() => setActiveApp(app)}>
            <span className="desktop-icon-art" style={{ backgroundColor: `${appDetails[app].color}1c`, color: appDetails[app].color }}><Icon size={25} strokeWidth={1.8} /></span>
            <span>{appDetails[app].name}</span>
          </button>;
        })}
        <button
          className="desktop-icon"
          type="button"
          aria-label="Coding Stuff folder"
          onDoubleClick={showCodingFolderMessage}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              showCodingFolderMessage();
            }
          }}
        >
          <span className="desktop-icon-art coding-folder-art"><Folder size={25} strokeWidth={1.8} /></span>
          <span>Coding Stuff</span>
        </button>
      </div>
      {Object.entries(windows).map(([appKey, info]) => {
        const app = appKey as AppId;
        if (!info || info.minimized) return null;
        return <WindowFrame key={app} app={app} info={info} active={activeApp === app} onFocus={() => setActiveApp(app)} onClose={() => { setWindows((current) => { const next = { ...current }; delete next[app]; return next; }); setActiveApp(null); }} onMinimize={() => { updateWindow(app, { minimized: true }); setActiveApp(null); }} onMaximize={() => updateWindow(app, { maximized: !info.maximized })} onMove={(x, y) => updateWindow(app, { x, y })}>{renderApp(app)}</WindowFrame>;
      })}
      {startOpen && <div className="start-menu">      <div className="start-user"><span className="user-avatar">J</span><div><strong>Junior Programmer</strong><small>Local account</small></div></div><div className="start-app-list"><p>APPS</p>{(Object.keys(appDetails) as AppId[]).map((app) => { const Icon = appDetails[app].icon; return <button key={app} onClick={() => openApp(app)}><Icon size={18} style={{ color: appDetails[app].color }} /><span>{appDetails[app].name}</span></button>; })}</div><div className="start-footer"><span>OSn’t 1.0</span><span>Simulation only</span></div></div>}
      <nav className="taskbar">
        <button className={`start-button ${startOpen ? "selected" : ""}`} onClick={() => setStartOpen(!startOpen)} aria-label="Open start menu"><Image className="os-mark" src={mascot} alt="" width={28} height={28} /></button>
        <div className="taskbar-apps">{(Object.keys(windows) as AppId[]).map((app) => { const Icon = appDetails[app].icon; return <button key={app} className={`taskbar-app ${activeApp === app ? "active" : ""}`} onClick={() => windows[app]?.minimized ? openApp(app) : activeApp === app ? updateWindow(app, { minimized: true }) : setActiveApp(app)}><Icon size={17} /><span>{appDetails[app].name}</span></button>; })}</div>
        <button className="advance-button" onClick={advance} aria-label="Advance simulation by one day"><Clock3 size={15} /><span>Next day</span></button>
        <div className="taskbar-clock"><strong>{clock || "9:41 AM"}</strong><span>{game.date}</span></div>
      </nav>
      {internalMonologue && <MonologueDialog message={internalMonologue} onDismiss={() => setInternalMonologue(null)} />}
      {notice && <div className="toast"><span className="toast-dot" />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={14} /></button></div>}
    </main>
  );
}