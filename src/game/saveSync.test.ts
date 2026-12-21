import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultGarageSave,
  mergeBestRecords,
  mergeLocalAndCloudSave,
  isLowerBetterRecordKey,
} from './saveSync.ts';

test('mergeBestRecords keeps lowest time/place for timed modes and highest score for drift/survival', () => {
  assert.equal(isLowerBetterRecordKey('tt_Metro loop'), true);
  assert.equal(isLowerBetterRecordKey('ttl_Metro loop'), true);
  assert.equal(isLowerBetterRecordKey('rMetro loop'), true);
  assert.equal(isLowerBetterRecordKey('ms_Metro loop'), true);
  assert.equal(isLowerBetterRecordKey('elim_Metro loop'), true);
  assert.equal(isLowerBetterRecordKey('cup_champ_alpha'), true);
  assert.equal(isLowerBetterRecordKey('surv_Metro loop'), false);
  assert.equal(isLowerBetterRecordKey('Metro loop'), false);

  const merged = mergeBestRecords(
    {
      'Metro loop': 4200,
      'rMetro loop': 48.2,
      'tt_Metro loop': 91.4,
      'surv_Metro loop': 55.0,
      'elim_Metro loop': 2,
      'cup_champ_alpha': 3,
    },
    {
      'Metro loop': 5100,
      'rMetro loop': 50.1,
      'tt_Metro loop': 88.9,
      'surv_Metro loop': 41.2,
      'elim_Metro loop': 1,
      'cup_champ_alpha': 1,
    }
  );

  assert.equal(merged['Metro loop'], 5100);
  assert.equal(merged['rMetro loop'], 48.2);
  assert.equal(merged['tt_Metro loop'], 88.9);
  assert.equal(merged['surv_Metro loop'], 55.0);
  assert.equal(merged['elim_Metro loop'], 1);
  assert.equal(merged['cup_champ_alpha'], 1);
});

test('mergeLocalAndCloudSave preserves unsynced local progress over stale cloud copy for same owner', () => {
  const cloud = {
    ...createDefaultGarageSave(),
    cash: 500,
    unlockedCars: ['coupe', 'plane', 'pegasus', 'truck'],
    upgrades: { speed: 1, accel: 0, handling: 0, power: 0, boost: 0, bounty: 0 },
    stats: { runs: 2, wins: 1, mythicWins: 0, bestDrift: 1200, totalCashEarned: 800, winStars: 2 },
  };
  const local = {
    ...createDefaultGarageSave(),
    cash: 2400,
    unlockedCars: ['coupe', 'plane', 'pegasus', 'muscle'],
    upgrades: { speed: 2, accel: 1, handling: 0, power: 0, boost: 0, bounty: 0 },
    stats: { runs: 4, wins: 2, mythicWins: 1, bestDrift: 3500, totalCashEarned: 2900, winStars: 0 },
  };

  const res = mergeLocalAndCloudSave({
    localSave: local,
    cloudSave: cloud,
    cloudUpdatedAtMs: 1000,
    meta: { ownerUid: 'user_a', updatedAtMs: 2000, pendingCloudSync: true },
    uid: 'user_a',
  });

  assert.equal(res.shouldPushToCloud, true);
  assert.equal(res.merged.cash, 2400);
  assert.equal(res.merged.upgrades.speed, 2);
  assert.equal(res.merged.upgrades.accel, 1);
  assert.equal(res.merged.stats.runs, 4);
  assert.equal(res.merged.stats.winStars, 0);
  assert.ok(res.merged.unlockedCars.includes('truck'));
  assert.ok(res.merged.unlockedCars.includes('muscle'));
});

test('mergeLocalAndCloudSave prevents cross-account local cache leakage on user switch', () => {
  const userALocal = {
    ...createDefaultGarageSave(),
    cash: 99999,
    unlockedCars: ['coupe', 'plane', 'pegasus', 'daemon'],
    stats: { runs: 50, wins: 30, mythicWins: 15, bestDrift: 9000, totalCashEarned: 120000, winStars: 12 },
  };

  const resNewAccount = mergeLocalAndCloudSave({
    localSave: userALocal,
    cloudSave: null,
    cloudUpdatedAtMs: null,
    meta: { ownerUid: 'user_a', updatedAtMs: 5000, pendingCloudSync: false },
    uid: 'user_b',
  });

  assert.equal(resNewAccount.merged.cash, 0);
  assert.deepEqual(resNewAccount.merged.unlockedCars, ['coupe', 'plane', 'pegasus']);
  assert.equal(resNewAccount.merged.stats.runs, 0);
  assert.equal(resNewAccount.merged.stats.winStars, 0);
});

test('mergeLocalAndCloudSave unions guest progress into existing account without losing either', () => {
  const guestLocal = {
    ...createDefaultGarageSave(),
    cash: 1500,
    unlockedCars: ['coupe', 'plane', 'pegasus', 'truck'],
    stats: { runs: 3, wins: 1, mythicWins: 0, bestDrift: 2200, totalCashEarned: 1500, winStars: 1 },
  };
  const existingCloud = {
    ...createDefaultGarageSave(),
    cash: 800,
    unlockedCars: ['coupe', 'plane', 'pegasus', 'pod'],
    unlockedSkins: ['theme', 'midnight'],
    equippedSkin: 'midnight',
    stats: { runs: 5, wins: 2, mythicWins: 1, bestDrift: 1800, totalCashEarned: 4000, winStars: 0 },
  };

  const res = mergeLocalAndCloudSave({
    localSave: guestLocal,
    cloudSave: existingCloud,
    cloudUpdatedAtMs: 1000,
    meta: { ownerUid: null, updatedAtMs: 2000, pendingCloudSync: false },
    uid: 'user_a',
  });

  assert.equal(res.shouldPushToCloud, true);
  assert.equal(res.merged.cash, 1500);
  assert.ok(res.merged.unlockedCars.includes('truck'));
  assert.ok(res.merged.unlockedCars.includes('pod'));
  assert.equal(res.merged.stats.runs, 5);
  assert.equal(res.merged.stats.bestDrift, 2200);
  assert.equal(res.merged.stats.winStars, 1);
  assert.equal(res.merged.equippedSkin, 'midnight');
});
