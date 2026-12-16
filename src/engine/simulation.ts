import { BILLS } from '../data/bills';
import { EVENTS, EVENTS_BY_ID } from '../data/events';
import { US_STATES } from '../data/states';
import {
  BACKGROUNDS,
  BUDGET_LEVERS,
  DIFFICULTIES,
  DIPLOMATIC_ACTIONS,
  EXECUTIVE_ACTIONS,
  FOREIGN_POWERS,
  MONTHS_RU,
  MONTHS_SHORT_RU,
  PARTY_LABELS,
  RIVAL_NAMES,
  SOTU_PRIORITIES,
} from '../data/world';
import type {
  Bill,
  BillState,
  BudgetLevel,
  BudgetLeverKey,
  CareerRecords,
  ChronicleKind,
  DerivedMacro,
  ElectionOutcome,
  ElectionStateResult,
  EndingType,
  GameState,
  MetricDelta,
  Metrics,
  MidtermResult,
  Party,
  PowerId,
  SetupConfig,
  USStateInfo,
} from '../types/game';

const SAVE_STORAGE_KEY = 'oval_office_save_v1';
const RECORDS_STORAGE_KEY = 'oval_office_records_v1';

export const DEFAULT_RECORDS: CareerRecords = {
  gamesCompleted: 0,
  electionsWon: 0,
  bestElectors: 0,
  bestApproval: 0,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatMonthDate(startYear: number, monthIndex: number): string {
  const zeroBased = monthIndex - 1;
  const year = startYear + Math.floor(zeroBased / 12);
  const monthName = MONTHS_RU[zeroBased % 12];
  return `${monthName} ${year}`;
}

export function formatShortDate(startYear: number, monthIndex: number): string {
  const zeroBased = monthIndex - 1;
  const year = String(startYear + Math.floor(zeroBased / 12)).slice(-2);
  const monthName = MONTHS_SHORT_RU[zeroBased % 12];
  return `${monthName} '${year}`;
}

export function formatDebt(billions: number): string {
  const trillions = billions / 1000;
  return `$${trillions.toFixed(2)} трлн`;
}

export function formatSignedBillions(billions: number): string {
  const abs = Math.abs(Math.round(billions));
  const sign = billions > 0 ? '+' : '−';
  if (abs >= 1000) {
    return `${sign}$${(abs / 1000).toFixed(2)} трлн`;
  }
  return `${sign}$${abs} млрд`;
}

export function getApprovalStatus(value: number): string {
  if (value >= 62) return 'Высокий';
  if (value >= 48) return 'Устойчивый';
  if (value >= 35) return 'Шаткий';
  return 'Критический';
}

export function getEconomyStatus(value: number): string {
  if (value >= 70) return 'Подъём';
  if (value >= 52) return 'Умеренный рост';
  if (value >= 35) return 'Охлаждение';
  return 'Рецессия';
}

export function getStabilityStatus(value: number): string {
  if (value >= 68) return 'Согласие';
  if (value >= 50) return 'Спокойно';
  if (value >= 34) return 'Напряжение';
  return 'Кризис';
}

export function getSecurityStatus(value: number): string {
  if (value >= 72) return 'Уверенно';
  if (value >= 52) return 'Надёжно';
  if (value >= 36) return 'Уязвимо';
  return 'Угроза';
}

export function getRelationStatus(value: number): { label: string; tone: 'good' | 'neutral' | 'warn' | 'bad' } {
  if (value >= 72) return { label: 'Союзник', tone: 'good' };
  if (value >= 55) return { label: 'Партнёрство', tone: 'good' };
  if (value >= 40) return { label: 'Сдержанность', tone: 'neutral' };
  if (value >= 25) return { label: 'Напряжённость', tone: 'warn' };
  return { label: 'Конфронтация', tone: 'bad' };
}

export function computeDerivedMacro(state: GameState): DerivedMacro {
  const diff = DIFFICULTIES.find((d) => d.id === state.difficulty) ?? DIFFICULTIES[1];

  let annualDeficit = 1480;
  if (state.background === 'economist') annualDeficit -= 180;

  for (const lever of BUDGET_LEVERS) {
    annualDeficit += lever.levels[state.budget[lever.key]].annualDeficitImpact;
  }

  for (const bill of BILLS) {
    if (state.bills[bill.id]?.status === 'passed' && bill.monthly.debtBillions) {
      annualDeficit += bill.monthly.debtBillions * 12;
    }
  }

  const activeSotu = SOTU_PRIORITIES.find((s) => s.id === state.activeSotuId);
  if (activeSotu?.monthly.debtBillions) {
    annualDeficit += activeSotu.monthly.debtBillions * 12;
  }

  // Economy affects tax revenues strongly
  annualDeficit += Math.round((56 - state.metrics.economy) * 24);
  // Extra interest service cost once debt climbs above $37T
  const excessTrillions = Math.max(0, (state.metrics.debtBillions - 36500) / 1000);
  annualDeficit += Math.round(excessTrillions * 140);
  annualDeficit = Math.round(annualDeficit * diff.debtMultiplier);

  const gdpGrowth = round1(clamp((state.metrics.economy - 40) * 0.11, -3.2, 5.4));
  const inflation = round1(
    clamp(
      2.3 +
        Math.max(0, annualDeficit - 1200) / 1400 +
        (55 - state.metrics.economy) * 0.03 +
        (state.budget.taxes === 'low' ? 0.3 : state.budget.taxes === 'high' ? -0.2 : 0),
      1.2,
      9.4
    )
  );
  const unemployment = round1(clamp(6.8 - state.metrics.economy * 0.048, 2.9, 11.2));

  const playerHouse = state.party === 'dem' ? state.seats.houseDem : 435 - state.seats.houseDem;
  const oppositionControlsHouse = playerHouse < 218;
  const rawRisk =
    (oppositionControlsHouse ? 14 : 0) +
    Math.max(0, 42 - state.metrics.congressSupport) * 1.15 +
    Math.max(0, 38 - state.metrics.approval) * 0.95 +
    state.metrics.scandal * 0.72;
  const impeachmentRisk = Math.round(clamp(rawRisk, 0, 100));

  const capitalRegen = state.metrics.approval >= 55 && state.metrics.congressSupport >= 52 ? 3 : 2;

  return {
    gdpGrowth,
    inflation,
    unemployment,
    annualDeficitBillions: annualDeficit,
    impeachmentRisk,
    capitalRegen,
  };
}

function getPlayerPartySign(party: Party): number {
  return party === 'dem' ? 1 : -1;
}

export function calculateStateMargin(info: USStateInfo, state: GameState): number {
  const sign = getPlayerPartySign(state.party);
  const approvalShift = (state.metrics.approval - 50) * 0.34;
  const econShift = (state.metrics.economy - 56) * 0.16 * info.econWeight;
  const securityShift = (state.metrics.security - 58) * 0.08 * info.securityWeight;
  const socialShift = (state.metrics.stability - 55) * 0.09 * info.socialWeight;
  const debtPenalty = Math.max(0, (state.metrics.debtBillions - 41000) / 1000) * 0.65;

  const nationalPlayerShift = approvalShift + econShift + securityShift + socialShift - debtPenalty;
  const manual = state.stateAdjustments[info.fips] ?? 0;

  return round1(clamp(info.baseLean + sign * nationalPlayerShift + manual, -68, 82));
}

export interface ElectoralSummary {
  demSafe: number;
  demLean: number;
  tossup: number;
  repLean: number;
  repSafe: number;
  demProjected: number;
  repProjected: number;
  playerProjected: number;
  rivalProjected: number;
  margins: Record<string, number>;
}

export function calculateElectoralSummary(state: GameState): ElectoralSummary {
  let demSafe = 0;
  let demLean = 0;
  let tossup = 0;
  let repLean = 0;
  let repSafe = 0;
  let demProjected = 0;
  let repProjected = 0;
  const margins: Record<string, number> = {};

  for (const s of US_STATES) {
    const m = calculateStateMargin(s, state);
    margins[s.fips] = m;
    if (m >= 0) demProjected += s.electors;
    else repProjected += s.electors;

    if (m >= 7) demSafe += s.electors;
    else if (m >= 2.2) demLean += s.electors;
    else if (m > -2.2) tossup += s.electors;
    else if (m > -7) repLean += s.electors;
    else repSafe += s.electors;
  }

  return {
    demSafe,
    demLean,
    tossup,
    repLean,
    repSafe,
    demProjected,
    repProjected,
    playerProjected: state.party === 'dem' ? demProjected : repProjected,
    rivalProjected: state.party === 'dem' ? repProjected : demProjected,
    margins,
  };
}

export function getLobbyCost(state: GameState): number {
  return state.background === 'senator' ? 1 : 2;
}

export function calculateBillChance(bill: Bill, state: GameState): number {
  const billState = state.bills[bill.id];
  const lobbyBoost = (billState?.lobbyCount ?? 0) * 14;

  const playerHouse = state.party === 'dem' ? state.seats.houseDem : 435 - state.seats.houseDem;
  const playerSenate = state.party === 'dem' ? state.seats.senateDem : 100 - state.seats.senateDem;

  let ideologyBonus = 0;
  if (bill.ideology === 'bipartisan') {
    ideologyBonus = 11;
  } else if (bill.ideology === state.party) {
    ideologyBonus = 6;
  } else {
    // Opposition-favored bill passes more easily if opposition holds seats
    const oppHouse = 435 - playerHouse;
    ideologyBonus = oppHouse >= 218 ? 7 : -10;
  }

  const chamberBonus =
    (playerHouse - 217) * 0.45 +
    (playerSenate - 50) * 1.65;

  const relationBonus = (state.metrics.congressSupport - 50) * 0.65;
  const approvalBonus = (state.metrics.approval - 50) * 0.28;

  const base = 46 + bill.difficultyMod + ideologyBonus + chamberBonus + relationBonus + approvalBonus + lobbyBoost;
  return Math.round(clamp(base, 8, 95));
}

function applyDeltaToState(
  state: GameState,
  delta: MetricDelta
): {
  metrics: Metrics;
  relations: Record<PowerId, number>;
  stateAdjustments: Record<string, number>;
} {
  const metrics: Metrics = {
    approval: Math.round(clamp(state.metrics.approval + (delta.approval ?? 0), 0, 100)),
    economy: Math.round(clamp(state.metrics.economy + (delta.economy ?? 0), 0, 100)),
    stability: Math.round(clamp(state.metrics.stability + (delta.stability ?? 0), 0, 100)),
    security: Math.round(clamp(state.metrics.security + (delta.security ?? 0), 0, 100)),
    congressSupport: Math.round(clamp(state.metrics.congressSupport + (delta.congressSupport ?? 0), 0, 100)),
    debtBillions: Math.max(18000, Math.round(state.metrics.debtBillions + (delta.debtBillions ?? 0))),
    capital: Math.round(clamp(state.metrics.capital + (delta.capital ?? 0), 0, 12)),
    scandal: Math.round(clamp(state.metrics.scandal + (delta.scandal ?? 0), 0, 100)),
  };

  const relations = { ...state.relations };
  if (delta.relations) {
    (Object.keys(delta.relations) as PowerId[]).forEach((pid) => {
      const change = delta.relations?.[pid] ?? 0;
      relations[pid] = Math.round(clamp(relations[pid] + change, 0, 100));
    });
  }

  const stateAdjustments = { ...state.stateAdjustments };
  if (delta.regionalSwing) {
    const sign = getPlayerPartySign(state.party);
    for (const s of US_STATES) {
      const swing = delta.regionalSwing[s.region];
      if (swing) {
        stateAdjustments[s.fips] = round1(clamp((stateAdjustments[s.fips] ?? 0) + sign * swing, -12, 12));
      }
    }
  }

  return { metrics, relations, stateAdjustments };
}

function appendChronicle(
  state: GameState,
  kind: ChronicleKind,
  headline: string,
  detail: string
) {
  return [
    {
      id: `${state.month}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      month: state.month,
      dateLabel: formatMonthDate(state.startYear, state.month),
      kind,
      headline,
      detail,
    },
    ...state.chronicle,
  ].slice(0, 140);
}

function selectNextEventId(
  month: number,
  usedEventIds: string[],
  queuedFollowUps: GameState['queuedFollowUps'],
  party: Party
): { eventId: string; remainingQueue: GameState['queuedFollowUps']; resetUsed: boolean } {
  const termMonth = ((month - 1) % 48) + 1;

  // 1. Due delayed follow-up event
  const dueIdx = queuedFollowUps.findIndex((q) => q.triggerMonth <= month);
  if (dueIdx !== -1) {
    const chosen = queuedFollowUps[dueIdx];
    const remainingQueue = queuedFollowUps.filter((_, idx) => idx !== dueIdx);
    return { eventId: chosen.eventId, remainingQueue, resetUsed: false };
  }

  // 2. Election season scripted milestones (debate at 44, october surprise at 46)
  if (termMonth === 44 && !usedEventIds.includes('tv_debate')) {
    return { eventId: 'tv_debate', remainingQueue: queuedFollowUps, resetUsed: false };
  }
  if (termMonth === 46 && !usedEventIds.includes('october_surprise')) {
    return { eventId: 'october_surprise', remainingQueue: queuedFollowUps, resetUsed: false };
  }

  // 3. Regular eligible pool
  const filterPool = (excludeUsed: boolean) =>
    EVENTS.filter((e) => {
      if (e.isFollowUp) return false;
      if (e.id === 'tv_debate' || e.id === 'october_surprise') return false;
      if (e.partyOnly && e.partyOnly !== party) return false;
      if (e.minMonth && termMonth < e.minMonth) return false;
      if (e.maxMonth && termMonth > e.maxMonth) return false;
      if (excludeUsed && usedEventIds.includes(e.id)) return false;
      return true;
    });

  let pool = filterPool(true);
  let resetUsed = false;
  if (pool.length === 0) {
    pool = filterPool(false);
    resetUsed = true;
  }

  const picked = pool[Math.floor(Math.random() * pool.length)];
  return { eventId: picked.id, remainingQueue: queuedFollowUps, resetUsed };
}

export function createInitialState(config: SetupConfig): GameState {
  const bg = BACKGROUNDS.find((b) => b.id === config.background) ?? BACKGROUNDS[0];
  const diff = DIFFICULTIES.find((d) => d.id === config.difficulty) ?? DIFFICULTIES[1];
  const rivals = RIVAL_NAMES[config.party];
  const rivalName = rivals[Math.floor(Math.random() * rivals.length)];
  const trimmedName = config.presidentName.trim() || 'Эдвард Картер';

  const startYear = 2029;
  const metrics: Metrics = {
    approval: clamp(51 + bg.mods.approval + diff.startingOffset, 28, 72),
    economy: clamp(57 + bg.mods.economy + diff.startingOffset, 32, 76),
    stability: clamp(56 + diff.startingOffset, 32, 76),
    security: clamp(61 + Math.round(diff.startingOffset * 0.7), 38, 78),
    congressSupport: clamp(52 + bg.mods.congressSupport + diff.startingOffset, 26, 76),
    debtBillions: config.difficulty === 'crisis' ? 37400 : config.background === 'economist' ? 35600 : 36200,
    capital: clamp(6 + bg.mods.capital, 3, 12),
    scandal: config.difficulty === 'crisis' ? 14 : 6,
  };

  // Realistic narrow Congressional balance tilted slightly toward winning president
  const seats =
    config.party === 'dem'
      ? {
          houseDem: config.difficulty === 'crisis' ? 211 : config.difficulty === 'calm' ? 229 : 221,
          senateDem: config.difficulty === 'crisis' ? 49 : config.difficulty === 'calm' ? 53 : 51,
        }
      : {
          houseDem: config.difficulty === 'crisis' ? 224 : config.difficulty === 'calm' ? 206 : 214,
          senateDem: config.difficulty === 'crisis' ? 51 : config.difficulty === 'calm' ? 47 : 49,
        };

  const relations = Object.fromEntries(
    FOREIGN_POWERS.map((p) => [p.id, clamp(p.initialRelation + Math.round(diff.startingOffset * 0.5), 10, 92)])
  ) as Record<PowerId, number>;

  const bills: Record<string, BillState> = Object.fromEntries(
    BILLS.map((b) => [b.id, { status: 'pending', lobbyCount: 0 }])
  );

  // Start with a memorable opening crisis
  const openingPool = ['regional_bank_run', 'port_strike', 'tariff_battle_china', 'oil_shock_gulf', 'border_surge'];
  const firstEventId = openingPool[Math.floor(Math.random() * openingPool.length)];

  return {
    phase: 'PLAYING',
    presidentName: trimmedName,
    rivalName,
    party: config.party,
    background: config.background,
    difficulty: config.difficulty,
    termNumber: 1,
    startYear,
    month: 1,
    metrics,
    seats,
    budget: { taxes: 'base', social: 'base', defense: 'base' },
    relations,
    diplomacyCooldowns: {},
    bills,
    stateAdjustments: {},
    stateActionUsedMonth: {},
    executiveUsedThisMonth: [],
    activeSotuId: null,
    pendingSotuYear: null,
    midtermsHeldForTerm: 0,
    usedEventIds: [firstEventId],
    queuedFollowUps: [],
    currentEventId: firstEventId,
    pendingResolution: null,
    pendingElection: null,
    ending: null,
    endingReason: null,
    history: [
      {
        month: 1,
        label: formatShortDate(startYear, 1),
        approval: metrics.approval,
        economy: metrics.economy,
        stability: metrics.stability,
        security: metrics.security,
        debtTrillions: round1(metrics.debtBillions / 1000),
      },
    ],
    chronicle: [
      {
        id: 'inauguration-1',
        month: 1,
        dateLabel: formatMonthDate(startYear, 1),
        kind: 'election',
        headline: `${trimmedName} принёс присягу президента США`,
        detail: `Новая администрация (${PARTY_LABELS[config.party].full}) приступила к работе в Белом доме. Стартовый рейтинг — ${metrics.approval}%.`,
      },
    ],
    lastFlash: null,
    lastBillVote: null,
    activeTab: 'briefing',
  };
}

export function applyEventChoice(state: GameState, choiceIndex: number): GameState {
  if (!state.currentEventId || state.pendingResolution) return state;
  const event = EVENTS_BY_ID[state.currentEventId];
  if (!event) return state;
  const choice = event.choices[choiceIndex];
  if (!choice) return state;

  const cost = choice.capitalCost ?? 0;
  if (state.metrics.capital < cost) return state;

  const mergedDelta: MetricDelta = {
    ...choice.effects,
    capital: (choice.effects.capital ?? 0) - cost,
  };

  const updated = applyDeltaToState(state, mergedDelta);
  const queuedFollowUps = choice.delayedEvent
    ? [
        ...state.queuedFollowUps,
        {
          eventId: choice.delayedEvent.eventId,
          triggerMonth: state.month + choice.delayedEvent.delayMonths,
        },
      ]
    : state.queuedFollowUps;

  return {
    ...state,
    ...updated,
    queuedFollowUps,
    lastFlash: { id: Date.now(), deltas: mergedDelta },
    pendingResolution: {
      source: 'event',
      category: event.category,
      headline: choice.headline,
      subheadline: `Принято решение: ${choice.title}`,
      body: choice.outcome,
      appliedDeltas: mergedDelta,
      delayedWarning: choice.delayedWarning,
    },
    chronicle: appendChronicle(state, 'crisis', choice.headline, choice.outcome),
  };
}

export function applySotuPriority(state: GameState, priorityId: string): GameState {
  const priority = SOTU_PRIORITIES.find((p) => p.id === priorityId);
  if (!priority || !state.pendingSotuYear) return state;

  const updated = applyDeltaToState(state, priority.immediate);
  const headline = `Послание Конгрессу: курс на «${priority.title}»`;

  return {
    ...state,
    ...updated,
    activeSotuId: priority.id,
    pendingSotuYear: null,
    lastFlash: { id: Date.now(), deltas: priority.immediate },
    pendingResolution: {
      source: 'sotu',
      category: 'Ежегодное послание',
      headline,
      subheadline: `Приоритет администрации на ${state.startYear + Math.floor((state.month - 1) / 12)} год`,
      body: `${priority.description} ${priority.effectNote}`,
      appliedDeltas: priority.immediate,
    },
    chronicle: appendChronicle(state, 'executive', headline, priority.effectNote),
  };
}

function buildMidtermResolution(state: GameState): { nextState: GameState } {
  const prevHouseDem = state.seats.houseDem;
  const prevSenateDem = state.seats.senateDem;

  const performance =
    (state.metrics.approval - 51) * 0.85 +
    (state.metrics.economy - 57) * 0.45 +
    (state.metrics.stability - 55) * 0.25;

  // Historical slight headwind for the sitting president's party
  const playerHouseShift = Math.round(performance - 4 + (Math.random() * 8 - 4));
  const playerSenateShift = Math.round(performance / 8 - 0.4 + (Math.random() * 2.2 - 1.1));

  const sign = getPlayerPartySign(state.party);
  const newHouseDem = clamp(prevHouseDem + sign * playerHouseShift, 172, 265);
  const newSenateDem = clamp(prevSenateDem + sign * playerSenateShift, 41, 59);

  const playerHouseNow = state.party === 'dem' ? newHouseDem : 435 - newHouseDem;
  const playerSenateNow = state.party === 'dem' ? newSenateDem : 100 - newSenateDem;

  let summary = '';
  let congressDelta = 0;
  let approvalDelta = 0;

  if (playerHouseNow >= 218 && playerSenateNow >= 51) {
    summary = 'Ваша партия удержала контроль над обеими палатами Конгресса — редкий результат для промежуточных выборов.';
    congressDelta = 8;
    approvalDelta = 3;
  } else if (playerHouseNow >= 218 || playerSenateNow >= 51) {
    summary = 'Конгресс оказался разделён между партиями. Проведение спорных реформ теперь потребует переговоров и компромиссов.';
    congressDelta = -2;
  } else {
    summary = 'Оппозиция получила большинство в обеих палатах. Белый дом ждёт жёсткий контроль бюджета и повышенное политическое давление.';
    congressDelta = -10;
    approvalDelta = -3;
  }

  const midtermData: MidtermResult = {
    prevHouseDem,
    newHouseDem,
    prevSenateDem,
    newSenateDem,
    playerParty: state.party,
    summary,
  };

  const deltas: MetricDelta = { congressSupport: congressDelta, approval: approvalDelta };
  const updated = applyDeltaToState(state, deltas);
  const headline =
    playerHouseNow >= 218 && playerSenateNow >= 51
      ? 'Промежуточные выборы: партия президента сохраняет большинство'
      : playerHouseNow < 218 && playerSenateNow < 51
        ? 'Промежуточные выборы: оппозиция забирает обе палаты Конгресса'
        : 'Промежуточные выборы принесли разделённый Конгресс';

  return {
    nextState: {
      ...state,
      ...updated,
      seats: { houseDem: newHouseDem, senateDem: newSenateDem },
      midtermsHeldForTerm: state.termNumber,
      lastFlash: { id: Date.now(), deltas },
      pendingResolution: {
        source: 'midterms',
        category: 'Промежуточные выборы',
        headline,
        subheadline: `Новое распределение мандатов в Палате представителей и Сенате`,
        body: summary,
        appliedDeltas: deltas,
        midtermData,
      },
      chronicle: appendChronicle(state, 'election', headline, summary),
    },
  };
}

export function computeElectionNight(state: GameState): ElectionOutcome {
  let demElectors = 0;
  let repElectors = 0;
  let weightedMarginSum = 0;
  let totalWeight = 0;

  const states: ElectionStateResult[] = US_STATES.map((s) => {
    const projected = calculateStateMargin(s, state);
    // Modest polling error variance (+/- 1.6 pts) on election night
    const noise = (Math.random() * 3.2 - 1.6);
    const finalMargin = round1(projected + noise === 0 ? 0.1 : projected + noise);
    const winner: Party = finalMargin >= 0 ? 'dem' : 'rep';

    if (winner === 'dem') demElectors += s.electors;
    else repElectors += s.electors;

    weightedMarginSum += finalMargin * s.electors;
    totalWeight += s.electors;

    return {
      fips: s.fips,
      winner,
      margin: finalMargin,
      electors: s.electors,
      wave: s.wave,
    };
  });

  // In a rare 269-269 tie, break via congressional delegation edge
  let winner: Party;
  if (demElectors === repElectors) {
    winner = state.seats.houseDem >= 218 ? 'dem' : 'rep';
  } else {
    winner = demElectors > repElectors ? 'dem' : 'rep';
  }

  const avgMargin = weightedMarginSum / totalWeight;
  const popularDemPct = round1(clamp(49.2 + avgMargin * 0.42, 34, 64));
  const popularRepPct = round1(clamp(98.4 - popularDemPct, 34, 64));

  return {
    year: state.startYear + Math.floor((state.month - 1) / 12),
    rivalName: state.rivalName,
    demElectors,
    repElectors,
    playerElectors: state.party === 'dem' ? demElectors : repElectors,
    rivalElectors: state.party === 'dem' ? repElectors : demElectors,
    winner,
    playerWon: winner === state.party,
    popularDemPct,
    popularRepPct,
    states,
  };
}

function checkEarlyEnding(state: GameState, macro: DerivedMacro): { ending: EndingType; reason: string } | null {
  if (state.metrics.economy <= 4) {
    return {
      ending: 'ECONOMIC_DEFAULT',
      reason: 'Затяжной спад, обвал рынков и массовая безработица вынудили администрацию уйти в отставку под давлением обеих партий.',
    };
  }
  if (state.metrics.debtBillions >= 49000) {
    return {
      ending: 'ECONOMIC_DEFAULT',
      reason: 'Государственный долг превысил критический порог $49 трлн, аукционы казначейских облигаций сорвались, и страна столкнулась с долговым кризисом.',
    };
  }
  if (state.metrics.stability <= 4) {
    return {
      ending: 'STABILITY_COLLAPSE',
      reason: 'Глубокий общественный раскол и непрекращающиеся беспорядки парализовали работу федеральных институтов. Администрация сложила полномочия.',
    };
  }
  if (state.metrics.security <= 4) {
    return {
      ending: 'SECURITY_CRISIS',
      reason: 'Критическое ослабление обороны и доверия союзников привело к тяжёлому стратегическому провалу, стоившему президенту поста.',
    };
  }
  if (macro.impeachmentRisk >= 92 && state.month >= 8) {
    return {
      ending: 'IMPEACHED',
      reason: 'Палата представителей вынесла статьи об импичменте, а Сенат набрал необходимые две трети голосов за отстранение президента от должности.',
    };
  }
  return null;
}

export function advanceMonth(state: GameState): GameState {
  if (state.pendingResolution === null && state.currentEventId !== null) {
    return state;
  }

  const diff = DIFFICULTIES.find((d) => d.id === state.difficulty) ?? DIFFICULTIES[1];
  const macroBefore = computeDerivedMacro(state);

  let approvalDrift = diff.passiveDrift;
  let economyDrift = diff.passiveDrift;
  let stabilityDrift = diff.passiveDrift * 0.5;
  let securityDrift = 0;

  for (const lever of BUDGET_LEVERS) {
    const cfg = lever.levels[state.budget[lever.key]];
    approvalDrift += cfg.approvalDrift;
    economyDrift += cfg.economyDrift;
    stabilityDrift += cfg.stabilityDrift;
    securityDrift += cfg.securityDrift;
  }

  for (const bill of BILLS) {
    if (state.bills[bill.id]?.status === 'passed') {
      approvalDrift += bill.monthly.approval ?? 0;
      economyDrift += bill.monthly.economy ?? 0;
      stabilityDrift += bill.monthly.stability ?? 0;
      securityDrift += bill.monthly.security ?? 0;
    }
  }

  const activeSotu = SOTU_PRIORITIES.find((s) => s.id === state.activeSotuId);
  if (activeSotu) {
    approvalDrift += activeSotu.monthly.approval ?? 0;
    economyDrift += activeSotu.monthly.economy ?? 0;
    stabilityDrift += activeSotu.monthly.stability ?? 0;
    securityDrift += activeSotu.monthly.security ?? 0;
  }

  // Economy & diplomacy gently nudge approval/economy over time
  if (state.metrics.economy >= 65) approvalDrift += 0.35;
  if (state.metrics.economy <= 38) approvalDrift -= 0.65;
  if (macroBefore.inflation >= 5.2) approvalDrift -= 0.5;
  if (state.relations.mideast <= 25) economyDrift -= 0.4;
  if (state.relations.china <= 20) economyDrift -= 0.25;
  if (state.relations.eu <= 32 || state.relations.pacific <= 32) securityDrift -= 0.35;

  const monthlyDebtChange = Math.round(macroBefore.annualDeficitBillions / 12);

  const nextMonth = state.month + 1;
  const termMonth = ((nextMonth - 1) % 48) + 1;

  const roundStochastic = (v: number) => {
    const base = Math.trunc(v);
    const frac = Math.abs(v - base);
    return base + (Math.random() < frac ? Math.sign(v) : 0);
  };

  const nextMetrics: Metrics = {
    approval: clamp(state.metrics.approval + roundStochastic(approvalDrift), 0, 100),
    economy: clamp(state.metrics.economy + roundStochastic(economyDrift), 0, 100),
    stability: clamp(state.metrics.stability + roundStochastic(stabilityDrift), 0, 100),
    security: clamp(state.metrics.security + roundStochastic(securityDrift), 0, 100),
    congressSupport: clamp(
      state.metrics.congressSupport + (state.metrics.approval >= 56 ? 0 : state.metrics.approval <= 36 ? -1 : 0),
      0,
      100
    ),
    debtBillions: Math.max(18000, state.metrics.debtBillions + monthlyDebtChange),
    capital: clamp(state.metrics.capital + macroBefore.capitalRegen, 0, 12),
    scandal: clamp(state.metrics.scandal - 1, 0, 100),
  };

  let progressed: GameState = {
    ...state,
    month: nextMonth,
    metrics: nextMetrics,
    executiveUsedThisMonth: [],
    pendingResolution: null,
    lastBillVote: null,
    history: [
      ...state.history,
      {
        month: nextMonth,
        label: formatShortDate(state.startYear, nextMonth),
        approval: nextMetrics.approval,
        economy: nextMetrics.economy,
        stability: nextMetrics.stability,
        security: nextMetrics.security,
        debtTrillions: round1(nextMetrics.debtBillions / 1000),
      },
    ],
  };

  const macroAfter = computeDerivedMacro(progressed);
  const early = checkEarlyEnding(progressed, macroAfter);
  if (early) {
    return {
      ...progressed,
      phase: 'GAME_OVER',
      ending: early.ending,
      endingReason: early.reason,
      currentEventId: null,
      activeTab: 'briefing',
      chronicle: appendChronicle(progressed, 'election', 'Досрочное завершение полномочий', early.reason),
    };
  }

  // Second term completion (month 96 -> historical graceful completion under 22nd Amendment)
  if (state.termNumber === 2 && nextMonth >= 96) {
    const reason = 'Завершены два полных конституционных срока. Вы передаёте Белый дом преемнику в соответствии с 22-й поправкой.';
    return {
      ...progressed,
      phase: 'GAME_OVER',
      ending: 'SECOND_TERM_COMPLETE',
      endingReason: reason,
      currentEventId: null,
      activeTab: 'briefing',
      chronicle: appendChronicle(progressed, 'election', 'Завершён второй президентский срок', reason),
    };
  }

  // First term Presidential Election Night at Month 47 (November Year 4)
  if (state.termNumber === 1 && termMonth === 47) {
    const outcome = computeElectionNight(progressed);
    return {
      ...progressed,
      phase: 'ELECTION_NIGHT',
      pendingElection: outcome,
      currentEventId: null,
      activeTab: 'briefing',
    };
  }

  // Midterm elections at month 23 of each term (November Year 2)
  if (termMonth === 23 && progressed.midtermsHeldForTerm < progressed.termNumber) {
    const { nextState } = buildMidtermResolution(progressed);
    return {
      ...nextState,
      currentEventId: null,
      activeTab: 'briefing',
    };
  }

  // Annual State of the Union at months 13, 25, 37 (January of Years 2, 3, 4)
  if (termMonth === 13 || termMonth === 25 || termMonth === 37) {
    const yearNum = progressed.startYear + Math.floor((nextMonth - 1) / 12);
    return {
      ...progressed,
      pendingSotuYear: yearNum,
      currentEventId: null,
      activeTab: 'briefing',
    };
  }

  // Select regular or follow-up monthly crisis
  const pick = selectNextEventId(
    nextMonth,
    progressed.usedEventIds,
    progressed.queuedFollowUps,
    progressed.party
  );

  progressed = {
    ...progressed,
    currentEventId: pick.eventId,
    queuedFollowUps: pick.remainingQueue,
    usedEventIds: pick.resetUsed ? [pick.eventId] : [...progressed.usedEventIds, pick.eventId],
  };

  return progressed;
}

export function finalizeElectionNight(state: GameState): GameState {
  if (!state.pendingElection) return state;
  const e = state.pendingElection;
  const ending: EndingType = e.playerWon ? 'REELECTED' : 'LOST_ELECTION';
  const headline = e.playerWon
    ? `${state.presidentName} переизбран на второй срок (${e.playerElectors} выборщиков)`
    : `${e.rivalName} выигрывает президентские выборы (${e.rivalElectors}–${e.playerElectors})`;
  const reason = e.playerWon
    ? `Вы обошли соперника ${e.rivalName}, набрав ${e.playerElectors} из 538 голосов выборщиков, и получили мандат ещё на четыре года.`
    : `Соперник ${e.rivalName} набрал ${e.rivalElectors} голосов выборщиков против ваших ${e.playerElectors}. Администрация готовит мирную передачу власти.`;

  return {
    ...state,
    phase: 'GAME_OVER',
    ending,
    endingReason: reason,
    chronicle: appendChronicle(state, 'election', headline, reason),
  };
}

export function startSecondTerm(state: GameState): GameState {
  const nextMonth = 49;
  const pick = selectNextEventId(nextMonth, state.usedEventIds, state.queuedFollowUps, state.party);
  const boost: MetricDelta = { approval: 4, capital: 4, congressSupport: 3 };
  const updated = applyDeltaToState(state, boost);

  return {
    ...state,
    ...updated,
    phase: 'PLAYING',
    termNumber: 2,
    month: nextMonth,
    ending: null,
    endingReason: null,
    pendingElection: null,
    pendingResolution: null,
    pendingSotuYear: null,
    activeTab: 'briefing',
    currentEventId: pick.eventId,
    usedEventIds: pick.resetUsed ? [pick.eventId] : [...state.usedEventIds, pick.eventId],
    chronicle: appendChronicle(
      { ...state, month: nextMonth },
      'election',
      `Начался второй срок президента ${state.presidentName}`,
      'Вторая инаугурация открывает заключительные четыре года полномочий.'
    ),
  };
}

export function applyExecutiveAction(state: GameState, actionId: string): GameState {
  const action = EXECUTIVE_ACTIONS.find((a) => a.id === actionId);
  if (!action) return state;
  if (state.executiveUsedThisMonth.includes(actionId)) return state;
  if (state.metrics.capital < action.capitalCost) return state;

  const delta: MetricDelta = {
    ...action.effects,
    capital: (action.effects.capital ?? 0) - action.capitalCost,
  };
  const updated = applyDeltaToState(state, delta);

  return {
    ...state,
    ...updated,
    executiveUsedThisMonth: [...state.executiveUsedThisMonth, actionId],
    lastFlash: { id: Date.now(), deltas: delta },
    chronicle: appendChronicle(state, 'executive', action.logHeadline, action.effectsSummary),
  };
}

export function lobbyBill(state: GameState, billId: string): GameState {
  const current = state.bills[billId];
  const cost = getLobbyCost(state);
  if (!current || current.status !== 'pending' || current.lobbyCount >= 3) return state;
  if (state.metrics.capital < cost) return state;

  const bill = BILLS.find((b) => b.id === billId);
  const delta: MetricDelta = { capital: -cost };
  const updated = applyDeltaToState(state, delta);

  return {
    ...state,
    ...updated,
    bills: {
      ...state.bills,
      [billId]: { ...current, lobbyCount: current.lobbyCount + 1 },
    },
    lastFlash: { id: Date.now(), deltas: delta },
    chronicle: bill
      ? appendChronicle(state, 'law', `Проведены переговоры по проекту «${bill.title}»`, `Заручились дополнительными голосами в Конгрессе.`)
      : state.chronicle,
  };
}

export function voteOnBill(state: GameState, billId: string): { nextState: GameState; passed: boolean } {
  const bill = BILLS.find((b) => b.id === billId);
  const current = state.bills[billId];
  if (!bill || !current || current.status !== 'pending') {
    return { nextState: state, passed: false };
  }

  const chance = calculateBillChance(bill, state);
  const roll = Math.random() * 100;
  const passed = roll < chance;

  const marginRatio = clamp((chance - 50) / 50, -0.35, 0.35);
  const houseFor = passed
    ? clamp(Math.round(221 + Math.max(0, marginRatio) * 58 + Math.random() * 14), 218, 315)
    : clamp(Math.round(212 + Math.min(0, marginRatio) * 55 - Math.random() * 16), 145, 217);
  const houseAgainst = 435 - houseFor;

  const senateFor = passed
    ? clamp(Math.round(52 + Math.max(0, marginRatio) * 16 + Math.random() * 5), 51, 74)
    : clamp(Math.round(48 + Math.min(0, marginRatio) * 14 - Math.random() * 5), 34, 49);
  const senateAgainst = 100 - senateFor;

  const delta: MetricDelta = passed
    ? { ...bill.immediate, congressSupport: (bill.immediate.congressSupport ?? 0) + 1 }
    : { approval: -2, congressSupport: -3 };

  const updated = applyDeltaToState(state, delta);
  const headline = passed
    ? `Подписан закон: «${bill.title}»`
    : `Конгресс отклонил проект «${bill.title}»`;
  const detail = `Итоги голосования — Палата представителей: ${houseFor}–${houseAgainst}, Сенат: ${senateFor}–${senateAgainst}.`;

  return {
    passed,
    nextState: {
      ...state,
      ...updated,
      bills: {
        ...state.bills,
        [billId]: {
          ...current,
          status: passed ? 'passed' : 'rejected',
          votedMonth: state.month,
          houseFor,
          houseAgainst,
          senateFor,
          senateAgainst,
        },
      },
      lastFlash: { id: Date.now(), deltas: delta },
      lastBillVote: {
        billId: bill.id,
        title: bill.title,
        passed,
        houseFor,
        houseAgainst,
        senateFor,
        senateAgainst,
      },
      chronicle: appendChronicle(state, 'law', headline, detail),
    },
  };
}

export function setBudgetLever(state: GameState, lever: BudgetLeverKey, level: BudgetLevel): GameState {
  if (state.budget[lever] === level) return state;
  const leverConfig = BUDGET_LEVERS.find((l) => l.key === lever);
  const immediate: MetricDelta = { congressSupport: -1 };
  const updated = applyDeltaToState(state, immediate);

  return {
    ...state,
    ...updated,
    budget: {
      ...state.budget,
      [lever]: level,
    },
    lastFlash: { id: Date.now(), deltas: immediate },
    chronicle: leverConfig
      ? appendChronicle(
          state,
          'executive',
          `Скорректирована статья «${leverConfig.label}»`,
          `Установлен уровень: ${leverConfig.levels[level].label.toLowerCase()}.`
        )
      : state.chronicle,
  };
}

export function applyDiplomaticAction(state: GameState, powerId: PowerId, actionId: string): GameState {
  const power = FOREIGN_POWERS.find((p) => p.id === powerId);
  const action = DIPLOMATIC_ACTIONS.find((a) => a.id === actionId);
  if (!power || !action) return state;
  if (state.metrics.capital < action.capitalCost) return state;

  const key = `${powerId}:${actionId}`;
  const readyAt = state.diplomacyCooldowns[key] ?? 0;
  if (state.month < readyAt) return state;

  const res = action.effects(power);
  const mergedDelta: MetricDelta = {
    ...res.metrics,
    capital: (res.metrics.capital ?? 0) - action.capitalCost,
    relations: {
      ...(res.metrics.relations ?? {}),
      [powerId]: (res.metrics.relations?.[powerId] ?? 0) + res.relationDelta,
    },
  };

  const updated = applyDeltaToState(state, mergedDelta);

  return {
    ...state,
    ...updated,
    diplomacyCooldowns: {
      ...state.diplomacyCooldowns,
      [key]: state.month + action.cooldownMonths,
    },
    lastFlash: { id: Date.now(), deltas: mergedDelta },
    chronicle: appendChronicle(state, 'diplomacy', `${power.name}: ${action.label}`, res.logText),
  };
}

export function applyStateAction(
  state: GameState,
  fips: string,
  actionType: 'visit' | 'grant'
): GameState {
  const info = US_STATES.find((s) => s.fips === fips);
  if (!info) return state;

  const lastUsed = state.stateActionUsedMonth[fips] ?? -99;
  if (state.month - lastUsed < 2) return state;

  const cost = actionType === 'visit' ? 2 : 1;
  if (state.metrics.capital < cost) return state;

  const sign = getPlayerPartySign(state.party);
  const shift = actionType === 'visit' ? 2.4 : 1.7;
  const delta: MetricDelta =
    actionType === 'visit'
      ? { capital: -cost, approval: 1 }
      : { capital: -cost, debtBillions: 18 };

  const updated = applyDeltaToState(state, delta);
  updated.stateAdjustments[fips] = round1(clamp((updated.stateAdjustments[fips] ?? 0) + sign * shift, -12, 12));

  const headline =
    actionType === 'visit'
      ? `Рабочий визит в штат ${info.nameRu}`
      : `Федеральный грант для штата ${info.nameRu}`;
  const detail =
    actionType === 'visit'
      ? `Встречи с избирателями и выступление укрепили позиции партии (+${shift}%).`
      : `Выделено $18 млрд на региональные проекты развития (+${shift}% к поддержке в штате).`;

  return {
    ...state,
    ...updated,
    stateActionUsedMonth: {
      ...state.stateActionUsedMonth,
      [fips]: state.month,
    },
    lastFlash: { id: Date.now(), deltas: delta },
    chronicle: appendChronicle(state, 'executive', headline, detail),
  };
}

export interface LegacyVerdict {
  rankTitle: string;
  summary: string;
  passedLawsCount: number;
  avgApproval: number;
  debtChangeBillions: number;
  highlights: string[];
}

export function evaluateLegacy(state: GameState): LegacyVerdict {
  const passedLaws = BILLS.filter((b) => state.bills[b.id]?.status === 'passed');
  const avgApproval = Math.round(
    state.history.reduce((sum, h) => sum + h.approval, 0) / Math.max(1, state.history.length)
  );
  const initialDebt = state.history[0] ? Math.round(state.history[0].debtTrillions * 1000) : 36200;
  const debtChangeBillions = state.metrics.debtBillions - initialDebt;

  let score =
    avgApproval * 0.65 +
    state.metrics.economy * 0.45 +
    state.metrics.stability * 0.35 +
    state.metrics.security * 0.35 +
    passedLaws.length * 4;

  if (state.ending === 'REELECTED') score += 22;
  if (state.ending === 'SECOND_TERM_COMPLETE') score += 35;
  if (state.ending === 'IMPEACHED' || state.ending === 'ECONOMIC_DEFAULT' || state.ending === 'STABILITY_COLLAPSE' || state.ending === 'SECURITY_CRISIS') {
    score -= 40;
  }

  let rankTitle = 'Прагматичный курс';
  if (score >= 148) rankTitle = 'Выдающееся президентство';
  else if (score >= 122) rankTitle = 'Сильный государственный лидер';
  else if (score >= 96) rankTitle = 'Прагматичная администрация';
  else if (score >= 70) rankTitle = 'Противоречивый срок';
  else rankTitle = 'Кризисная администрация';

  const highlights: string[] = [];
  if (state.metrics.economy >= 66) highlights.push('Устойчивый рост экономики и высокая занятость.');
  else if (state.metrics.economy <= 40) highlights.push('Экономические трудности осложнили работу всего срока.');

  if (passedLaws.length >= 6) highlights.push(`Насыщенная законодательная повестка — подписано ${passedLaws.length} законов.`);
  else if (passedLaws.length === 0) highlights.push('Администрации не удалось провести ни одного крупного закона через Конгресс.');

  if (debtChangeBillions <= 3500) highlights.push('Удалось удержать рост федерального долга в умеренных границах.');
  else if (debtChangeBillions >= 8000) highlights.push('Стремительное расширение госдолга стало главной претензией историков.');

  const allyAvg = Math.round((state.relations.eu + state.relations.pacific + state.relations.neighbors) / 3);
  if (allyAvg >= 75) highlights.push('Прочная координация с ключевыми союзниками в Европе, Азии и Америке.');
  else if (allyAvg <= 48) highlights.push('Отношения с традиционными союзниками заметно охладились.');

  if (highlights.length === 0) {
    highlights.push('Сдержанный баланс между внутренними реформами и внешними вызовами.');
  }

  const summary =
    state.endingReason ??
    'Историки ещё долго будут спорить о цене принятых компромиссов и долгосрочном эффекте реформ.';

  return {
    rankTitle,
    summary,
    passedLawsCount: passedLaws.length,
    avgApproval,
    debtChangeBillions,
    highlights,
  };
}

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed.month !== 'number' || !parsed.metrics) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSavedGame(): void {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadRecords(): CareerRecords {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return DEFAULT_RECORDS;
    return { ...DEFAULT_RECORDS, ...(JSON.parse(raw) as Partial<CareerRecords>) };
  } catch {
    return DEFAULT_RECORDS;
  }
}

export function recordCompletedRun(state: GameState): CareerRecords {
  const prev = loadRecords();
  const electors = state.pendingElection?.playerElectors ?? 0;
  const maxApproval = state.history.reduce((m, h) => Math.max(m, h.approval), state.metrics.approval);
  const won = state.ending === 'REELECTED' || state.ending === 'SECOND_TERM_COMPLETE';

  const next: CareerRecords = {
    gamesCompleted: prev.gamesCompleted + 1,
    electionsWon: prev.electionsWon + (won ? 1 : 0),
    bestElectors: Math.max(prev.bestElectors, electors),
    bestApproval: Math.max(prev.bestApproval, maxApproval),
    lastPresident: state.presidentName,
  };
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
