export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'ELECTION_NIGHT' | 'GAME_OVER';

export type ActiveTab = 'briefing' | 'congress' | 'map' | 'diplomacy' | 'chronicle';

export type Party = 'dem' | 'rep';

export type BackgroundId = 'governor' | 'senator' | 'economist';

export type DifficultyId = 'calm' | 'realistic' | 'crisis';

export type MediaDomain = 'hero' | 'economy' | 'capitol' | 'diplomacy' | 'security' | 'campaign';

export type EventCategory = 'Экономика' | 'Внутренняя политика' | 'Дипломатия' | 'Безопасность' | 'Общество' | 'Кампания';

export type AdvisorId = 'chief' | 'treasury' | 'defense' | 'state';

export type PowerId = 'eu' | 'china' | 'russia' | 'pacific' | 'mideast' | 'neighbors';

export type BudgetLevel = 'low' | 'base' | 'high';

export type BudgetLeverKey = 'taxes' | 'social' | 'defense';

export type MapMode = 'projection' | 'battleground' | 'approval';

export type EndingType =
  | 'REELECTED'
  | 'SECOND_TERM_COMPLETE'
  | 'LOST_ELECTION'
  | 'IMPEACHED'
  | 'ECONOMIC_DEFAULT'
  | 'STABILITY_COLLAPSE'
  | 'SECURITY_CRISIS';

export interface Metrics {
  approval: number;         // 0..100
  economy: number;          // 0..100
  stability: number;        // 0..100
  security: number;         // 0..100
  congressSupport: number;  // 0..100
  debtBillions: number;     // e.g. 36200 ($36.2 трлн)
  capital: number;          // 0..12
  scandal: number;          // 0..100 (internal pressure driving impeachment risk)
}

export interface MetricDelta {
  approval?: number;
  economy?: number;
  stability?: number;
  security?: number;
  congressSupport?: number;
  debtBillions?: number;
  capital?: number;
  scandal?: number;
  relations?: Partial<Record<PowerId, number>>;
  regionalSwing?: Partial<Record<StateRegion, number>>; // + benefits player party
}

export type StateRegion =
  | 'Северо-Восток'
  | 'Юг'
  | 'Средний Запад'
  | 'Горные штаты'
  | 'Тихий океан';

export interface USStateInfo {
  fips: string;
  code: string;
  nameRu: string;
  electors: number;
  region: StateRegion;
  baseLean: number;         // + Dem advantage, - Rep advantage (percentage points)
  econWeight: number;       // sensitivity to economy index
  securityWeight: number;   // sensitivity to security index
  socialWeight: number;     // sensitivity to social stability / policies
  keyIssue: string;
  wave: number;             // 1..5 for Election Night reveal
}

export interface Advisor {
  id: AdvisorId;
  name: string;
  role: string;
  specialty: string;
}

export interface AdvisorOpinion {
  advisorId: AdvisorId;
  choiceIndex: number;
  quote: string;
}

export interface EventHint {
  label: string;
  direction: 'up' | 'down' | 'mixed';
}

export interface DelayedEventRef {
  eventId: string;
  delayMonths: number;
}

export interface EventChoice {
  id: string;
  title: string;
  description: string;
  capitalCost?: number;
  hints: EventHint[];
  effects: MetricDelta;
  headline: string;
  outcome: string;
  delayedEvent?: DelayedEventRef;
  delayedWarning?: string;
}

export interface GameEvent {
  id: string;
  category: EventCategory;
  media: Exclude<MediaDomain, 'hero'>;
  title: string;
  subtitle: string;
  body: string[];
  urgency?: 'Плановый' | 'Важно' | 'Срочно';
  isFollowUp?: boolean;
  minMonth?: number;
  maxMonth?: number;
  partyOnly?: Party;
  advisors: AdvisorOpinion[];
  choices: EventChoice[];
}

export type BillStatus = 'pending' | 'passed' | 'rejected';

export interface Bill {
  id: string;
  code: string;
  title: string;
  category: 'Экономика' | 'Налоги' | 'Социальная сфера' | 'Оборона' | 'Технологии' | 'Энергетика';
  summary: string;
  ideology: 'dem' | 'rep' | 'bipartisan';
  difficultyMod: number; // baseline passage difficulty adjustment
  immediate: MetricDelta;
  monthly: Partial<Pick<Metrics, 'approval' | 'economy' | 'stability' | 'security' | 'debtBillions'>>;
}

export interface BillState {
  status: BillStatus;
  lobbyCount: number;
  votedMonth?: number;
  houseFor?: number;
  houseAgainst?: number;
  senateFor?: number;
  senateAgainst?: number;
}

export interface ForeignPower {
  id: PowerId;
  name: string;
  regionLabel: string;
  type: 'ally' | 'rival' | 'complex';
  tradeNote: string;
  summary: string;
  initialRelation: number;
}

export interface DiplomaticAction {
  id: 'summit' | 'trade' | 'pressure' | 'drills';
  label: string;
  description: string;
  capitalCost: number;
  cooldownMonths: number;
  forTypes: Array<ForeignPower['type']>;
  effects: (power: ForeignPower) => {
    relationDelta: number;
    metrics: MetricDelta;
    logText: string;
  };
}

export interface ExecutiveAction {
  id: string;
  title: string;
  description: string;
  capitalCost: number;
  effectsSummary: string;
  effects: MetricDelta;
  logHeadline: string;
}

export interface SotuPriority {
  id: string;
  title: string;
  description: string;
  immediate: MetricDelta;
  monthly: Partial<Pick<Metrics, 'approval' | 'economy' | 'stability' | 'security' | 'debtBillions'>>;
  effectNote: string;
}

export interface PendingResolution {
  source: 'event' | 'sotu' | 'midterms';
  category: string;
  headline: string;
  subheadline: string;
  body: string;
  appliedDeltas: MetricDelta;
  delayedWarning?: string;
  midtermData?: MidtermResult;
}

export interface MidtermResult {
  prevHouseDem: number;
  newHouseDem: number;
  prevSenateDem: number;
  newSenateDem: number;
  playerParty: Party;
  summary: string;
}

export interface HistoryPoint {
  month: number;
  label: string;
  approval: number;
  economy: number;
  stability: number;
  security: number;
  debtTrillions: number;
}

export type ChronicleKind = 'crisis' | 'law' | 'diplomacy' | 'executive' | 'election';

export interface ChronicleEntry {
  id: string;
  month: number;
  dateLabel: string;
  kind: ChronicleKind;
  headline: string;
  detail: string;
}

export interface CongressSeats {
  houseDem: number;  // out of 435
  senateDem: number; // out of 100
}

export interface BudgetPolicy {
  taxes: BudgetLevel;
  social: BudgetLevel;
  defense: BudgetLevel;
}

export interface ElectionStateResult {
  fips: string;
  winner: Party;
  margin: number; // + Dem, - Rep
  electors: number;
  wave: number;
}

export interface ElectionOutcome {
  year: number;
  rivalName: string;
  demElectors: number;
  repElectors: number;
  playerElectors: number;
  rivalElectors: number;
  winner: Party;
  playerWon: boolean;
  popularDemPct: number;
  popularRepPct: number;
  states: ElectionStateResult[];
}

export interface SetupConfig {
  presidentName: string;
  party: Party;
  background: BackgroundId;
  difficulty: DifficultyId;
}

export interface QueuedFollowUp {
  eventId: string;
  triggerMonth: number;
}

export interface LastDeltaFlash {
  id: number;
  deltas: MetricDelta;
}

export interface LastBillVote {
  billId: string;
  title: string;
  passed: boolean;
  houseFor: number;
  houseAgainst: number;
  senateFor: number;
  senateAgainst: number;
}

export interface GameState {
  phase: GamePhase;
  presidentName: string;
  rivalName: string;
  party: Party;
  background: BackgroundId;
  difficulty: DifficultyId;
  termNumber: 1 | 2;
  startYear: number;
  month: number; // 1..48 in term 1, 49..96 in term 2
  metrics: Metrics;
  seats: CongressSeats;
  budget: BudgetPolicy;
  relations: Record<PowerId, number>;
  diplomacyCooldowns: Record<string, number>; // `${powerId}:${actionId}` -> readyAtMonth
  bills: Record<string, BillState>;
  stateAdjustments: Record<string, number>; // fips -> manual margin shift (+ Dem, - Rep)
  stateActionUsedMonth: Record<string, number>; // fips -> last action month
  executiveUsedThisMonth: string[];
  activeSotuId: string | null;
  pendingSotuYear: number | null;
  midtermsHeldForTerm: number;
  usedEventIds: string[];
  queuedFollowUps: QueuedFollowUp[];
  currentEventId: string | null;
  pendingResolution: PendingResolution | null;
  pendingElection: ElectionOutcome | null;
  ending: EndingType | null;
  endingReason: string | null;
  history: HistoryPoint[];
  chronicle: ChronicleEntry[];
  lastFlash: LastDeltaFlash | null;
  lastBillVote: LastBillVote | null;
  activeTab: ActiveTab;
}

export interface CareerRecords {
  gamesCompleted: number;
  electionsWon: number;
  bestElectors: number;
  bestApproval: number;
  lastPresident?: string;
}

export interface DerivedMacro {
  gdpGrowth: number;
  inflation: number;
  unemployment: number;
  annualDeficitBillions: number; // positive = deficit, negative = surplus
  impeachmentRisk: number;       // 0..100
  capitalRegen: number;
}
