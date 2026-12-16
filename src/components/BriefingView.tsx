import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { EVENTS_BY_ID } from '../data/events';
import {
  ADVISORS,
  EXECUTIVE_ACTIONS,
  FOREIGN_POWERS,
  PARTY_LABELS,
  SOTU_PRIORITIES,
} from '../data/world';
import { formatMonthDate, formatSignedBillions } from '../engine/simulation';
import type { GameState, MetricDelta, PowerId } from '../types/game';
import { EditorialImage } from './EditorialImage';

interface BriefingViewProps {
  state: GameState;
  onChooseEvent: (choiceIndex: number) => void;
  onChooseSotu: (priorityId: string) => void;
  onAdvanceMonth: () => void;
  onExecutiveAction: (actionId: string) => void;
  onOpenMap: () => void;
  projectedElectors: number;
}

const CHOICE_LETTERS = ['А', 'Б', 'В', 'Г'];

const POWER_NAMES: Record<PowerId, string> = Object.fromEntries(
  FOREIGN_POWERS.map((p) => [p.id, p.name])
) as Record<PowerId, string>;

function buildDeltaItems(delta: MetricDelta): Array<{ label: string; value: string; good: boolean | null }> {
  const items: Array<{ label: string; value: string; good: boolean | null }> = [];
  const pushNum = (label: string, val: number | undefined, suffix = '', invert = false) => {
    if (!val) return;
    const sign = val > 0 ? '+' : '−';
    items.push({
      label,
      value: `${sign}${Math.abs(val)}${suffix}`,
      good: invert ? val < 0 : val > 0,
    });
  };

  pushNum('Рейтинг', delta.approval, '%');
  pushNum('Экономика', delta.economy);
  pushNum('Стабильность', delta.stability);
  pushNum('Безопасность', delta.security);
  pushNum('Конгресс', delta.congressSupport);
  pushNum('Полит. капитал', delta.capital);
  pushNum('Скандальность', delta.scandal, '', true);

  if (delta.debtBillions) {
    items.push({
      label: 'Госдолг',
      value: formatSignedBillions(delta.debtBillions),
      good: delta.debtBillions < 0,
    });
  }

  if (delta.relations) {
    (Object.keys(delta.relations) as PowerId[]).forEach((pid) => {
      const val = delta.relations?.[pid];
      if (!val) return;
      const sign = val > 0 ? '+' : '−';
      items.push({
        label: POWER_NAMES[pid],
        value: `${sign}${Math.abs(val)}`,
        good: val > 0,
      });
    });
  }

  return items;
}

function hintArrow(dir: 'up' | 'down' | 'mixed'): string {
  if (dir === 'up') return '↑';
  if (dir === 'down') return '↓';
  return '±';
}

export function BriefingView({
  state,
  onChooseEvent,
  onChooseSotu,
  onAdvanceMonth,
  onExecutiveAction,
  onOpenMap,
  projectedElectors,
}: BriefingViewProps) {
  const currentEvent = state.currentEventId ? EVENTS_BY_ID[state.currentEventId] : null;
  const dateLabel = formatMonthDate(state.startYear, state.month);

  // Keyboard shortcuts: 1-4 for decision options, Enter to move to next month
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (state.pendingResolution) {
        if (e.key === 'Enter') {
          e.preventDefault();
          onAdvanceMonth();
        }
        return;
      }
      if (currentEvent && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const choice = currentEvent.choices[idx];
        if (choice && state.metrics.capital >= (choice.capitalCost ?? 0)) {
          e.preventDefault();
          onChooseEvent(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentEvent, onAdvanceMonth, onChooseEvent, state.metrics.capital, state.pendingResolution]);

  const monthsToElection = state.termNumber === 1 ? Math.max(0, 47 - state.month) : Math.max(0, 96 - state.month);
  const monthsToMidterms = state.midtermsHeldForTerm < state.termNumber
    ? ((state.termNumber - 1) * 48 + 23) - state.month
    : null;

  return (
    <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-5 py-7 lg:grid-cols-12 lg:px-8">
      {/* Primary Dossier Column (8/12) */}
      <div className="lg:col-span-8">
        {state.pendingResolution ? (
          <article
            key={`res-${state.month}-${state.pendingResolution.headline}`}
            className="animate-dossier border border-[#DDDAD2] bg-white"
          >
            <div className="border-b border-[#141820] px-6 py-4 sm:px-9">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#656D7A]">
                <span>Утренний выпуск · Вашингтонский вестник</span>
                <span className="font-mono tabular">{dateLabel}</span>
              </div>
              <div className="mt-1 font-serif text-xs italic text-[#4A5260]">
                {state.pendingResolution.category}
              </div>
            </div>

            <div className="px-6 py-7 sm:px-9 sm:py-8">
              <h1 className="font-serif text-2xl font-semibold leading-tight tracking-[-0.015em] text-[#141820] sm:text-4xl">
                {state.pendingResolution.headline}
              </h1>
              <p className="mt-3 text-sm font-medium text-[#4A5260]">
                {state.pendingResolution.subheadline}
              </p>

              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#242A34]">
                {state.pendingResolution.body}
              </p>

              {state.pendingResolution.midtermData && (
                <div className="mt-7 grid grid-cols-1 gap-6 border-y border-[#E4E1D9] py-5 sm:grid-cols-2">
                  {(() => {
                    const m = state.pendingResolution.midtermData;
                    const newHouseRep = 435 - m.newHouseDem;
                    const newSenateRep = 100 - m.newSenateDem;
                    const houseDiff = m.newHouseDem - m.prevHouseDem;
                    const senateDiff = m.newSenateDem - m.prevSenateDem;
                    return (
                      <>
                        <div>
                          <div className="text-xs text-[#656D7A]">Палата представителей · 435 мест</div>
                          <div className="mt-2 flex items-baseline justify-between font-mono text-base tabular">
                            <span className="font-semibold text-[#255592]">
                              Дем. {m.newHouseDem}
                              {houseDiff !== 0 ? ` (${houseDiff > 0 ? '+' : ''}${houseDiff})` : ''}
                            </span>
                            <span className="font-semibold text-[#A63437]">
                              Респ. {newHouseRep}
                              {houseDiff !== 0 ? ` (${-houseDiff > 0 ? '+' : ''}${-houseDiff})` : ''}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-[#656D7A]">
                            Большинство: {m.newHouseDem >= 218 ? 'Демократическая партия' : 'Республиканская партия'}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-[#656D7A]">Сенат США · 100 мест</div>
                          <div className="mt-2 flex items-baseline justify-between font-mono text-base tabular">
                            <span className="font-semibold text-[#255592]">
                              Дем. {m.newSenateDem}
                              {senateDiff !== 0 ? ` (${senateDiff > 0 ? '+' : ''}${senateDiff})` : ''}
                            </span>
                            <span className="font-semibold text-[#A63437]">
                              Респ. {newSenateRep}
                              {senateDiff !== 0 ? ` (${-senateDiff > 0 ? '+' : ''}${-senateDiff})` : ''}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-[#656D7A]">
                            Большинство: {m.newSenateDem >= 51 ? 'Демократическая партия' : 'Республиканская партия'}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {/* Explicit numeric delta breakdown */}
              {(() => {
                const items = buildDeltaItems(state.pendingResolution.appliedDeltas);
                if (items.length === 0) return null;
                return (
                  <div className="mt-7 border-t border-[#E4E1D9] pt-5">
                    <div className="text-xs font-medium text-[#656D7A]">Последствия для страны</div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                      {items.map((item) => (
                        <div key={item.label} className="border-b border-[#EFECE5] pb-2">
                          <dt className="text-xs text-[#656D7A]">{item.label}</dt>
                          <dd
                            className={`mt-0.5 font-mono text-sm font-semibold tabular ${
                              item.good === true
                                ? 'text-[#1D5C3A]'
                                : item.good === false
                                  ? 'text-[#9A2B2E]'
                                  : 'text-[#141820]'
                            }`}
                          >
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })()}

              {state.pendingResolution.delayedWarning && (
                <p className="mt-5 text-xs italic text-[#8C5A00]">
                  Заметка аппарата: {state.pendingResolution.delayedWarning}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E1D9] pt-6">
                <span className="text-xs text-[#656D7A]">
                  Перед переходом можно принять законы в Конгрессе или провести встречи.
                </span>
                <button
                  type="button"
                  onClick={onAdvanceMonth}
                  className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#1B365D] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#132846] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
                >
                  <span>Следующий месяц</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ) : state.pendingSotuYear ? (
          <article
            key={`sotu-${state.pendingSotuYear}`}
            className="animate-dossier border border-[#DDDAD2] bg-white"
          >
            <EditorialImage
              domain="campaign"
              className="aspect-[21/9] w-full"
              showCaption
              captionOverride={`Совместное заседание обеих палат Конгресса · ${state.pendingSotuYear} год`}
            />
            <div className="px-6 py-7 sm:px-9 sm:py-8">
              <div className="text-xs text-[#656D7A]">
                Ежегодное послание · {dateLabel}
              </div>
              <h1 className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#141820] sm:text-3xl">
                Обращение «О положении страны»
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#2D3440]">
                Миллионы граждан и весь состав Конгресса ждут ориентиров на предстоящий год. Выбранный приоритет задаст главное направление работы министерств и будет ежемесячно влиять на показатели страны.
              </p>

              <div className="mt-6 divide-y divide-[#E4E1D9] border-y border-[#E4E1D9]">
                {SOTU_PRIORITIES.map((priority, index) => (
                  <button
                    key={priority.id}
                    type="button"
                    onClick={() => onChooseSotu(priority.id)}
                    className="group flex w-full items-start justify-between gap-4 py-4 text-left transition-colors duration-150 hover:bg-[#F7F6F2] px-3 -mx-3 focus-visible:outline-2 focus-visible:outline-[#1B365D]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs text-[#656D7A]">0{index + 1}.</span>
                        <span className="text-[15px] font-semibold text-[#141820] group-hover:text-[#1B365D]">
                          {priority.title}
                        </span>
                      </div>
                      <p className="mt-1 pl-7 text-sm leading-relaxed text-[#434B58]">
                        {priority.description}
                      </p>
                      <p className="mt-1.5 pl-7 text-xs text-[#656D7A]">
                        {priority.effectNote}
                      </p>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#8A919E] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B365D]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </article>
        ) : currentEvent ? (
          <article
            key={`evt-${state.month}-${currentEvent.id}`}
            className="animate-dossier border border-[#DDDAD2] bg-white"
          >
            <EditorialImage
              domain={currentEvent.media}
              className="aspect-[21/9] w-full"
              showCaption
            />

            <div className="px-6 py-7 sm:px-9 sm:py-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#656D7A]">
                <span>{currentEvent.category}</span>
                {currentEvent.urgency && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className={currentEvent.urgency === 'Срочно' ? 'font-semibold text-[#9A2B2E]' : ''}>
                      {currentEvent.urgency}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular">Доклад № {state.month}</span>
              </div>

              <h1 className="mt-2 font-serif text-2xl font-semibold leading-tight tracking-[-0.015em] text-[#141820] sm:text-[34px]">
                {currentEvent.title}
              </h1>
              <p className="mt-2.5 text-[15px] font-medium leading-snug text-[#434B58]">
                {currentEvent.subtitle}
              </p>

              <div className="mt-5 space-y-3.5 max-w-2xl text-[15px] leading-[1.68] text-[#222832]">
                {currentEvent.body.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              {/* Choices List separated cleanly by hairlines */}
              <div className="mt-7">
                <div className="flex items-baseline justify-between gap-2 pb-2.5 text-xs text-[#656D7A]">
                  <span className="font-medium text-[#141820]">Варианты решения</span>
                  <span className="hidden sm:inline font-mono text-[11px]">Клавиши 1–{currentEvent.choices.length}</span>
                </div>
                <div className="divide-y divide-[#E4E1D9] border-y border-[#DDDAD2]">
                  {currentEvent.choices.map((choice, idx) => {
                    const cost = choice.capitalCost ?? 0;
                    const canAfford = state.metrics.capital >= cost;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onChooseEvent(idx)}
                        className={`group flex w-full items-start justify-between gap-4 px-3 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#1B365D] ${
                          canAfford
                            ? 'hover:bg-[#F6F5F0]'
                            : 'cursor-not-allowed opacity-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                            <span className="font-serif text-sm font-semibold text-[#1B365D]">
                              {CHOICE_LETTERS[idx]}.
                            </span>
                            <span className="text-[15px] font-semibold text-[#141820] group-hover:text-[#1B365D]">
                              {choice.title}
                            </span>
                          </div>
                          <p className="mt-1 pl-6 text-sm leading-relaxed text-[#434B58]">
                            {choice.description}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 pl-6 text-xs text-[#5E6673]">
                            {choice.hints.map((h, hi) => (
                              <span key={hi} className="whitespace-nowrap">
                                {h.label}{' '}
                                <span
                                  className={`font-mono ${
                                    h.direction === 'up'
                                      ? 'text-[#141820]'
                                      : h.direction === 'down'
                                        ? 'text-[#656D7A]'
                                        : 'text-[#8C5A00]'
                                  }`}
                                >
                                  {hintArrow(h.direction)}
                                </span>
                                {hi < choice.hints.length - 1 && (
                                  <span aria-hidden="true" className="ml-3 text-[#C9C4B9]">
                                    ·
                                  </span>
                                )}
                              </span>
                            ))}
                            {cost > 0 && (
                              <span
                                className={`font-mono font-medium whitespace-nowrap ${
                                  canAfford ? 'text-[#1B365D]' : 'text-[#9A2B2E]'
                                }`}
                              >
                                <span aria-hidden="true" className="mr-3 text-[#C9C4B9]">
                                  ·
                                </span>
                                Расход: {cost} ПК{!canAfford ? ' (недостаточно)' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowRight
                          className="mt-1 h-4 w-4 shrink-0 text-[#969DA8] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B365D]"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        ) : null}
      </div>

      {/* Right Rail: Advisors, Electoral Horizon & Executive Actions (4/12) */}
      <aside className="space-y-7 lg:col-span-4">
        {/* Compact term horizon */}
        <section className="border-b border-[#DDDAD2] pb-6">
          <div className="text-xs text-[#656D7A]">
            {state.presidentName} · {PARTY_LABELS[state.party].short}
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-4">
            <div>
              <div className="text-xs text-[#656D7A]">Прогноз выборщиков</div>
              <div className="mt-0.5 font-mono text-2xl font-semibold text-[#141820] tabular">
                {projectedElectors}
                <span className="text-xs font-normal text-[#656D7A]"> / 270 нужно</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenMap}
              className="text-xs font-semibold text-[#1B365D] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
            >
              Открыть карту
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#555E6B] tabular">
            {monthsToMidterms !== null && monthsToMidterms > 0 && (
              <>
                <span>Промежуточные: через {monthsToMidterms} мес.</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>
              {state.termNumber === 1
                ? `Выборы: через ${monthsToElection} мес.`
                : `Конец срока: через ${monthsToElection} мес.`}
            </span>
          </div>
        </section>

        {/* Cabinet Advisor Opinions for Active Event */}
        {currentEvent && !state.pendingResolution && (
          <section aria-label="Мнения советников" className="border-b border-[#DDDAD2] pb-6">
            <h2 className="font-serif text-lg font-semibold text-[#141820]">
              Мнения советников
            </h2>
            <div className="mt-3 divide-y divide-[#E4E1D9]">
              {currentEvent.advisors.map((opinion) => {
                const advisor = ADVISORS[opinion.advisorId];
                const letter = CHOICE_LETTERS[opinion.choiceIndex];
                return (
                  <div key={opinion.advisorId} className="py-3.5 first:pt-1 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#141820]">{advisor.name}</span>
                      <span className="font-mono text-xs text-[#1B365D] whitespace-nowrap">
                        За вариант {letter}
                      </span>
                    </div>
                    <div className="text-xs text-[#656D7A]">{advisor.role}</div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3642]">
                      «{opinion.quote}»
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Executive Desk Actions */}
        <section aria-label="Шаги администрации">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[#141820]">
              Решения аппарата
            </h2>
            <span className="font-mono text-xs text-[#656D7A] tabular">
              {state.metrics.capital} ПК доступно
            </span>
          </div>
          <p className="mt-1 text-xs text-[#656D7A]">
            Каждое действие можно выполнить один раз в месяц.
          </p>

          <div className="mt-3 divide-y divide-[#E4E1D9] border-t border-[#E4E1D9]">
            {EXECUTIVE_ACTIONS.map((action) => {
              const used = state.executiveUsedThisMonth.includes(action.id);
              const affordable = state.metrics.capital >= action.capitalCost;
              const disabled = used || !affordable;
              return (
                <div key={action.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#141820]">{action.title}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#555E6B]">
                        {action.description}
                      </p>
                      <div className="mt-1.5 font-mono text-[11px] text-[#434B58]">
                        {action.effectsSummary}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onExecutiveAction(action.id)}
                      className={`mt-0.5 min-h-[36px] border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        used
                          ? 'border-[#DDDAD2] bg-[#ECEAE3] text-[#656D7A] cursor-default'
                          : affordable
                            ? 'border-[#1B365D] bg-white text-[#1B365D] hover:bg-[#1B365D] hover:text-white'
                            : 'border-[#DDDAD2] text-[#9AA0AA] cursor-not-allowed'
                      }`}
                    >
                      {used ? 'Выполнено' : `${action.capitalCost} ПК`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </aside>
    </div>
  );
}
