import { useMemo, useState } from 'react';
import { BILLS } from '../data/bills';
import { BUDGET_LEVERS, PARTY_LABELS } from '../data/world';
import {
  calculateBillChance,
  computeDerivedMacro,
  formatDebt,
  formatSignedBillions,
  getLobbyCost,
} from '../engine/simulation';
import type { BillStatus, BudgetLevel, BudgetLeverKey, GameState } from '../types/game';

interface CongressViewProps {
  state: GameState;
  onLobbyBill: (billId: string) => void;
  onVoteBill: (billId: string) => void;
  onSetBudget: (lever: BudgetLeverKey, level: BudgetLevel) => void;
}

function Hemicycle({
  total,
  demSeats,
  majority,
  title,
}: {
  total: number;
  demSeats: number;
  majority: number;
  title: string;
}) {
  const repSeats = total - demSeats;
  const dots = useMemo(() => {
    const dotCount = total === 435 ? 87 : 50; // each dot = 5 House or 2 Senate seats
    const demDots = Math.round((demSeats / total) * dotCount);
    const rows = total === 435 ? 4 : 3;
    const items: Array<{ x: number; y: number; party: 'dem' | 'rep' }> = [];

    const coords: Array<{ x: number; y: number; angle: number }> = [];
    let remaining = dotCount;
    for (let r = 0; r < rows; r++) {
      const radius = 58 + r * 17;
      const weight = radius / (rows * (58 + ((rows - 1) * 17) / 2));
      const count = r === rows - 1 ? remaining : Math.round(dotCount * weight);
      remaining -= count;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI - (i / Math.max(1, count - 1)) * Math.PI;
        coords.push({
          x: 130 + radius * Math.cos(angle),
          y: 124 - radius * Math.sin(angle),
          angle,
        });
      }
    }

    // Sort left-to-right by angle descending so Dem sits left, Rep right
    coords.sort((a, b) => b.angle - a.angle);
    coords.forEach((c, idx) => {
      items.push({ x: c.x, y: c.y, party: idx < demDots ? 'dem' : 'rep' });
    });
    return items;
  }, [demSeats, total]);

  const leader = demSeats >= majority ? 'Демократы' : 'Республиканцы';

  return (
    <div className="border border-[#DDDAD2] bg-white p-6">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-serif text-lg font-semibold text-[#141820]">{title}</h2>
        <span className="font-mono text-xs text-[#656D7A] tabular">Нужно {majority}</span>
      </div>

      <svg viewBox="0 0 260 136" className="mx-auto mt-3 h-auto w-full max-w-[260px]" aria-hidden="true">
        <line x1="130" y1="8" x2="130" y2="128" stroke="#D8D4CA" strokeDasharray="3 3" strokeWidth="1" />
        {dots.map((d, i) => (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={total === 435 ? 3.2 : 4.1}
            fill={d.party === 'dem' ? '#255592' : '#A63437'}
          />
        ))}
        <text x="130" y="114" textAnchor="middle" className="font-mono text-xl font-semibold tabular" fill="#141820">
          {total}
        </text>
      </svg>

      <div className="mt-2 flex items-baseline justify-between border-t border-[#E4E1D9] pt-3 text-sm tabular">
        <div>
          <span className="font-mono font-semibold text-[#255592]">{demSeats}</span>
          <span className="ml-1.5 text-xs text-[#555E6B]">Демократы</span>
        </div>
        <div className="text-xs text-[#656D7A]">{leader}</div>
        <div>
          <span className="mr-1.5 text-xs text-[#555E6B]">Республиканцы</span>
          <span className="font-mono font-semibold text-[#A63437]">{repSeats}</span>
        </div>
      </div>
    </div>
  );
}

const IDEOLOGY_LABELS: Record<'dem' | 'rep' | 'bipartisan', string> = {
  dem: 'Демократическая инициатива',
  rep: 'Республиканская инициатива',
  bipartisan: 'Двухпартийный проект',
};

const LEVELS: BudgetLevel[] = ['low', 'base', 'high'];

export function CongressView({
  state,
  onLobbyBill,
  onVoteBill,
  onSetBudget,
}: CongressViewProps) {
  const [filter, setFilter] = useState<BillStatus>('pending');
  const macro = computeDerivedMacro(state);
  const lobbyCost = getLobbyCost(state);

  const counts = {
    pending: BILLS.filter((b) => state.bills[b.id]?.status === 'pending').length,
    passed: BILLS.filter((b) => state.bills[b.id]?.status === 'passed').length,
    rejected: BILLS.filter((b) => state.bills[b.id]?.status === 'rejected').length,
  };

  const visibleBills = BILLS.filter((b) => state.bills[b.id]?.status === filter);
  const impeachmentLabel =
    macro.impeachmentRisk >= 70
      ? 'Опасно высокий'
      : macro.impeachmentRisk >= 42
        ? 'Повышенный'
        : 'Низкий';

  return (
    <div className="mx-auto max-w-[1360px] space-y-8 px-5 py-7 lg:px-8">
      {/* Page Title */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDDAD2] pb-5">
        <div>
          <div className="text-xs text-[#656D7A]">
            Капитолийский холм · Партия президента: {PARTY_LABELS[state.party].full}
          </div>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-[-0.015em] text-[#141820]">
            Конгресс и федеральный бюджет
          </h1>
        </div>
        <div className="flex flex-wrap items-baseline gap-6 text-sm tabular">
          <div>
            <div className="text-xs text-[#656D7A]">Поддержка в Конгрессе</div>
            <div className="font-mono text-lg font-semibold text-[#141820]">
              {state.metrics.congressSupport} / 100
            </div>
          </div>
          <div>
            <div className="text-xs text-[#656D7A]">Риск импичмента</div>
            <div
              className={`font-mono text-lg font-semibold ${
                macro.impeachmentRisk >= 70
                  ? 'text-[#9A2B2E]'
                  : macro.impeachmentRisk >= 42
                    ? 'text-[#8C5A00]'
                    : 'text-[#141820]'
              }`}
            >
              {macro.impeachmentRisk}% · <span className="font-sans text-xs font-medium">{impeachmentLabel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chambers + Macro Budget Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Hemicycle
          title="Палата представителей"
          total={435}
          demSeats={state.seats.houseDem}
          majority={218}
        />
        <Hemicycle
          title="Сенат США"
          total={100}
          demSeats={state.seats.senateDem}
          majority={51}
        />
        <div className="border border-[#DDDAD2] bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#141820]">Макроэкономика</h2>
            <p className="mt-1 text-xs text-[#656D7A]">
              Обновляется ежемесячно с учётом принятых законов и налоговых ставок.
            </p>
            <dl className="mt-4 divide-y divide-[#ECE9E1] text-sm tabular">
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[#555E6B]">Государственный долг</dt>
                <dd className="font-mono font-semibold text-[#141820]">
                  {formatDebt(state.metrics.debtBillions)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[#555E6B]">Годовой баланс</dt>
                <dd
                  className={`font-mono font-semibold ${
                    macro.annualDeficitBillions <= 0
                      ? 'text-[#1D5C3A]'
                      : macro.annualDeficitBillions >= 1900
                        ? 'text-[#9A2B2E]'
                        : 'text-[#141820]'
                  }`}
                >
                  {macro.annualDeficitBillions > 0
                    ? `−$${(macro.annualDeficitBillions / 1000).toFixed(2)} трлн`
                    : `+$${(Math.abs(macro.annualDeficitBillions) / 1000).toFixed(2)} трлн`}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[#555E6B]">Темп роста ВВП</dt>
                <dd className="font-mono font-semibold text-[#141820]">
                  {macro.gdpGrowth > 0 ? '+' : ''}
                  {macro.gdpGrowth.toFixed(1)}%
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[#555E6B]">Инфляция</dt>
                <dd
                  className={`font-mono font-semibold ${
                    macro.inflation >= 5 ? 'text-[#9A2B2E]' : 'text-[#141820]'
                  }`}
                >
                  {macro.inflation.toFixed(1)}%
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-2.5">
                <dt className="text-[#555E6B]">Безработица</dt>
                <dd className="font-mono font-semibold text-[#141820]">
                  {macro.unemployment.toFixed(1)}%
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Budget Policy Levers */}
      <section className="border border-[#DDDAD2] bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E4E1D9]">
          <h2 className="font-serif text-xl font-semibold text-[#141820]">Бюджетные ориентиры</h2>
          <span className="text-xs text-[#656D7A]">
            Каждое изменение стоит −1 к поддержке Конгресса из-за пересмотра смет.
          </span>
        </div>
        <div className="divide-y divide-[#E4E1D9]">
          {BUDGET_LEVERS.map((lever) => (
            <div
              key={lever.key}
              className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="text-sm font-semibold text-[#141820]">{lever.label}</div>
                <p className="text-xs text-[#555E6B]">{lever.description}</p>
              </div>
              <div className="inline-flex border border-[#DDDAD2] bg-[#F5F4F0] p-0.5 self-start md:self-auto">
                {LEVELS.map((lvl) => {
                  const active = state.budget[lever.key] === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onSetBudget(lever.key, lvl)}
                      className={`min-h-[38px] px-4 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                        active
                          ? 'bg-[#1B365D] text-white'
                          : 'text-[#434B58] hover:text-[#141820]'
                      }`}
                    >
                      {lever.levels[lvl].label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Legislation Docket */}
      <section className="border border-[#DDDAD2] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#DDDAD2] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#141820]">Законодательная повестка</h2>
            <p className="mt-0.5 text-xs text-[#656D7A]">
              Лоббирование повышает шанс принятия на +14% ({lobbyCost} ПК за раунд).
            </p>
          </div>
          <div className="inline-flex border border-[#DDDAD2] bg-[#F5F4F0] p-0.5 self-start sm:self-auto">
            {(
              [
                ['pending', `На рассмотрении (${counts.pending})`],
                ['passed', `Принятые (${counts.passed})`],
                ['rejected', `Отклонённые (${counts.rejected})`],
              ] as const
            ).map(([status, label]) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`min-h-[38px] px-3.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                  filter === status
                    ? 'bg-white text-[#141820]'
                    : 'text-[#555E6B] hover:text-[#141820]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Last Roll-Call Banner */}
        {state.lastBillVote && (
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DDDAD2] bg-[#F5F4F0] px-6 py-3.5 text-sm">
            <div>
              <span
                className={`font-semibold ${
                  state.lastBillVote.passed ? 'text-[#1D5C3A]' : 'text-[#9A2B2E]'
                }`}
              >
                {state.lastBillVote.passed ? 'Закон подписан' : 'Проект отклонён'}:
              </span>{' '}
              <span className="text-[#141820]">{state.lastBillVote.title}</span>
            </div>
            <div className="font-mono text-xs text-[#434B58] tabular">
              Палата: {state.lastBillVote.houseFor}–{state.lastBillVote.houseAgainst} · Сенат:{' '}
              {state.lastBillVote.senateFor}–{state.lastBillVote.senateAgainst}
            </div>
          </div>
        )}

        {visibleBills.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#656D7A]">
            В этом разделе пока нет законопроектов.
          </div>
        ) : (
          <div className="divide-y divide-[#E4E1D9]">
            {visibleBills.map((bill) => {
              const bs = state.bills[bill.id];
              const chance = calculateBillChance(bill, state);
              const canLobby =
                bs.status === 'pending' && bs.lobbyCount < 3 && state.metrics.capital >= lobbyCost;

              const effectTags: string[] = [];
              if (bill.immediate.approval) effectTags.push(`Рейтинг ${bill.immediate.approval > 0 ? '+' : '−'}${Math.abs(bill.immediate.approval)}%`);
              if (bill.immediate.economy) effectTags.push(`Экономика ${bill.immediate.economy > 0 ? '+' : '−'}${Math.abs(bill.immediate.economy)}`);
              if (bill.immediate.stability) effectTags.push(`Стабильность ${bill.immediate.stability > 0 ? '+' : '−'}${Math.abs(bill.immediate.stability)}`);
              if (bill.immediate.security) effectTags.push(`Безопасность ${bill.immediate.security > 0 ? '+' : '−'}${Math.abs(bill.immediate.security)}`);
              if (bill.immediate.debtBillions) effectTags.push(`Долг ${formatSignedBillions(bill.immediate.debtBillions)}`);

              return (
                <div
                  key={bill.id}
                  className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#656D7A]">
                      <span className="font-mono">{bill.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{bill.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{IDEOLOGY_LABELS[bill.ideology]}</span>
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-semibold text-[#141820]">
                      {bill.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#434B58]">{bill.summary}</p>
                    <div className="mt-2 font-mono text-xs text-[#555E6B]">
                      {effectTags.join(' · ')}
                    </div>
                  </div>

                  {bs.status === 'pending' ? (
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <div className="min-w-[104px] text-left lg:text-right">
                        <div className="text-xs text-[#656D7A]">Шанс принятия</div>
                        <div
                          className={`font-mono text-lg font-semibold tabular ${
                            chance >= 62
                              ? 'text-[#1D5C3A]'
                              : chance >= 42
                                ? 'text-[#8C5A00]'
                                : 'text-[#9A2B2E]'
                          }`}
                        >
                          {chance}%
                        </div>
                        {bs.lobbyCount > 0 && (
                          <div className="text-[11px] text-[#656D7A]">
                            Лобби: {bs.lobbyCount}/3
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!canLobby}
                        onClick={() => onLobbyBill(bill.id)}
                        className={`min-h-[40px] border px-3.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                          canLobby
                            ? 'border-[#C5C0B5] bg-white text-[#141820] hover:border-[#141820]'
                            : 'border-[#E4E1D9] text-[#A0A6B0] cursor-not-allowed'
                        }`}
                      >
                        Лоббировать ({lobbyCost} ПК)
                      </button>
                      <button
                        type="button"
                        onClick={() => onVoteBill(bill.id)}
                        className="min-h-[40px] bg-[#1B365D] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#132846] whitespace-nowrap"
                      >
                        На голосование
                      </button>
                    </div>
                  ) : (
                    <div className="text-left lg:text-right shrink-0 tabular">
                      <div
                        className={`text-sm font-semibold ${
                          bs.status === 'passed' ? 'text-[#1D5C3A]' : 'text-[#9A2B2E]'
                        }`}
                      >
                        {bs.status === 'passed' ? 'Действующий закон' : 'Отклонён'}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-[#555E6B]">
                        Палата: {bs.houseFor}–{bs.houseAgainst}
                      </div>
                      <div className="font-mono text-xs text-[#555E6B]">
                        Сенат: {bs.senateFor}–{bs.senateAgainst}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
