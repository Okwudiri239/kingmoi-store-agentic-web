import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { App } from "../script.js";

test("catalogue, cart, negotiation and order flow", () => {
  const app = new App();
  assert.equal(app.getState().catalogue.length, 4);
  assert.equal(app.addItem("cake-velvet", 1).ok, true);
  assert.equal(app.addItem("cake-box", 2).ok, true);
  const deal = app.negotiate();
  assert.equal(deal.eligible, true);
  assert.equal(deal.percent, 8); // ₦81,000 cart
  assert.equal(app.applyDiscount().ok, true);
  const check = app.checkOrder({customerName:"Ada",deliveryId:"pickup",expectedVersion:app.version});
  assert.equal(check.ok, true);
  assert.match(check.total, /₦74,520/);
  const placed = app.placeOrder({customerName:"Ada",deliveryId:"pickup",expectedVersion:app.version});
  assert.equal(placed.ok, true);
  assert.equal(app.ownerInbox().orderCount, 1);
  assert.equal(app.cartLines().length, 0);
});
test("refusals change nothing", () => {
  const app = new App();
  assert.equal(app.addItem("perf-oud", 1).ok, false); // wrong store
  assert.equal(app.placeOrder({customerName:"Ada",deliveryId:"pickup",expectedVersion:0}).ok, false);
  assert.equal(app.negotiate().eligible, false);
  assert.equal(app.applyDiscount().ok, false);
});
test("store switching and trust boundary", () => {
  const app = new App();
  app.switchStore("perfume");
  assert.equal(app.addItem("perf-oud", 1).ok, true);
  const pub = app.publicState();
  assert.equal("cart" in pub, false);
  assert.match(app.trustPolicy().sharedWithOtherAgentSites, /Only the public/);
});
test("published network conforms in shape", () => {
  const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url)));
  const network = JSON.parse(readFileSync(new URL("../kingmoi_store.network.json", import.meta.url)));
  assert.equal(manifest.networks[0].front_man, "store_concierge");
  const names = network.tools.map(t => t.name);
  for (const n of ["store_concierge","catalogue_agent","negotiation_agent","order_agent","delivery_agent","owner_agent"])
    assert.ok(names.includes(n), n);
  assert.equal(manifest.actions.agentTools.length, 9);
});
