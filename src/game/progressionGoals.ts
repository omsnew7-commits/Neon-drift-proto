export const GOALS_STORAGE_KEY = 'neondrift_goals_v1';

export type GoalMetric =
  | 'wins'
  | 'runs'
  | 'drift'
  | 'ramps'
  | 'shortcuts'
  | 'barriers'
  | 'powers'
  | 'mythicWins'
  | 'cupWins'
  | 'ghostBeats'
  | 'ownedCars';

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'mythic';

export interface DailyGoalTemplate {
  id: string;
  title: string;
  desc: string;
  metric: GoalMetric;
  target: number;
  rewardCash: number;
}

export interface DailyGoalProgress {
  id: string;
  progress: number;
  claimed: boolean;
}

export interface BadgeDef {
  id: string;
  title: string;
  desc: string;
  tier: BadgeTier;
  metric: GoalMetric;
  target: number;
  rewardCash: number;
  rewardStars: number;
  mode: 'sum' | 'max';
}

export interface GoalsCounters {
  wins: number;
  runs: number;
  drift: number;
  ramps: number;
  shortcuts: number;
  barriers: number;
  powers: number;
  mythicWins: number;
  cupWins: number;
  ghostBeats: number;
  ownedCars: number;
}

export interface GoalsState {
  dateKey: string;
  daily: DailyGoalProgress[];
  dailyBonusClaimed: boolean;
  counters: GoalsCounters;
  claimedBadges: string[];
  dailySweeps: number;
}

export const DAILY_GOAL_POOL: DailyGoalTemplate[] = [
  { id: 'd_wins', title: 'Podium Hunter', desc: 'Win 2 competitive races', metric: 'wins', target: 2, rewardCash: 450 },
  { id: 'd_drift', title: 'Sideways Flow', desc: 'Score 4,000 drift points', metric: 'drift', target: 4000, rewardCash: 360 },
  { id: 'd_ramps', title: 'Air Time', desc: 'Launch off 4 track ramps', metric: 'ramps', target: 4, rewardCash: 300 },
  { id: 'd_shortcuts', title: 'Line Cutter', desc: 'Hit 3 boost shortcuts', metric: 'shortcuts', target: 3, rewardCash: 320 },
  { id: 'd_powers', title: 'Surge Driver', desc: 'Activate 5 special powers', metric: 'powers', target: 5, rewardCash: 280 },
  { id: 'd_runs', title: 'Grid Regular', desc: 'Finish 3 runs on any track', metric: 'runs', target: 3, rewardCash: 300 },
  { id: 'd_barriers', title: 'Wrecking Ball', desc: 'Smash 2 hazard barriers', metric: 'barriers', target: 2, rewardCash: 340 },
];

export const DAILY_BONUS_REWARD = { cash: 600, stars: 1 };

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first_win', title: 'First Victory', desc: 'Win your first race', tier: 'bronze', metric: 'wins', target: 1, rewardCash: 300, rewardStars: 0, mode: 'sum' },
  { id: 'veteran', title: 'Road Warrior', desc: 'Complete 10 runs', tier: 'bronze', metric: 'runs', target: 10, rewardCash: 500, rewardStars: 0, mode: 'sum' },
  { id: 'sky_pilot', title: 'High Flyer', desc: 'Launch off 15 ramps', tier: 'bronze', metric: 'ramps', target: 15, rewardCash: 450, rewardStars: 0, mode: 'sum' },
  { id: 'line_breaker', title: 'Shortcut Ace', desc: 'Hit 15 boost shortcuts', tier: 'silver', metric: 'shortcuts', target: 15, rewardCash: 500, rewardStars: 0, mode: 'sum' },
  { id: 'demolition', title: 'Barrier Breaker', desc: 'Smash 10 hazard barriers', tier: 'silver', metric: 'barriers', target: 10, rewardCash: 550, rewardStars: 0, mode: 'sum' },
  { id: 'power_surge', title: 'Overcharged', desc: 'Activate 25 special powers', tier: 'silver', metric: 'powers', target: 25, rewardCash: 500, rewardStars: 0, mode: 'sum' },
  { id: 'drift_master', title: 'Drift Sovereign', desc: 'Reach 10,000 drift score', tier: 'gold', metric: 'drift', target: 10000, rewardCash: 750, rewardStars: 0, mode: 'max' },
  { id: 'ghost_hunter', title: 'Ghost Buster', desc: 'Beat or set a Time Trial ghost', tier: 'gold', metric: 'ghostBeats', target: 1, rewardCash: 600, rewardStars: 1, mode: 'sum' },
  { id: 'collector', title: 'Garage Collector', desc: 'Own 8 vehicles', tier: 'gold', metric: 'ownedCars', target: 8, rewardCash: 800, rewardStars: 1, mode: 'max' },
  { id: 'cup_king', title: 'Cup Legend', desc: 'Win a Championship Cup', tier: 'gold', metric: 'cupWins', target: 1, rewardCash: 1000, rewardStars: 1, mode: 'sum' },
  { id: 'champion', title: 'Apex Champion', desc: 'Win 10 competitive races', tier: 'mythic', metric: 'wins', target: 10, rewardCash: 1200, rewardStars: 1, mode: 'sum' },
  { id: 'mythic_tamer', title: 'Mythic Tamer', desc: 'Win 3 Mythic Showdowns', tier: 'mythic', metric: 'mythicWins', target: 3, rewardCash: 1500, rewardStars: 1, mode: 'sum' },
];

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickDailyTemplates(dateKey: string): DailyGoalTemplate[] {
  const seed = hashString(dateKey);
  const pool = DAILY_GOAL_POOL.slice();
  const picked: DailyGoalTemplate[] = [];
  let s = seed;
  while (picked.length < 3 && pool.length > 0) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const idx = s % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

export function createEmptyCounters(): GoalsCounters {
  return {
    wins: 0,
    runs: 0,
    drift: 0,
    ramps: 0,
    shortcuts: 0,
    barriers: 0,
    powers: 0,
    mythicWins: 0,
    cupWins: 0,
    ghostBeats: 0,
    ownedCars: 3,
  };
}

export function createDefaultGoalsState(dateKey: string = getLocalDateKey()): GoalsState {
  const tpls = pickDailyTemplates(dateKey);
  return {
    dateKey,
    daily: tpls.map(t => ({ id: t.id, progress: 0, claimed: false })),
    dailyBonusClaimed: false,
    counters: createEmptyCounters(),
    claimedBadges: [],
    dailySweeps: 0,
  };
}

export function getDailyTemplateById(id: string): DailyGoalTemplate | undefined {
  return DAILY_GOAL_POOL.find(t => t.id === id);
}

export function ensureCurrentDate(state: GoalsState, dateKey: string = getLocalDateKey()): GoalsState {
  if (state.dateKey === dateKey && Array.isArray(state.daily) && state.daily.length === 3) {
    return state;
  }
  const tpls = pickDailyTemplates(dateKey);
  return {
    ...state,
    dateKey,
    daily: tpls.map(t => ({ id: t.id, progress: 0, claimed: false })),
    dailyBonusClaimed: false,
  };
}

export function normalizeGoalsState(raw: unknown, dateKey: string = getLocalDateKey()): GoalsState {
  if (!raw || typeof raw !== 'object') return createDefaultGoalsState(dateKey);
  const r = raw as Partial<GoalsState>;
  const base = createDefaultGoalsState(typeof r.dateKey === 'string' && r.dateKey.length >= 8 ? r.dateKey : dateKey);
  const c = createEmptyCounters();
  if (r.counters && typeof r.counters === 'object') {
    for (const k of Object.keys(c) as (keyof GoalsCounters)[]) {
      const v = Number((r.counters as Partial<GoalsCounters>)[k]);
      c[k] = Number.isFinite(v) && v >= 0 ? Math.min(100000000, Math.floor(v)) : c[k];
    }
  }
  const tpls = pickDailyTemplates(base.dateKey);
  const incomingDaily = Array.isArray(r.daily) ? r.daily : [];
  const daily: DailyGoalProgress[] = tpls.map(t => {
    const found = incomingDaily.find(d => d && d.id === t.id);
    const prog = found && Number.isFinite(Number(found.progress)) ? Math.max(0, Math.floor(Number(found.progress))) : 0;
    return { id: t.id, progress: Math.min(t.target, prog), claimed: !!found?.claimed };
  });
  const claimedBadges = Array.isArray(r.claimedBadges)
    ? Array.from(new Set(r.claimedBadges.filter((id): id is string => typeof id === 'string' && BADGE_DEFS.some(b => b.id === id))))
    : [];
  const state: GoalsState = {
    dateKey: base.dateKey,
    daily,
    dailyBonusClaimed: !!r.dailyBonusClaimed,
    counters: c,
    claimedBadges,
    dailySweeps: Number.isFinite(Number(r.dailySweeps)) ? Math.max(0, Math.floor(Number(r.dailySweeps))) : 0,
  };
  return ensureCurrentDate(state, dateKey);
}

export function parseGoalsState(raw: string | null | undefined, dateKey: string = getLocalDateKey()): GoalsState {
  if (!raw || typeof raw !== 'string') return createDefaultGoalsState(dateKey);
  try {
    return normalizeGoalsState(JSON.parse(raw), dateKey);
  } catch {
    return createDefaultGoalsState(dateKey);
  }
}

export function serializeGoalsState(state: GoalsState): string {
  return JSON.stringify(state);
}

export function syncCareerCounters(
  state: GoalsState,
  stats: { runs?: number; wins?: number; mythicWins?: number; bestDrift?: number },
  ownedCarsCount: number,
): GoalsState {
  const c = { ...state.counters };
  c.runs = Math.max(c.runs, Math.max(0, Math.floor(stats.runs || 0)));
  c.wins = Math.max(c.wins, Math.max(0, Math.floor(stats.wins || 0)));
  c.mythicWins = Math.max(c.mythicWins, Math.max(0, Math.floor(stats.mythicWins || 0)));
  c.drift = Math.max(c.drift, Math.max(0, Math.floor(stats.bestDrift || 0)));
  c.ownedCars = Math.max(c.ownedCars, Math.max(0, Math.floor(ownedCarsCount || 0)));
  return { ...state, counters: c };
}

export function recordGoalMetric(
  inputState: GoalsState,
  metric: GoalMetric,
  amount: number = 1,
  dateKey: string = getLocalDateKey(),
): { state: GoalsState; newlyCompleted: string[] } {
  const state = ensureCurrentDate(inputState, dateKey);
  if (!Number.isFinite(amount) || amount <= 0) return { state, newlyCompleted: [] };
  const val = Math.floor(amount);
  const newlyCompleted: string[] = [];

  const nextCounters = { ...state.counters };
  if (metric === 'drift' || metric === 'ownedCars') {
    nextCounters[metric] = Math.max(nextCounters[metric], val);
  } else {
    nextCounters[metric] = Math.min(100000000, nextCounters[metric] + val);
  }

  const nextDaily = state.daily.map(d => {
    const tpl = getDailyTemplateById(d.id);
    if (!tpl || tpl.metric !== metric) return d;
    const prev = d.progress;
    const added = metric === 'drift' ? val : val;
    const next = Math.min(tpl.target, prev + added);
    if (prev < tpl.target && next >= tpl.target && !d.claimed) {
      newlyCompleted.push(`Daily Goal: ${tpl.title}`);
    }
    return { ...d, progress: next };
  });

  for (const b of BADGE_DEFS) {
    if (b.metric !== metric || state.claimedBadges.includes(b.id)) continue;
    const prevVal = state.counters[metric];
    const nextVal = nextCounters[metric];
    if (prevVal < b.target && nextVal >= b.target) {
      newlyCompleted.push(`Badge Unlocked: ${b.title}`);
    }
  }

  return {
    state: { ...state, counters: nextCounters, daily: nextDaily },
    newlyCompleted,
  };
}

export function isDailyGoalReady(d: DailyGoalProgress): boolean {
  const tpl = getDailyTemplateById(d.id);
  return !!tpl && !d.claimed && d.progress >= tpl.target;
}

export function isDailyBonusReady(state: GoalsState): boolean {
  return !state.dailyBonusClaimed && state.daily.length === 3 && state.daily.every(d => d.claimed);
}

export function isBadgeReady(state: GoalsState, badge: BadgeDef): boolean {
  return !state.claimedBadges.includes(badge.id) && state.counters[badge.metric] >= badge.target;
}

export function countClaimableRewards(state: GoalsState): number {
  let n = 0;
  for (const d of state.daily) if (isDailyGoalReady(d)) n++;
  if (isDailyBonusReady(state)) n++;
  for (const b of BADGE_DEFS) if (isBadgeReady(state, b)) n++;
  return n;
}

export function claimDailyGoal(
  inputState: GoalsState,
  goalId: string,
): { ok: boolean; state: GoalsState; cash: number; stars: number; label: string } {
  const idx = inputState.daily.findIndex(d => d.id === goalId);
  if (idx < 0) return { ok: false, state: inputState, cash: 0, stars: 0, label: '' };
  const entry = inputState.daily[idx];
  const tpl = getDailyTemplateById(goalId);
  if (!tpl || entry.claimed || entry.progress < tpl.target) {
    return { ok: false, state: inputState, cash: 0, stars: 0, label: '' };
  }
  const nextDaily = inputState.daily.slice();
  nextDaily[idx] = { ...entry, claimed: true };
  return {
    ok: true,
    state: { ...inputState, daily: nextDaily },
    cash: tpl.rewardCash,
    stars: 0,
    label: tpl.title,
  };
}

export function claimDailyBonus(
  inputState: GoalsState,
): { ok: boolean; state: GoalsState; cash: number; stars: number; label: string } {
  if (!isDailyBonusReady(inputState)) {
    return { ok: false, state: inputState, cash: 0, stars: 0, label: '' };
  }
  return {
    ok: true,
    state: { ...inputState, dailyBonusClaimed: true, dailySweeps: inputState.dailySweeps + 1 },
    cash: DAILY_BONUS_REWARD.cash,
    stars: DAILY_BONUS_REWARD.stars,
    label: 'Daily Sweep Bonus',
  };
}

export function claimBadgeReward(
  inputState: GoalsState,
  badgeId: string,
): { ok: boolean; state: GoalsState; cash: number; stars: number; label: string } {
  const badge = BADGE_DEFS.find(b => b.id === badgeId);
  if (!badge || !isBadgeReady(inputState, badge)) {
    return { ok: false, state: inputState, cash: 0, stars: 0, label: '' };
  }
  return {
    ok: true,
    state: { ...inputState, claimedBadges: [...inputState.claimedBadges, badge.id] },
    cash: badge.rewardCash,
    stars: badge.rewardStars,
    label: badge.title,
  };
}
