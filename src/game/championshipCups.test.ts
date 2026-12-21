import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAMPIONSHIP_CUPS,
  advanceCupSession,
  computeCupPlacementPoints,
  createCupSession,
  getCupBestKey,
  getCupById,
  getCupStandings,
  numericRankToTrophyLabel,
} from './championshipCups.ts';

test('CHAMPIONSHIP_CUPS covers 2-race showdowns, 3-race grand prix, and 4-race championships across all 8 tracks', () => {
  const tiers = new Set(CHAMPIONSHIP_CUPS.map((c) => c.tier));
  assert.ok(tiers.has('showdown'));
  assert.ok(tiers.has('grandprix'));
  assert.ok(tiers.has('championship'));

  const alpha = getCupById('champ_alpha');
  const omega = getCupById('champ_omega');
  const allEight = new Set([...alpha.trackIndices, ...omega.trackIndices]);
  assert.equal(allEight.size, 8);
  assert.equal(getCupBestKey('champ_alpha'), 'cup_champ_alpha');
});

test('advanceCupSession accumulates points across linked races and awards gold trophy & bonus', () => {
  let sess = createCupSession('sprint_neon', 2, 7);
  assert.equal(sess.raceIndex, 0);
  assert.equal(sess.finished, false);

  sess = advanceCupSession(sess, 1, [2, 3, 4, 5, 6, 7, 8]);
  assert.equal(sess.raceIndex, 1);
  assert.equal(sess.playerPoints, computeCupPlacementPoints(1));
  assert.equal(sess.finished, false);

  sess = advanceCupSession(sess, 2, [1, 3, 4, 5, 6, 7, 8]);
  assert.equal(sess.finished, true);
  assert.equal(sess.playerPoints, 21);
  assert.equal(sess.botPoints[0], 21);
  // Player wins tie-breaker cleanly
  assert.equal(sess.finalRank, 1);
  assert.equal(sess.trophy, 'gold');
  assert.ok(sess.bonusAwarded >= 700);
  assert.equal(getCupStandings(sess)[0].isPlayer, true);
  assert.equal(numericRankToTrophyLabel(1), 'Gold ★');
});

test('advanceCupSession awards silver/bronze correctly when bots score higher', () => {
  let sess = createCupSession('gp_coastal', 2, 7);
  sess = advanceCupSession(sess, 2, [1, 3, 4, 5, 6, 7, 8]);
  sess = advanceCupSession(sess, 2, [1, 3, 4, 5, 6, 7, 8]);
  sess = advanceCupSession(sess, 3, [1, 2, 4, 5, 6, 7, 8]);
  assert.equal(sess.finished, true);
  assert.equal(sess.finalRank, 2);
  assert.equal(sess.trophy, 'silver');
  assert.ok(sess.bonusAwarded > 0);
});
