import {
  formatDebt,
  formatMonthDate,
  getApprovalStatus,
  getEconomyStatus,
  getSecurityStatus,
  getStabilityStatus,
} from '../engine/simulation';
import type { GameState, MetricDelta } from '../types/game';

interface MetricsStripProps {
  state: GameState;
}

function DeltaLabel({
  value,
  suffix = '',
  invert = false,
}: {
  value?: number;
  suffix?: string;
  invert?: boolean;
}) {
  if (!value) return null;
  const good = invert ? value < 0 : value > 0;
  const sign = value > 0 ? '+' : '−';
  return (
    <span
      className={`font-mono text-xs font-medium tabular ${
        good ? 'text-[#1D5C3A]' : 'text-[#9A2B2E]'
      }`}
    >
      {sign}
      {Math.abs(Math.round(value))}
      {suffix}
    </span>
  );
}

function barColor(value: number): string {
  if (value >= 60) return 'bg-[#1B365D]';
  if (value >= 40) return 'bg-[#6F7785]';
  return 'bg-[#9A2B2E]';
}

export function MetricsStrip({ state }: MetricsStripProps) {
  const termTotal = state.termNumber === 2 ? 96 : 48;
  const termProgress = Math.min(100, Math.round((state.month / termTotal) * 100));
  const flash: MetricDelta | undefined = state.lastFlash?.deltas;

  const gauges = [
    {
      label: 'Рейтинг',
      value: state.metrics.approval,
      display: `${state.metrics.approval}%`,
      status: getApprovalStatus(state.metrics.approval),
      delta: flash?.approval,
      suffix: '%',
    },
    {
      label: 'Экономика',
      value: state.metrics.economy,
      display: `${state.metrics.economy}`,
      status: getEconomyStatus(state.metrics.economy),
      delta: flash?.economy,
      suffix: '',
    },
    {
      label: 'Стабильность',
      value: state.metrics.stability,
      display: `${state.metrics.stability}`,
      status: getStabilityStatus(state.metrics.stability),
      delta: flash?.stability,
      suffix: '',
    },
    {
      label: 'Безопасность',
      value: state.metrics.security,
      display: `${state.metrics.security}`,
      status: getSecurityStatus(state.metrics.security),
      delta: flash?.security,
      suffix: '',
    },
  ];

  return (
    <section
      aria-label="Основные показатели страны"
      className="border-b border-[#DDDAD2] bg-[#FBFBF9]"
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-y divide-[#E4E1D9] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
        {/* Date & Term Progress */}
        <div className="px-5 py-3.5 lg:px-6">
          <div className="text-xs text-[#656D7A]">
            Срок {state.termNumber} · Мес. {state.month}/{termTotal}
          </div>
          <div className="mt-0.5 font-serif text-base font-semibold text-[#141820] whitespace-nowrap">
            {formatMonthDate(state.startYear, state.month)}
          </div>
          <div className="mt-2 h-[3px] w-full overflow-hidden bg-[#E6E3DB]">
            <div
              className="h-full w-full origin-left bg-[#1B365D] transition-transform duration-300"
              style={{ transform: `scaleX(${termProgress / 100})` }}
            />
          </div>
        </div>

        {/* 4 Core Gauges */}
        {gauges.map((g) => (
          <div key={g.label} className="px-5 py-3.5 lg:px-6">
            <div className="flex items-baseline justify-between gap-2 text-xs text-[#656D7A]">
              <span>{g.label}</span>
              <span className={g.value < 35 ? 'font-medium text-[#9A2B2E]' : 'text-[#656D7A]'}>
                {g.status}
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-lg font-semibold text-[#141820] tabular">
                {g.display}
              </span>
              <DeltaLabel value={g.delta} suffix={g.suffix} />
            </div>
            <div className="mt-2 h-[3px] w-full overflow-hidden bg-[#E6E3DB]">
              <div
                className={`h-full w-full origin-left transition-transform duration-300 ${barColor(g.value)}`}
                style={{ transform: `scaleX(${g.value / 100})` }}
              />
            </div>
          </div>
        ))}

        {/* Political Capital & Debt */}
        <div className="px-5 py-3.5 lg:px-6">
          <div className="flex items-baseline justify-between gap-2 text-xs text-[#656D7A]">
            <span>Полит. капитал</span>
            <DeltaLabel value={flash?.capital} />
          </div>
          <div className="mt-0.5 flex items-baseline justify-between gap-2">
            <span className="font-mono text-lg font-semibold text-[#141820] tabular">
              {state.metrics.capital}
              <span className="text-xs font-normal text-[#656D7A]"> / 12</span>
            </span>
          </div>
          <div className="mt-1.5 font-mono text-[11px] text-[#555E6B] tabular truncate">
            Долг: {formatDebt(state.metrics.debtBillions)}
          </div>
        </div>
      </div>
    </section>
  );
}
