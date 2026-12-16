import type { USStateInfo } from '../types/game';

/**
 * All 50 U.S. states plus the District of Columbia (total = 538 electors).
 * baseLean: positive favors Democratic Party, negative favors Republican Party (percentage points).
 */
export const US_STATES: USStateInfo[] = [
  { fips: '01', code: 'AL', nameRu: 'Алабама', electors: 9, region: 'Юг', baseLean: -24, econWeight: 0.9, securityWeight: 1.2, socialWeight: 0.7, keyIssue: 'Промышленность и оборонные заказы', wave: 1 },
  { fips: '02', code: 'AK', nameRu: 'Аляска', electors: 3, region: 'Тихий океан', baseLean: -10, econWeight: 1.0, securityWeight: 1.2, socialWeight: 0.5, keyIssue: 'Энергетика и арктическая безопасность', wave: 5 },
  { fips: '04', code: 'AZ', nameRu: 'Аризона', electors: 11, region: 'Горные штаты', baseLean: -1.5, econWeight: 1.2, securityWeight: 1.3, socialWeight: 1.0, keyIssue: 'Граница, вода и микроэлектроника', wave: 5 },
  { fips: '05', code: 'AR', nameRu: 'Арканзас', electors: 6, region: 'Юг', baseLean: -26, econWeight: 0.9, securityWeight: 1.0, socialWeight: 0.6, keyIssue: 'Сельское хозяйство и торговля', wave: 2 },
  { fips: '06', code: 'CA', nameRu: 'Калифорния', electors: 54, region: 'Тихий океан', baseLean: 24, econWeight: 1.0, securityWeight: 0.7, socialWeight: 1.3, keyIssue: 'Технологии, жильё и климат', wave: 4 },
  { fips: '08', code: 'CO', nameRu: 'Колорадо', electors: 10, region: 'Горные штаты', baseLean: 11, econWeight: 1.0, securityWeight: 0.8, socialWeight: 1.1, keyIssue: 'Стоимость жизни и чистая энергетика', wave: 4 },
  { fips: '09', code: 'CT', nameRu: 'Коннектикут', electors: 7, region: 'Северо-Восток', baseLean: 16, econWeight: 1.0, securityWeight: 0.8, socialWeight: 1.1, keyIssue: 'Финансовый сектор и налоги', wave: 1 },
  { fips: '10', code: 'DE', nameRu: 'Делавэр', electors: 3, region: 'Северо-Восток', baseLean: 15, econWeight: 1.0, securityWeight: 0.8, socialWeight: 1.0, keyIssue: 'Корпоративное право и инфраструктура', wave: 1 },
  { fips: '11', code: 'DC', nameRu: 'Округ Колумбия', electors: 3, region: 'Северо-Восток', baseLean: 78, econWeight: 0.6, securityWeight: 0.8, socialWeight: 1.3, keyIssue: 'Федеральное управление и госслужба', wave: 1 },
  { fips: '12', code: 'FL', nameRu: 'Флорида', electors: 30, region: 'Юг', baseLean: -7.5, econWeight: 1.1, securityWeight: 1.1, socialWeight: 0.9, keyIssue: 'Инфляция, страхование и пенсии', wave: 2 },
  { fips: '13', code: 'GA', nameRu: 'Джорджия', electors: 16, region: 'Юг', baseLean: -1.0, econWeight: 1.2, securityWeight: 1.0, socialWeight: 1.1, keyIssue: 'Рабочие места и стоимость жилья', wave: 5 },
  { fips: '15', code: 'HI', nameRu: 'Гавайи', electors: 4, region: 'Тихий океан', baseLean: 25, econWeight: 0.9, securityWeight: 1.1, socialWeight: 1.1, keyIssue: 'Тихоокеанская безопасность и туризм', wave: 4 },
  { fips: '16', code: 'ID', nameRu: 'Айдахо', electors: 4, region: 'Горные штаты', baseLean: -30, econWeight: 0.9, securityWeight: 1.0, socialWeight: 0.6, keyIssue: 'Рост городов и аграрный экспорт', wave: 4 },
  { fips: '17', code: 'IL', nameRu: 'Иллинойс', electors: 19, region: 'Средний Запад', baseLean: 13, econWeight: 1.1, securityWeight: 0.8, socialWeight: 1.1, keyIssue: 'Логистика, промышленность и бюджет', wave: 2 },
  { fips: '18', code: 'IN', nameRu: 'Индиана', electors: 11, region: 'Средний Запад', baseLean: -17, econWeight: 1.1, securityWeight: 0.9, socialWeight: 0.7, keyIssue: 'Автопром и торговые пошлины', wave: 1 },
  { fips: '19', code: 'IA', nameRu: 'Айова', electors: 6, region: 'Средний Запад', baseLean: -10, econWeight: 1.3, securityWeight: 0.8, socialWeight: 0.8, keyIssue: 'Экспорт зерна и субсидии фермерам', wave: 3 },
  { fips: '20', code: 'KS', nameRu: 'Канзас', electors: 6, region: 'Средний Запад', baseLean: -15, econWeight: 1.1, securityWeight: 0.9, socialWeight: 0.8, keyIssue: 'Авиастроение и сельское хозяйство', wave: 3 },
  { fips: '21', code: 'KY', nameRu: 'Кентукки', electors: 8, region: 'Юг', baseLean: -26, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.6, keyIssue: 'Энергетика и логистические узлы', wave: 1 },
  { fips: '22', code: 'LA', nameRu: 'Луизиана', electors: 8, region: 'Юг', baseLean: -19, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.7, keyIssue: 'Нефтегазовый экспорт и порты', wave: 2 },
  { fips: '23', code: 'ME', nameRu: 'Мэн', electors: 4, region: 'Северо-Восток', baseLean: 6.5, econWeight: 1.1, securityWeight: 0.8, socialWeight: 1.1, keyIssue: 'Малый бизнес и здравоохранение', wave: 2 },
  { fips: '24', code: 'MD', nameRu: 'Мэриленд', electors: 10, region: 'Северо-Восток', baseLean: 28, econWeight: 0.9, securityWeight: 1.0, socialWeight: 1.1, keyIssue: 'Биотехнологии и федеральный бюджет', wave: 1 },
  { fips: '25', code: 'MA', nameRu: 'Массачусетс', electors: 11, region: 'Северо-Восток', baseLean: 27, econWeight: 0.9, securityWeight: 0.8, socialWeight: 1.2, keyIssue: 'Университеты, наука и медицина', wave: 1 },
  { fips: '26', code: 'MI', nameRu: 'Мичиган', electors: 15, region: 'Средний Запад', baseLean: 0.4, econWeight: 1.4, securityWeight: 0.9, socialWeight: 1.1, keyIssue: 'Автопром, профсоюзы и тарифы', wave: 5 },
  { fips: '27', code: 'MN', nameRu: 'Миннесота', electors: 10, region: 'Средний Запад', baseLean: 5.5, econWeight: 1.1, securityWeight: 0.8, socialWeight: 1.2, keyIssue: 'Медицина, аграрный сектор и школы', wave: 3 },
  { fips: '28', code: 'MS', nameRu: 'Миссисипи', electors: 6, region: 'Юг', baseLean: -19, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.7, keyIssue: 'Судостроение и региональные дороги', wave: 2 },
  { fips: '29', code: 'MO', nameRu: 'Миссури', electors: 10, region: 'Средний Запад', baseLean: -16, econWeight: 1.1, securityWeight: 1.0, socialWeight: 0.7, keyIssue: 'Цены на топливо и производство', wave: 3 },
  { fips: '30', code: 'MT', nameRu: 'Монтана', electors: 4, region: 'Горные штаты', baseLean: -17, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.7, keyIssue: 'Цены на жильё и добыча сырья', wave: 4 },
  { fips: '31', code: 'NE', nameRu: 'Небраска', electors: 5, region: 'Средний Запад', baseLean: -18, econWeight: 1.1, securityWeight: 0.9, socialWeight: 0.7, keyIssue: 'Фермерский экспорт и железные дороги', wave: 3 },
  { fips: '32', code: 'NV', nameRu: 'Невада', electors: 6, region: 'Горные штаты', baseLean: -0.6, econWeight: 1.3, securityWeight: 0.9, socialWeight: 1.1, keyIssue: 'Цены на аренду и сфера услуг', wave: 5 },
  { fips: '33', code: 'NH', nameRu: 'Нью-Гэмпшир', electors: 4, region: 'Северо-Восток', baseLean: 3.6, econWeight: 1.2, securityWeight: 0.9, socialWeight: 1.0, keyIssue: 'Налоги, госдолг и свобода рынка', wave: 2 },
  { fips: '34', code: 'NJ', nameRu: 'Нью-Джерси', electors: 14, region: 'Северо-Восток', baseLean: 9.5, econWeight: 1.2, securityWeight: 0.9, socialWeight: 1.0, keyIssue: 'Налоги на имущество и транспорт', wave: 1 },
  { fips: '35', code: 'NM', nameRu: 'Нью-Мексико', electors: 5, region: 'Горные штаты', baseLean: 6.8, econWeight: 1.0, securityWeight: 1.1, socialWeight: 1.0, keyIssue: 'Энергетика, граница и научные центры', wave: 3 },
  { fips: '36', code: 'NY', nameRu: 'Нью-Йорк', electors: 28, region: 'Северо-Восток', baseLean: 15.5, econWeight: 1.1, securityWeight: 0.9, socialWeight: 1.2, keyIssue: 'Уолл-стрит, жильё и транспорт', wave: 2 },
  { fips: '37', code: 'NC', nameRu: 'Северная Каролина', electors: 16, region: 'Юг', baseLean: -2.0, econWeight: 1.2, securityWeight: 1.1, socialWeight: 1.0, keyIssue: 'Технологический рост и сельские районы', wave: 5 },
  { fips: '38', code: 'ND', nameRu: 'Северная Дакота', electors: 3, region: 'Средний Запад', baseLean: -32, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.5, keyIssue: 'Добыча нефти и агробизнес', wave: 3 },
  { fips: '39', code: 'OH', nameRu: 'Огайо', electors: 17, region: 'Средний Запад', baseLean: -8.5, econWeight: 1.3, securityWeight: 0.9, socialWeight: 0.8, keyIssue: 'Металлургия, заводы и занятость', wave: 2 },
  { fips: '40', code: 'OK', nameRu: 'Оклахома', electors: 7, region: 'Юг', baseLean: -32, econWeight: 1.0, securityWeight: 1.1, socialWeight: 0.5, keyIssue: 'Нефтегаз и федеральное регулирование', wave: 2 },
  { fips: '41', code: 'OR', nameRu: 'Орегон', electors: 8, region: 'Тихий океан', baseLean: 14, econWeight: 1.0, securityWeight: 0.7, socialWeight: 1.2, keyIssue: 'Экология, полупроводники и города', wave: 4 },
  { fips: '42', code: 'PA', nameRu: 'Пенсильвания', electors: 19, region: 'Северо-Восток', baseLean: -0.4, econWeight: 1.4, securityWeight: 1.0, socialWeight: 1.1, keyIssue: 'Энергетика, промышленность и инфляция', wave: 5 },
  { fips: '44', code: 'RI', nameRu: 'Род-Айленд', electors: 4, region: 'Северо-Восток', baseLean: 16, econWeight: 1.0, securityWeight: 0.8, socialWeight: 1.1, keyIssue: 'Морская торговля и соцпрограммы', wave: 1 },
  { fips: '45', code: 'SC', nameRu: 'Южная Каролина', electors: 9, region: 'Юг', baseLean: -14, econWeight: 1.0, securityWeight: 1.2, socialWeight: 0.7, keyIssue: 'Военные базы и экспортные заводы', wave: 1 },
  { fips: '46', code: 'SD', nameRu: 'Южная Дакота', electors: 3, region: 'Средний Запад', baseLean: -26, econWeight: 0.9, securityWeight: 0.9, socialWeight: 0.6, keyIssue: 'Фермерство и налоговый режим', wave: 3 },
  { fips: '47', code: 'TN', nameRu: 'Теннесси', electors: 11, region: 'Юг', baseLean: -24, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.7, keyIssue: 'Новые производства и цены', wave: 2 },
  { fips: '48', code: 'TX', nameRu: 'Техас', electors: 40, region: 'Юг', baseLean: -9.5, econWeight: 1.2, securityWeight: 1.3, socialWeight: 0.8, keyIssue: 'Энергосеть, граница и ИТ-сектор', wave: 3 },
  { fips: '49', code: 'UT', nameRu: 'Юта', electors: 6, region: 'Горные штаты', baseLean: -20, econWeight: 1.0, securityWeight: 0.9, socialWeight: 0.8, keyIssue: 'Технологические парки и госдолг', wave: 4 },
  { fips: '50', code: 'VT', nameRu: 'Вермонт', electors: 3, region: 'Северо-Восток', baseLean: 31, econWeight: 0.8, securityWeight: 0.7, socialWeight: 1.3, keyIssue: 'Климат, медицина и образование', wave: 1 },
  { fips: '51', code: 'VA', nameRu: 'Виргиния', electors: 13, region: 'Юг', baseLean: 6.2, econWeight: 1.1, securityWeight: 1.2, socialWeight: 1.1, keyIssue: 'Госсектор, оборона и пригороды', wave: 1 },
  { fips: '53', code: 'WA', nameRu: 'Вашингтон', electors: 12, region: 'Тихий океан', baseLean: 18, econWeight: 1.0, securityWeight: 0.9, socialWeight: 1.2, keyIssue: 'Аэрокосмос, облачные технологии и торговля', wave: 4 },
  { fips: '54', code: 'WV', nameRu: 'Западная Виргиния', electors: 4, region: 'Юг', baseLean: -36, econWeight: 1.2, securityWeight: 0.9, socialWeight: 0.6, keyIssue: 'Уголь, газ и рабочие места', wave: 1 },
  { fips: '55', code: 'WI', nameRu: 'Висконсин', electors: 10, region: 'Средний Запад', baseLean: -0.2, econWeight: 1.4, securityWeight: 0.8, socialWeight: 1.1, keyIssue: 'Производство, фермы и стоимость жизни', wave: 5 },
  { fips: '56', code: 'WY', nameRu: 'Вайоминг', electors: 3, region: 'Горные штаты', baseLean: -40, econWeight: 1.0, securityWeight: 1.0, socialWeight: 0.5, keyIssue: 'Энергетика и налоги', wave: 3 },
];

export const STATES_BY_FIPS: Record<string, USStateInfo> = Object.fromEntries(
  US_STATES.map((s) => [s.fips, s])
);

export const KEY_SWING_FIPS = ['42', '26', '55', '13', '37', '04', '32', '33'];

export const TOTAL_ELECTORS = US_STATES.reduce((acc, s) => acc + s.electors, 0); // 538

export const WAVE_LABELS: Record<number, string> = {
  1: 'Восточное побережье',
  2: 'Атлантика и Юг',
  3: 'Центр и Великие равнины',
  4: 'Горные штаты и Запад',
  5: 'Ключевые спорные штаты',
};
