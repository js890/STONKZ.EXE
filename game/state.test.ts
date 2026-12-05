import assert from "node:assert/strict";
import test from "node:test";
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
} from "./state.ts";

test("buying validates funds and updates cash and average purchase price", () => {
  const start = createInitialState();
  const afterBuy = buyAsset(start, "nimbus", 2);

  assert.equal(afterBuy.cash, 9_715);
  assert.equal(afterBuy.holdings.nimbus.quantity, 2);
  assert.equal(averagePurchasePrice(afterBuy, "nimbus"), 142.5);
  assert.throws(() => buyAsset(start, "nimbus", 100), /available cash/);
  assert.throws(() => buyAsset(start, "nimbus", -1), /valid asset/);
});

test("selling updates cash, portfolio value, and realized profit/loss", () => {
  const bought = buyAsset(createInitialState(), "whole", 4);
  const state = {
    ...bought,
    assets: bought.assets.map((asset) =>
      asset.id === "whole" ? { ...asset, price: 110 } : asset,
    ),
  };
  const sold = sellAsset(state, "whole", 1.5);

  assert.equal(sold.cash, 9_752.4);
  assert.equal(sold.holdings.whole.quantity, 2.5);
  assert.equal(sold.transactions[0].realizedPnl, 10.27);
  assert.equal(realizedProfitLoss(sold), 10.27);
  assert.equal(unrealizedProfitLoss(sold, "whole"), 17.13);
  assert.equal(portfolioValue(sold), 275);
  assert.equal(netWorth(sold), 10_027.4);
  assert.throws(() => sellAsset(sold, "whole", 3), /more than you own/);
  assert.equal(unrealizedProfitLoss(sold, "unknown"), 0);
});

test("advancing simulation time creates deterministic news and pays monthly salary", () => {
  let first = createInitialState();
  let second = createInitialState();
  for (let day = 0; day < 30; day += 1) {
    first = advanceDay(first);
    second = advanceDay(second);
  }

  assert.equal(first.date, "2025-01-31");
  assert.equal(first.cash, 11_000);
  assert.equal(first.transactions[0].type, "salary");
  assert.equal(first.news[0].date, first.date);
  assert.deepEqual(first.assets, second.assets);
  assert.deepEqual(first.news, second.news);
});

test("loading corrupted or structurally invalid saved state returns a clean game", () => {
  assert.equal(loadGameState("{").cash, 10_000);
  const invalid = JSON.stringify({ ...createInitialState(), cash: -1 });
  assert.equal(loadGameState(invalid).cash, 10_000);
  assert.equal(loadGameState(JSON.stringify(createInitialState())).date, "2025-01-01");
  assert.equal(loadGameState(JSON.stringify({ ...createInitialState(), date: "not-a-date" })).date, "2025-01-01");
  assert.equal(loadGameState(JSON.stringify({ ...createInitialState(), seed: undefined })).seed, 890);
  assert.equal(loadGameState(JSON.stringify({ ...createInitialState(), transactions: [null] })).transactions.length, 0);
  assert.equal(loadGameState(JSON.stringify({ ...createInitialState(), news: [null] })).news.length, 0);
});
