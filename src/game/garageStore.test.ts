import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_UPGRADES,
  CAR_PRICES,
  RUN_BOOSTERS,
  STARTER_CAR_TYPES,
  TRAIL_FX_PACKS,
  computeCashReward,
  computeRunUpgrades,
  consumeBoostersForRun,
  isCarUnlocked,
  normalizeBoosters,
  normalizeUnlockedCars,
  normalizeUpgrades,
  purchaseBooster,
  purchaseCar,
  purchaseOrEquipTrailFx,
  purchaseUpgrade,
} from './garageStore.ts';

test('players start with exactly one car, one flier, and one flying mythic unlocked', () => {
  assert.deepEqual([...STARTER_CAR_TYPES], ['coupe', 'plane', 'pegasus']);
  const unlocked = normalizeUnlockedCars(undefined);
  assert.equal(unlocked.length, 3);
  assert.equal(isCarUnlocked(unlocked, 'coupe'), true);
  assert.equal(isCarUnlocked(unlocked, 'plane'), true);
  assert.equal(isCarUnlocked(unlocked, 'pegasus'), true);
  assert.equal(isCarUnlocked(unlocked, 'muscle'), false);
  assert.equal(isCarUnlocked(unlocked, 'kitsune'), false);
});

test('all 28 vehicles have valid non-negative prices and locked vehicles can be purchased with sufficient credits', () => {
  assert.equal(Object.keys(CAR_PRICES).length, 28);
  const startOwned = normalizeUnlockedCars([]);

  const fail = purchaseCar(100, startOwned, 'muscle');
  assert.equal(fail.ok, false);
  assert.equal(fail.reason, 'funds');
  assert.equal(fail.cash, 100);
  assert.equal(isCarUnlocked(fail.unlockedCars, 'muscle'), false);

  const ok = purchaseCar(500, startOwned, 'muscle');
  assert.equal(ok.ok, true);
  assert.equal(ok.cash, 500 - CAR_PRICES.muscle);
  assert.equal(isCarUnlocked(ok.unlockedCars, 'muscle'), true);

  const dup = purchaseCar(500, ok.unlockedCars, 'muscle');
  assert.equal(dup.ok, false);
  assert.equal(dup.reason, 'owned');
});

test('expanded upgrades, consumable boosters, trail FX, and cash multipliers apply accurately', () => {
  assert.equal(ALL_UPGRADES.length, 8);
  assert.equal(RUN_BOOSTERS.length, 4);
  assert.equal(TRAIL_FX_PACKS.length, 4);

  let upg = normalizeUpgrades({});
  const upgRes = purchaseUpgrade(200, upg, 'payout');
  assert.equal(upgRes.ok, true);
  assert.equal(upgRes.cash, 50);
  assert.equal(upgRes.upgrades.payout, 1);
  upg = upgRes.upgrades;

  let boosters = normalizeBoosters({});
  const b1 = purchaseBooster(300, boosters, 'doubleCash');
  assert.equal(b1.ok, true);
  assert.equal(b1.cash, 160);
  assert.equal(b1.boosters.doubleCash, 1);
  const b2 = purchaseBooster(b1.cash, b1.boosters, 'shieldCharge');
  assert.equal(b2.ok, true);
  assert.equal(b2.cash, 70);
  boosters = b2.boosters;

  const consumed = consumeBoostersForRun(boosters);
  assert.equal(consumed.active.doubleCash, true);
  assert.equal(consumed.active.shieldCharges, 2);
  assert.equal(consumed.active.headStart, false);
  assert.equal(consumed.nextBoosters.doubleCash, 0);
  assert.equal(consumed.nextBoosters.shieldCharge, 0);

  // Payout level 1 (+12%) + doubleCash (2x) => 100 * 1.12 * 2 = 224
  assert.equal(computeCashReward(100, upg.payout, consumed.active.doubleCash), 224);

  const fxRes = purchaseOrEquipTrailFx(500, ['standard'], 'standard', 'stardust');
  assert.equal(fxRes.ok, true);
  assert.equal(fxRes.equippedFx, 'stardust');
  assert.equal(fxRes.cash, 80);

  const stats = computeRunUpgrades({ ...upg, armor: 2, magnet: 3, nitroTank: 2 }, { powerPack: true });
  assert.equal(stats.maxHp, 136);
  assert.ok(Math.abs(stats.magnetMul - 1.66) < 0.001);
  assert.ok(Math.abs(stats.nitroMul - 1.2) < 0.001);
  assert.ok(Math.abs(stats.cd - 0.6) < 0.001);
});
