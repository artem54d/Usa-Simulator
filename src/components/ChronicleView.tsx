import { useState } from 'react';
import { BILLS } from '../data/bills';
import type { ChronicleKind, GameState, HistoryPoint } from '../types/game';

interface ChronicleViewProps {
  state: GameState;
}

type SeriesKey = 'approval' | 'economy' | 'stability' | 'security';

const SERIES: Array<{ key: SeriesKey; label: string; color: string }> = [
  { key: 'approval', label: 'Рейтинг', color: '#1B365D' },
  { key: 'economy', label: 'Экономика', color: '#1D5C3A' },
  { key: 'stability', label: 'Стабильность', color: '#8C5A00' },
  { key: 'security', label: 'Безопасность', color: '#6B4C7A' },
];

const KIND_LABELS: Record<ChronicleKind, string> = {
  crisis: 'Брифинг',
  law: 'Конгресс',
  diplomacy: 'Дипломатия',
  executive: 'Указ',
  election: 'Выборы',
};

function HistoryChart({ history }: { history: HistoryPoint[] }) {
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({
    approval: true,
    economy: true,
    stability: true,
    security: false,
  });
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 920;
  const height = 240;
  const padL = 38;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const points = history.length === 1 ? [history[0], history[0]] : history;
  const xFor = (i: number) => padL + (i / Math.max(1, points.length - 1)) * plotW;
  const yFor = (val: number) => padT + ((100 - val) / 100) * plotH;

  const activePoint = hoverIdx !== null ? history[Math.min(hoverIdx, history.length - 1)] : history[history.length - 1];

  return (
    <section className="border border-[#DDDAD2] bg-white p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#141820]">Динамика срока</h2>
          {activePoint && (
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[#434B58] tabular">
              <span className="font-semibold text-[#141820]">{activePoint.label}</span>
              <span>Рейтинг {activePoint.approval}%</span>
              <span>Экономика {activePoint.economy}</span>
              <span>Стабильность {activePoint.stability}</span>
              <span>Безопасность {activePoint.security}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {SERIES.map((s) => {
            const on = visible[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setVisible((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
                className={`inline-flex min-h-[34px] items-center gap-2 border px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                  on
                    ? 'border-[#C5C0B5] bg-[#F5F4F0] text-[#141820]'
                    : 'border-[#E8E5DC] bg-white text-[#9298A3]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-[2px] w-3"
                  style={{ backgroundColor: on ? s.color : '#C9C4B9' }}
                />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-4 h-auto w-full"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * width;
          const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
          setHoverIdx(Math.round(ratio * (history.length - 1)));
        }}
        role="img"
        aria-label="График ключевых показателей администрации по месяцам"
      >
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke={tick === 50 ? '#CFCAC0' : '#ECE9E1'}
                strokeDasharray={tick === 50 ? '4 4' : undefined}
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="font-mono text-[10px] tabular"
                fill="#6E7684"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {SERIES.map((s) => {
          if (!visible[s.key]) return null;
          const d = points
            .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(pt[s.key]).toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={s.key}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          );
        })}

        {hoverIdx !== null && history.length > 1 && (
          <line
            x1={xFor(hoverIdx)}
            x2={xFor(hoverIdx)}
            y1={padT}
            y2={height - padB}
            stroke="#141820"
            strokeWidth="1"
            strokeOpacity="0.35"
          />
        )}

        {/* Start, midpoint, and latest labels */}
        {[0, Math.floor((history.length - 1) / 2), history.length - 1]
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .map((idx) => (
            <text
              key={idx}
              x={history.length === 1 ? padL : xFor(idx)}
              y={height - 8}
              textAnchor={idx === 0 ? 'start' : idx === history.length - 1 ? 'end' : 'middle'}
              className="font-mono text-[10px]"
              fill="#6E7684"
            >
              {history[idx].label}
            </text>
          ))}
      </svg>
    </section>
  );
}

export function ChronicleView({ state }: ChronicleViewProps) {
  const [filter, setFilter] = useState<'all' | ChronicleKind>('all');

  const passedLaws = BILLS.filter((b) => state.bills[b.id]?.status === 'passed').length;
  const rejectedLaws = BILLS.filter((b) => state.bills[b.id]?.status === 'rejected').length;

  const filtered =
    filter === 'all' ? state.chronicle : state.chronicle.filter((entry) => entry.kind === filter);

  return (
    <div className="mx-auto max-w-[1360px] space-y-7 px-5 py-7 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDDAD2] pb-5">
        <div>
          <div className="text-xs text-[#656D7A]">Архив администрации · {state.presidentName}</div>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-[-0.015em] text-[#141820]">
            Хроника президентства
          </h1>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#555E6B] tabular">
          <span>
            Записей: <strong className="font-mono text-[#141820]">{state.chronicle.length}</strong>
          </span>
          <span>
            Подписано законов: <strong className="font-mono text-[#1D5C3A]">{passedLaws}</strong>
          </span>
          <span>
            Отклонено: <strong className="font-mono text-[#9A2B2E]">{rejectedLaws}</strong>
          </span>
        </div>
      </div>

      <HistoryChart history={state.history} />

      <section className="border border-[#DDDAD2] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#DDDAD2] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#141820]">Лента событий</h2>
          <div className="inline-flex flex-wrap border border-[#DDDAD2] bg-[#F5F4F0] p-0.5 self-start sm:self-auto">
            {(
              [
                ['all', 'Все'],
                ['crisis', 'Брифинги'],
                ['law', 'Конгресс'],
                ['diplomacy', 'Дипломатия'],
                ['election', 'Выборы'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`min-h-[34px] px-3 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                  filter === id ? 'bg-white text-[#141820]' : 'text-[#555E6B] hover:text-[#141820]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#656D7A]">
            По выбранному фильтру пока нет записей.
          </div>
        ) : (
          <ol className="divide-y divide-[#ECE9E1]">
            {filtered.map((entry) => (
              <li key={entry.id} className="grid grid-cols-1 gap-1.5 px-6 py-4 md:grid-cols-12 md:gap-6">
                <div className="text-xs text-[#656D7A] md:col-span-3">
                  <span className="font-mono tabular">{entry.dateLabel}</span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>{KIND_LABELS[entry.kind]}</span>
                </div>
                <div className="md:col-span-9">
                  <div className="font-serif text-base font-semibold text-[#141820]">
                    {entry.headline}
                  </div>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#434B58]">{entry.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
