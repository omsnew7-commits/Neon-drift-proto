export type CupTier = 'showdown' | 'grandprix' | 'championship';
export type CupTrophy = 'gold' | 'silver' | 'bronze' | 'none';

export interface ChampionshipCup {
  id: string;
  name: string;
  tier: CupTier;
  badge: string;
  trackIndices: number[];
  defaultLaps: number;
  goldBonus: number;
  silverBonus: number;
  bronzeBonus: number;
  description: string;
}

export interface CupSession {
  cupId: string;
  lapsPerRace: number;
  raceIndex: number;
  playerPoints: number;
  botPoints: number[];
  history: Array<{ trackIdx: number; place: number; points: number }>;
  finished: boolean;
  finalRank: number;
  trophy: CupTrophy;
  bonusAwarded: number;
}

export const CUP_POINTS = [12, 9, 7, 5, 4, 3, 2, 1] as const;

export const CHAMPIONSHIP_CUPS: readonly ChampionshipCup[] = [
  // 2-Race Showdown Cups (fast, high payout)
  {
    id: 'sprint_neon',
    name: 'Neon Sprint',
    tier: 'showdown',
    badge: '2-RACE SHOWDOWN',
    trackIndices: [0, 4],
    defaultLaps: 2,
    goldBonus: 750,
    silverBonus: 420,
    bronzeBonus: 220,
    description: 'Metro loop → Grid circuit. High-payout sprint showdown.',
  },
  {
    id: 'sprint_wild',
    name: 'Wildfire Sprint',
    tier: 'showdown',
    badge: '2-RACE SHOWDOWN',
    trackIndices: [3, 2],
    defaultLaps: 2,
    goldBonus: 820,
    silverBonus: 460,
    bronzeBonus: 240,
    description: 'Canyon rush → Glacier run. Fire meets ice.',
  },

  // 3-Race Grand Prix Cups (points + bonus credits)
  {
    id: 'gp_coastal',
    name: 'Apex Grand Prix',
    tier: 'grandprix',
    badge: '3-RACE CUP',
    trackIndices: [0, 1, 5],
    defaultLaps: 2,
    goldBonus: 1150,
    silverBonus: 650,
    bronzeBonus: 340,
    description: 'Metro loop → Harbor bend → Speed oval.',
  },
  {
    id: 'gp_extreme',
    name: 'Razor Edge GP',
    tier: 'grandprix',
    badge: '3-RACE CUP',
    trackIndices: [6, 3, 7],
    defaultLaps: 2,
    goldBonus: 1300,
    silverBonus: 720,
    bronzeBonus: 380,
    description: 'Hairpin alley → Canyon rush → Star raceway.',
  },

  // 4-Race Championships (all 8 tracks across two full championships with trophies)
  {
    id: 'champ_alpha',
    name: 'Founders Series',
    tier: 'championship',
    badge: '4-RACE TROPHY',
    trackIndices: [0, 1, 2, 3],
    defaultLaps: 2,
    goldBonus: 1850,
    silverBonus: 1050,
    bronzeBonus: 560,
    description: 'Tracks 1–4 championship. Full trophy payout.',
  },
  {
    id: 'champ_omega',
    name: 'Legend Series',
    tier: 'championship',
    badge: '4-RACE TROPHY',
    trackIndices: [4, 5, 6, 7],
    defaultLaps: 2,
    goldBonus: 2200,
    silverBonus: 1250,
    bronzeBonus: 680,
    description: 'Tracks 5–8 championship. Ultimate trophy run.',
  },
];

export function getCupById(id: string): ChampionshipCup {
  return CHAMPIONSHIP_CUPS.find((c) => c.id === id) || CHAMPIONSHIP_CUPS[0];
}

export function computeCupPlacementPoints(place: number): number {
  const idx = Math.max(0, Math.min(CUP_POINTS.length - 1, Math.round(place) - 1));
  return CUP_POINTS[idx];
}

export function computeCupTrophyFromRank(rank: number): CupTrophy {
  if (rank === 1) return 'gold';
  if (rank === 2) return 'silver';
  if (rank === 3) return 'bronze';
  return 'none';
}

export function computeCupTrophyLabel(trophy: CupTrophy): string {
  if (trophy === 'gold') return 'GOLD TROPHY';
  if (trophy === 'silver') return 'SILVER TROPHY';
  if (trophy === 'bronze') return 'BRONZE TROPHY';
  return 'FINISHED';
}

export function createCupSession(cupId: string, lapsPerRace?: number, botCount = 7): CupSession {
  const cup = getCupById(cupId);
  return {
    cupId: cup.id,
    lapsPerRace: Math.max(1, Math.min(10, Math.round(lapsPerRace ?? cup.defaultLaps))),
    raceIndex: 0,
    playerPoints: 0,
    botPoints: Array.from({ length: botCount }, () => 0),
    history: [],
    finished: false,
    finalRank: 1,
    trophy: 'none',
    bonusAwarded: 0,
  };
}

export function getCupStandings(session: CupSession): Array<{ isPlayer: boolean; botIndex: number; points: number }> {
  const rows: Array<{ isPlayer: boolean; botIndex: number; points: number }> = [
    { isPlayer: true, botIndex: -1, points: session.playerPoints },
    ...session.botPoints.map((points, botIndex) => ({ isPlayer: false, botIndex, points })),
  ];
  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
    return a.botIndex - b.botIndex;
  });
  return rows;
}

export function advanceCupSession(
  session: CupSession,
  playerPlace: number,
  botFinishPlaces?: number[]
): CupSession {
  const cup = getCupById(session.cupId);
  const trackIdx = cup.trackIndices[session.raceIndex] ?? cup.trackIndices[0];
  const clampedPlayerPlace = Math.max(1, Math.min(8, Math.round(playerPlace)));
  const playerGain = computeCupPlacementPoints(clampedPlayerPlace);

  const nextBotPoints = session.botPoints.map((pts, idx) => {
    if (botFinishPlaces && typeof botFinishPlaces[idx] === 'number') {
      return pts + computeCupPlacementPoints(botFinishPlaces[idx]);
    }
    // Fallback deterministic assignment skipping playerPlace
    const available: number[] = [];
    for (let p = 1; p <= 8; p++) {
      if (p !== clampedPlayerPlace) available.push(p);
    }
    const fallbackPlace = available[idx % available.length] ?? 8;
    return pts + computeCupPlacementPoints(fallbackPlace);
  });

  const nextSession: CupSession = {
    ...session,
    raceIndex: session.raceIndex + 1,
    playerPoints: session.playerPoints + playerGain,
    botPoints: nextBotPoints,
    history: [...session.history, { trackIdx, place: clampedPlayerPlace, points: playerGain }],
  };

  if (nextSession.raceIndex >= cup.trackIndices.length) {
    const standings = getCupStandings(nextSession);
    const rank = standings.findIndex((r) => r.isPlayer) + 1;
    const trophy = computeCupTrophyFromRank(rank);
    const bonus =
      trophy === 'gold'
        ? cup.goldBonus
        : trophy === 'silver'
          ? cup.silverBonus
          : trophy === 'bronze'
            ? cup.bronzeBonus
            : 120;
    return {
      ...nextSession,
      finished: true,
      finalRank: rank,
      trophy,
      bonusAwarded: bonus,
    };
  }

  return nextSession;
}

export function getCupBestKey(cupId: string): string {
  return `cup_${cupId}`;
}

export function trophyToNumericRank(trophy: CupTrophy): number {
  if (trophy === 'gold') return 1;
  if (trophy === 'silver') return 2;
  if (trophy === 'bronze') return 3;
  return 4;
}

export function numericRankToTrophyLabel(val: number | undefined): string {
  if (!val || val <= 0) return 'No trophy';
  if (val === 1) return 'Gold ★';
  if (val === 2) return 'Silver ★';
  if (val === 3) return 'Bronze ★';
  return 'Cleared';
}
