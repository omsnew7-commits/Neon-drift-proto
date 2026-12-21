import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BADGE_DEFS,
  DAILY_BONUS_REWARD,
  claimBadgeReward,
  claimDailyBonus,
  claimDailyGoal,
  countClaimableRewards,
  createDefaultGoalsState,
  ensureCurrentDate,
  getDailyTemplateById,
  parseGoalsState,
  pickDailyTemplates,
  recordGoalMetric,
  serializeGoalsState,
} from './progressionGoals.ts';

test('pickDailyTemplates deterministically picks 3 unique goals per day and rotates across dates', () => {
  const a1 = pickDailyTemplates('2026-12-19');
  const a2 = pickDailyTemplates('2026-12-19');
  assert.equal(a1.length, 3);
  assert.deepEqual(a1.map(g => g.id), a2.map(g => g.id));
  assert.equal(new Set(a1.map(g => g.id)).size, 3);

  const b = pickDailyTemplates('2026-12-20');
  assert.equal(b.length, 3);
  assert.notDeepEqual(a1.map(g => g.id), b.map(g => g.id));
});

test('recording metrics completes daily goals, unlocks daily sweep bonus, and resets on new date', () => {
  let state = createDefaultGoalsState('2026-12-19');
  for (const d of state.daily) {
    const tpl = getDailyTemplateById(d.id)!;
    const res = recordGoalMetric(state, tpl.metric, tpl.target, '2026-12-19');
    state = res.state;
    assert.ok(res.newlyCompleted.some(m => m.includes(tpl.title)));
  }
  assert.ok(countClaimableRewards(state) >= 3);

  for (const d of state.daily) {
    const claimed = claimDailyGoal(state, d.id);
    assert.equal(claimed.ok, true);
    state = claimed.state;
    assert.ok(claimed.cash > 0);
  }
  const bonus = claimDailyBonus(state);
  assert.equal(bonus.ok, true);
  assert.equal(bonus.cash, DAILY_BONUS_REWARD.cash);
  assert.equal(bonus.stars, DAILY_BONUS_REWARD.stars);
  assert.equal(bonus.state.dailySweeps, 1);

  // Rolling over to next date resets daily goals while preserving counters and sweeps
  const nextDay = ensureCurrentDate(bonus.state, '2026-12-20');
  assert.equal(nextDay.dateKey, '2026-12-20');
  assert.equal(nextDay.dailyBonusClaimed, false);
  assert.equal(nextDay.dailySweeps, 1);
  assert.ok(nextDay.daily.every(d => d.progress === 0 && !d.claimed));
});

test('milestone badges unlock, award cash & win stars once, and survive serialization', () => {
  let state = createDefaultGoalsState('2026-12-19');
  const winRes = recordGoalMetric(state, 'wins', 1, '2026-12-19');
  state = winRes.state;
  assert.ok(winRes.newlyCompleted.some(m => m.includes('First Victory')));

  const ghostRes = recordGoalMetric(state, 'ghostBeats', 1, '2026-12-19');
  state = ghostRes.state;
  const ghostBadge = BADGE_DEFS.find(b => b.id === 'ghost_hunter')!;
  const claim = claimBadgeReward(state, ghostBadge.id);
  assert.equal(claim.ok, true);
  assert.equal(claim.stars, 1);
  assert.equal(claim.cash, ghostBadge.rewardCash);

  // Cannot claim twice
  assert.equal(claimBadgeReward(claim.state, ghostBadge.id).ok, false);

  const restored = parseGoalsState(serializeGoalsState(claim.state), '2026-12-19');
  assert.ok(restored.claimedBadges.includes('ghost_hunter'));
  assert.equal(restored.counters.wins, 1);
});

test('parseGoalsState handles corrupted input cleanly', () => {
  const s = parseGoalsState('{broken', '2026-12-19');
  assert.equal(s.dateKey, '2026-12-19');
  assert.equal(s.daily.length, 3);
  assert.equal(s.claimedBadges.length, 0);
});
