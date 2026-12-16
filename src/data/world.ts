import type {
  Advisor,
  AdvisorId,
  BackgroundId,
  BudgetLevel,
  BudgetLeverKey,
  DifficultyId,
  DiplomaticAction,
  ExecutiveAction,
  ForeignPower,
  Party,
  SotuPriority,
} from '../types/game';

export const CANDIDATE_NAMES: string[] = [
  'Эдвард Картер',
  'Кэтрин Морган',
  'Дэвид Уоллес',
  'Ханна Коллинз',
  'Томас Грант',
  'Клэр Беннетт',
  'Роберт Хэйс',
  'Элеонора Фостер',
];

export const RIVAL_NAMES: Record<Party, string[]> = {
  // Opponent when player is Democratic
  dem: ['Ричард Мерсер', 'Виктория Холл', 'Джеймс Каллахан', 'Марта Прайс'],
  // Opponent when player is Republican
  rep: ['Джонатан Рид', 'София Лоуренс', 'Майкл Эванс', 'Ребекка Шоу'],
};

export interface BackgroundOption {
  id: BackgroundId;
  title: string;
  subtitle: string;
  bonusText: string;
  mods: {
    approval: number;
    economy: number;
    congressSupport: number;
    capital: number;
    lobbyDiscount?: boolean;
  };
}

export const BACKGROUNDS: BackgroundOption[] = [
  {
    id: 'governor',
    title: 'Губернатор',
    subtitle: 'Опыт управления крупным штатом',
    bonusText: '+5% к рейтингу · +2 полит. капитала',
    mods: { approval: 5, economy: 0, congressSupport: 0, capital: 2 },
  },
  {
    id: 'senator',
    title: 'Сенатор',
    subtitle: 'Два десятилетия в Конгрессе',
    bonusText: '+10 к поддержке Конгресса · дешевле лоббирование',
    mods: { approval: 0, economy: 0, congressSupport: 10, capital: 1, lobbyDiscount: true },
  },
  {
    id: 'economist',
    title: 'Экономист',
    subtitle: 'Бывший глава казначейства',
    bonusText: '+7 к экономике · меньше стартовый дефицит',
    mods: { approval: -1, economy: 7, congressSupport: 2, capital: 0 },
  },
];

export interface DifficultyOption {
  id: DifficultyId;
  title: string;
  note: string;
  startingOffset: number;
  passiveDrift: number;
  debtMultiplier: number;
}

export const DIFFICULTIES: DifficultyOption[] = [
  {
    id: 'calm',
    title: 'Спокойная',
    note: 'Устойчивые рынки и запас времени на реформы',
    startingOffset: 6,
    passiveDrift: 0.15,
    debtMultiplier: 0.85,
  },
  {
    id: 'realistic',
    title: 'Реалистичная',
    note: 'Хрупкое большинство и жёсткая цена ошибок',
    startingOffset: 0,
    passiveDrift: -0.08,
    debtMultiplier: 1.0,
  },
  {
    id: 'crisis',
    title: 'Кризисная',
    note: 'Напряжённый бюджет, скептичный Конгресс и риски',
    startingOffset: -7,
    passiveDrift: -0.25,
    debtMultiplier: 1.2,
  },
];

export const ADVISORS: Record<AdvisorId, Advisor> = {
  chief: {
    id: 'chief',
    name: 'Маргарет Чен',
    role: 'Глава аппарата',
    specialty: 'Конгресс и общественное мнение',
  },
  treasury: {
    id: 'treasury',
    name: 'Артур Рейнольдс',
    role: 'Министр финансов',
    specialty: 'Экономика, рынки и госдолг',
  },
  defense: {
    id: 'defense',
    name: 'Виктор Хейз',
    role: 'Советник по нацбезопасности',
    specialty: 'Оборона, разведка и сдерживание',
  },
  state: {
    id: 'state',
    name: 'Елена Васкес',
    role: 'Государственный секретарь',
    specialty: 'Союзники, торговля и переговоры',
  },
};

export const FOREIGN_POWERS: ForeignPower[] = [
  {
    id: 'eu',
    name: 'Европейский союз',
    regionLabel: 'Европа · НАТО',
    type: 'ally',
    tradeNote: 'Товарооборот $1.3 трлн/год',
    summary: 'Ключевой торговый и военно-политический союзник. Чувствителен к пошлинам, климатическим нормам и гарантиям безопасности.',
    initialRelation: 74,
  },
  {
    id: 'china',
    name: 'Китай',
    regionLabel: 'Восточная Азия',
    type: 'rival',
    tradeNote: 'Товарооборот $610 млрд/год',
    summary: 'Главный технологический и экономический соперник. Жёсткая конкуренция за полупроводники, сырьё и влияние в Тихом океане.',
    initialRelation: 36,
  },
  {
    id: 'russia',
    name: 'Россия',
    regionLabel: 'Евразия',
    type: 'rival',
    tradeNote: 'Ограниченный режим торговли',
    summary: 'Ядерная держава с высокой напряжённостью по вопросам европейской архитектуры безопасности, Арктики и контроля над вооружениями.',
    initialRelation: 24,
  },
  {
    id: 'pacific',
    name: 'Япония и Южная Корея',
    regionLabel: 'Индо-Тихоокеанский регион',
    type: 'ally',
    tradeNote: 'Товарооборот $430 млрд/год',
    summary: 'Опорные союзники в Азии и крупнейшие инвесторы в американские заводы микроэлектроники и аккумуляторов.',
    initialRelation: 78,
  },
  {
    id: 'mideast',
    name: 'Ближний Восток',
    regionLabel: 'Персидский залив и Левант',
    type: 'complex',
    tradeNote: 'Ключевой энергокоридор',
    summary: 'Сложный узел из союзных обязательств, морских путей и мировых цен на нефть. Эскалация быстро отражается на инфляции в США.',
    initialRelation: 51,
  },
  {
    id: 'neighbors',
    name: 'Канада и Мексика',
    regionLabel: 'Северная Америка',
    type: 'ally',
    tradeNote: 'Товарооборот $1.6 трлн/год',
    summary: 'Ближайшие партнёры по континентальным цепочкам поставок, энергетике и пограничному сотрудничеству.',
    initialRelation: 72,
  },
];

export const DIPLOMATIC_ACTIONS: DiplomaticAction[] = [
  {
    id: 'summit',
    label: 'Саммит',
    description: 'Личные переговоры и разрядка напряжённости',
    capitalCost: 2,
    cooldownMonths: 3,
    forTypes: ['ally', 'rival', 'complex'],
    effects: (power) => ({
      relationDelta: power.type === 'rival' ? 8 : 7,
      metrics: {
        approval: power.type === 'rival' ? 1 : 2,
        stability: 1,
        security: 1,
      },
      logText: `Проведены переговоры на высшем уровне (${power.name}). Тон двустороннего диалога заметно смягчился.`,
    }),
  },
  {
    id: 'trade',
    label: 'Торговый пакет',
    description: 'Смягчение барьеров и поддержка совместных инвестиций',
    capitalCost: 2,
    cooldownMonths: 4,
    forTypes: ['ally', 'rival', 'complex'],
    effects: (power) => ({
      relationDelta: 6,
      metrics: {
        economy: power.id === 'neighbors' || power.id === 'eu' || power.id === 'china' ? 3 : 2,
        approval: power.type === 'rival' ? -2 : 1,
        congressSupport: power.type === 'rival' ? -2 : 1,
      },
      logText: `Подписано отраслевое торговое соглашение (${power.name}). Деловой сектор отметил снижение издержек.`,
    }),
  },
  {
    id: 'drills',
    label: 'Совместные учения',
    description: 'Укрепление военного сдерживания и координации',
    capitalCost: 2,
    cooldownMonths: 4,
    forTypes: ['ally'],
    effects: (power) => ({
      relationDelta: 5,
      metrics: {
        security: 4,
        debtBillions: 12,
        relations:
          power.id === 'eu'
            ? { russia: -3 }
            : power.id === 'pacific'
              ? { china: -3 }
              : undefined,
      },
      logText: `Завершены крупные совместные учения с союзниками (${power.name}), подтвердившие оборонные гарантии США.`,
    }),
  },
  {
    id: 'pressure',
    label: 'Давление и санкции',
    description: 'Точечные ограничения и демонстрация твёрдости',
    capitalCost: 1,
    cooldownMonths: 3,
    forTypes: ['rival', 'complex'],
    effects: (power) => ({
      relationDelta: -10,
      metrics: {
        security: 2,
        approval: 2,
        congressSupport: 3,
        economy: power.id === 'china' || power.id === 'mideast' ? -2 : -1,
      },
      logText: `Введены новые экспортные и финансовые ограничения (${power.name}). В Конгрессе шаг получил поддержку.`,
    }),
  },
];

export const EXECUTIVE_ACTIONS: ExecutiveAction[] = [
  {
    id: 'address',
    title: 'Обращение к нации',
    description: 'Прямой вечерний эфир из Овального кабинета с разъяснением курса.',
    capitalCost: 2,
    effectsSummary: 'Рейтинг +3% · Стабильность +2',
    effects: { approval: 3, stability: 2 },
    logHeadline: 'Президент обратился к гражданам в прямом эфире',
  },
  {
    id: 'hill_meeting',
    title: 'Встреча с лидерами фракций',
    description: 'Закрытые консультации со спикером Палаты и руководством Сената.',
    capitalCost: 2,
    effectsSummary: 'Конгресс +5 · Скандальность −3',
    effects: { congressSupport: 5, scandal: -3 },
    logHeadline: 'В Белом доме прошли закрытые переговоры с Конгрессом',
  },
  {
    id: 'audit',
    title: 'Аудит федеральных трат',
    description: 'Сокращение второстепенных контрактов и временный мораторий на закупки.',
    capitalCost: 2,
    effectsSummary: 'Госдолг −$65 млрд · Экономика +1 · Рейтинг −1%',
    effects: { debtBillions: -65, economy: 1, approval: -1 },
    logHeadline: 'Белый дом утвердил сокращение избыточных госконтрактов',
  },
  {
    id: 'nsc_review',
    title: 'Проверка систем безопасности',
    description: 'Усиление киберзащиты федеральных ведомств и резервных сетей.',
    capitalCost: 2,
    effectsSummary: 'Безопасность +4 · Госдолг +$18 млрд',
    effects: { security: 4, debtBillions: 18 },
    logHeadline: 'Совет нацбезопасности обновил протоколы защиты инфраструктуры',
  },
];

export const SOTU_PRIORITIES: SotuPriority[] = [
  {
    id: 'sotu_growth',
    title: 'Новая индустриализация',
    description: 'Ставка на производство, частные инвестиции, ускорение разрешений и поддержку рабочих мест в промышленных штатах.',
    immediate: { approval: 2, economy: 2, regionalSwing: { 'Средний Запад': 1.4 } },
    monthly: { economy: 0.45, debtBillions: 8 },
    effectNote: 'В течение года: ускорение роста экономики, бонус на Среднем Западе, умеренный рост расходов.',
  },
  {
    id: 'sotu_fiscal',
    title: 'Финансовая дисциплина',
    description: 'Жёсткий контроль над федеральным дефицитом, успокоение рынка облигаций и сдерживание инфляции.',
    immediate: { congressSupport: 4, approval: -1 },
    monthly: { economy: 0.2, debtBillions: -22 },
    effectNote: 'В течение года: заметное снижение дефицита и рост доверия умеренных законодателей.',
  },
  {
    id: 'sotu_unity',
    title: 'Социальный договор',
    description: 'Адресная поддержка семей, медицины и общественных программ для снижения поляризации в стране.',
    immediate: { approval: 3, stability: 3 },
    monthly: { stability: 0.45, approval: 0.2, debtBillions: 16 },
    effectNote: 'В течение года: укрепление стабильности и рейтинга ценой увеличения расходов бюджета.',
  },
  {
    id: 'sotu_shield',
    title: 'Сила и сдерживание',
    description: 'Обновление флота, киберкомандования и союзнических обязательств в Европе и Тихом океане.',
    immediate: { security: 3, congressSupport: 2 },
    monthly: { security: 0.45, debtBillions: 14 },
    effectNote: 'В течение года: усиление национальной безопасности и прочности позиций на переговорах.',
  },
];

export interface BudgetLeverConfig {
  key: BudgetLeverKey;
  label: string;
  description: string;
  levels: Record<
    BudgetLevel,
    {
      label: string;
      annualDeficitImpact: number; // billions/year (+ increases deficit)
      economyDrift: number;
      stabilityDrift: number;
      securityDrift: number;
      approvalDrift: number;
    }
  >;
}

export const BUDGET_LEVERS: BudgetLeverConfig[] = [
  {
    key: 'taxes',
    label: 'Налоговая ставка',
    description: 'Общий уровень федеральных подоходных и корпоративных сборов.',
    levels: {
      low: {
        label: 'Сниженная',
        annualDeficitImpact: 420,
        economyDrift: 0.35,
        stabilityDrift: -0.05,
        securityDrift: 0,
        approvalDrift: 0.12,
      },
      base: {
        label: 'Базовая',
        annualDeficitImpact: 0,
        economyDrift: 0,
        stabilityDrift: 0,
        securityDrift: 0,
        approvalDrift: 0,
      },
      high: {
        label: 'Повышенная',
        annualDeficitImpact: -410,
        economyDrift: -0.32,
        stabilityDrift: 0.08,
        securityDrift: 0,
        approvalDrift: -0.22,
      },
    },
  },
  {
    key: 'social',
    label: 'Социальные программы',
    description: 'Финансирование медицины, образования и адресных выплат.',
    levels: {
      low: {
        label: 'Сжатые',
        annualDeficitImpact: -360,
        economyDrift: -0.08,
        stabilityDrift: -0.38,
        securityDrift: 0,
        approvalDrift: -0.25,
      },
      base: {
        label: 'Базовые',
        annualDeficitImpact: 0,
        economyDrift: 0,
        stabilityDrift: 0,
        securityDrift: 0,
        approvalDrift: 0,
      },
      high: {
        label: 'Расширенные',
        annualDeficitImpact: 390,
        economyDrift: 0.06,
        stabilityDrift: 0.35,
        securityDrift: 0,
        approvalDrift: 0.2,
      },
    },
  },
  {
    key: 'defense',
    label: 'Оборонные расходы',
    description: 'Бюджет Пентагона, разведсообщества и модернизации флота.',
    levels: {
      low: {
        label: 'Сниженные',
        annualDeficitImpact: -240,
        economyDrift: 0.08,
        stabilityDrift: 0.05,
        securityDrift: -0.4,
        approvalDrift: -0.08,
      },
      base: {
        label: 'Базовые',
        annualDeficitImpact: 0,
        economyDrift: 0,
        stabilityDrift: 0,
        securityDrift: 0,
        approvalDrift: 0,
      },
      high: {
        label: 'Повышенные',
        annualDeficitImpact: 270,
        economyDrift: 0.08,
        stabilityDrift: 0,
        securityDrift: 0.4,
        approvalDrift: 0.05,
      },
    },
  },
];

export const MONTHS_RU = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

export const MONTHS_SHORT_RU = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

export const PARTY_LABELS: Record<Party, { full: string; short: string; plural: string }> = {
  dem: { full: 'Демократическая партия', short: 'Дем.', plural: 'Демократы' },
  rep: { full: 'Республиканская партия', short: 'Респ.', plural: 'Республиканцы' },
};
