import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_UPGRADE_LEVEL,
  STARTER_VEHICLE_TYPES,
  VEHICLE_SHOP_CATALOG,
  SHOP_UPGRADES,
  SHOP_BOOSTERS,
  normalizeUnlockedCars,
  normalizeUpgrades,
  normalizeBoosters,
  normalizeArmedBoosters,
  normalizeStats,
  isCarUnlocked,
  getCarStarCost,
  checkCarRequirement,
  purchaseVehicle,
  purchaseVehicleWithWinStars,
  purchaseUpgrade,
  purchaseBooster,
  toggleArmedBooster,
  consumeArmedBoosters
} from './shopCatalog.ts';

test('starters grant 3 free rides and catalog includes 35 vehicles with higher prices, mythic bike, mythic car, and Daemon', () => {
  assert.deepEqual([...STARTER_VEHICLE_TYPES], ['coupe', 'plane', 'pegasus']);
  const starters = normalizeUnlockedCars([]);
  assert.equal(starters.length, 3);
  assert.equal(VEHICLE_SHOP_CATALOG.coupe.category, 'car');
  assert.equal(VEHICLE_SHOP_CATALOG.coupe.price, 0);
  assert.equal(VEHICLE_SHOP_CATALOG.plane.category, 'flier');
  assert.equal(VEHICLE_SHOP_CATALOG.plane.price, 0);
  assert.equal(VEHICLE_SHOP_CATALOG.pegasus.category, 'mythic');
  assert.equal(VEHICLE_SHOP_CATALOG.pegasus.price, 0);

  // Verify Mythic Bike (fenrir), Mythic Car (chimera), and supreme Daemon
  assert.equal(VEHICLE_SHOP_CATALOG.fenrir.isMythic, true);
  assert.equal(VEHICLE_SHOP_CATALOG.fenrir.isBike, true);
  assert.ok(VEHICLE_SHOP_CATALOG.fenrir.price >= 40000);

  assert.equal(VEHICLE_SHOP_CATALOG.chimera.isMythic, true);
  assert.equal(VEHICLE_SHOP_CATALOG.chimera.isFlier, undefined);
  assert.equal(VEHICLE_SHOP_CATALOG.chimera.isBike, undefined);
  assert.ok(VEHICLE_SHOP_CATALOG.chimera.price >= 40000);

  assert.equal(VEHICLE_SHOP_CATALOG.daemon.isMythic, true);
  assert.equal(VEHICLE_SHOP_CATALOG.daemon.isFlier, true);
  assert.equal(VEHICLE_SHOP_CATALOG.daemon.price, 65000);

  // All 32 non-starter vehicles must cost >= 900 credits
  const catalogEntries = Object.values(VEHICLE_SHOP_CATALOG);
  assert.equal(catalogEntries.length, 35);
  const paid = catalogEntries.filter(v => !(STARTER_VEHICLE_TYPES as readonly string[]).includes(v.type));
  assert.equal(paid.length, 32);
  assert.ok(paid.every(v => v.price >= 900));
});

test('purchasing vehicles enforces both career milestones and higher credit prices', () => {
  const startCars = normalizeUnlockedCars([]);
  const tooPoor = purchaseVehicle(500, startCars, 'muscle');
  assert.equal(tooPoor.ok, false);
  assert.equal(tooPoor.reason, 'funds');

  const bought = purchaseVehicle(2000, startCars, 'muscle');
  assert.equal(bought.ok, true);
  assert.equal(bought.cash, 400);
  assert.equal(isCarUnlocked(bought.unlockedCars, 'muscle'), true);

  // Milestone-locked vehicle cannot be bought even with huge cash until requirement met
  const blockedReq = purchaseVehicle(100000, bought.unlockedCars, 'fenrir', { wins: 2, mythicWins: 1 });
  assert.equal(blockedReq.ok, false);
  assert.equal(blockedReq.reason, 'requirement');

  const reqCheck = checkCarRequirement('fenrir', { wins: 10, mythicWins: 6 });
  assert.equal(reqCheck.met, true);

  const unlockedMythicBike = purchaseVehicle(50000, bought.unlockedCars, 'fenrir', { wins: 10, mythicWins: 6 });
  assert.equal(unlockedMythicBike.ok, true);
  assert.equal(unlockedMythicBike.cash, 8000);
  assert.equal(isCarUnlocked(unlockedMythicBike.unlockedCars, 'fenrir'), true);

  const dup = purchaseVehicle(100000, unlockedMythicBike.unlockedCars, 'fenrir', { wins: 10, mythicWins: 6 });
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'owned');
});

test('expanded upgrades support 6 tracks up to tier 8', () => {
  assert.equal(SHOP_UPGRADES.length, 6);
  assert.equal(MAX_UPGRADE_LEVEL, 8);
  let ups = normalizeUpgrades({});
  let cash = 50000;
  for (let i = 0; i < MAX_UPGRADE_LEVEL; i++) {
    const res = purchaseUpgrade(cash, ups, 'bounty');
    assert.equal(res.ok, true);
    cash = res.cash;
    ups = res.upgrades;
  }
  assert.equal(ups.bounty, 8);
  const overflow = purchaseUpgrade(cash, ups, 'bounty');
  assert.equal(overflow.ok, false);
  assert.equal(overflow.reason, 'maxed');
});

test('run boosters can be purchased, toggled, and consumed cleanly when starting a run', () => {
  assert.equal(SHOP_BOOSTERS.length, 4);
  let inv = normalizeBoosters({});
  let armed = normalizeArmedBoosters({}, inv);
  let cash = 1000;

  const buy1 = purchaseBooster(cash, inv, armed, 'headstart');
  assert.equal(buy1.ok, true);
  assert.equal(buy1.cash, 820);
  assert.equal(buy1.boosters.headstart, 1);
  assert.equal(buy1.armed.headstart, true);

  const toggledOff = toggleArmedBooster(buy1.boosters, buy1.armed, 'headstart');
  assert.equal(toggledOff.headstart, false);

  const buy2 = purchaseBooster(buy1.cash, buy1.boosters, toggledOff, 'bounty');
  assert.equal(buy2.ok, true);
  assert.equal(buy2.boosters.bounty, 1);
  assert.equal(buy2.armed.bounty, true);

  const consumed = consumeArmedBoosters(buy2.boosters, buy2.armed);
  assert.equal(consumed.active.headstart, false);
  assert.equal(consumed.active.bounty, true);
  assert.equal(consumed.boosters.headstart, 1);
  assert.equal(consumed.boosters.bounty, 0);
  assert.equal(consumed.armed.bounty, false);
  assert.deepEqual(normalizeStats({ wins: -5, mythicWins: 3 }), {
    runs: 0,
    wins: 0,
    mythicWins: 3,
    bestDrift: 0,
    totalCashEarned: 0,
    winStars: 0,
  });
});

test('win stars unlock vehicles directly and are consumed after purchase', () => {
  const starters = normalizeUnlockedCars([]);
  assert.equal(getCarStarCost('coupe'), 0);
  assert.equal(getCarStarCost('truck'), 1);
  assert.ok(getCarStarCost('daemon') >= 20);

  const notEnough = purchaseVehicleWithWinStars(0, starters, 'truck');
  assert.equal(notEnough.ok, false);
  assert.equal(notEnough.reason, 'stars');
  assert.equal(notEnough.winStars, 0);

  const bought = purchaseVehicleWithWinStars(2, starters, 'truck');
  assert.equal(bought.ok, true);
  assert.equal(bought.spent, 1);
  assert.equal(bought.winStars, 1);
  assert.equal(isCarUnlocked(bought.unlockedCars, 'truck'), true);

  // Buying a milestone vehicle with win stars bypasses requirement and consumes the stars
  const boughtSuper = purchaseVehicleWithWinStars(3, bought.unlockedCars, 'super');
  assert.equal(boughtSuper.ok, true);
  assert.equal(boughtSuper.spent, 3);
  assert.equal(boughtSuper.winStars, 0);
  assert.equal(isCarUnlocked(boughtSuper.unlockedCars, 'super'), true);

  // Duplicate purchase fails without consuming win stars
  const dup = purchaseVehicleWithWinStars(5, boughtSuper.unlockedCars, 'super');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'owned');
  assert.equal(dup.winStars, 5);
});
