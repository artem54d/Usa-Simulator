import { useState } from 'react';
import { KEY_SWING_FIPS, STATES_BY_FIPS, TOTAL_ELECTORS } from '../data/states';
import { calculateElectoralSummary } from '../engine/simulation';
import type { GameState, MapMode } from '../types/game';
import { USMapSvg } from './USMapSvg';

interface ElectoralMapViewProps {
  state: GameState;
  onStateAction: (fips: string, actionType: 'visit' | 'grant') => void;
}

function formatMarginText(margin: number): { text: string; category: string; toneClass: string } {
  const abs = Math.abs(margin).toFixed(1);
  if (Math.abs(margin) < 2.2) {
    return {
      text: margin >= 0 ? `Дем. +${abs}%` : `Респ. +${abs}%`,
      category: 'Колеблющийся',
      toneClass: 'text-[#8C5A00]',
    };
  }
  if (margin > 0) {
    return {
      text: `Дем. +${abs}%`,
      category: margin >= 10 ? 'Уверенно дем.' : 'Склонность к дем.',
      toneClass: 'text-[#255592]',
    };
  }
  return {
    text: `Респ. +${abs}%`,
    category: margin <= -10 ? 'Уверенно респ.' : 'Склонность к респ.',
    toneClass: 'text-[#A63437]',
  };
}

export function ElectoralMapView({ state, onStateAction }: ElectoralMapViewProps) {
  const [mode, setMode] = useState<MapMode>('projection');
  const [selectedFips, setSelectedFips] = useState<string>('42'); // Pennsylvania default
  const [hovered, setHovered] = useState<{ fips: string; x: number; y: number } | null>(null);

  const summary = calculateElectoralSummary(state);
  const selected = STATES_BY_FIPS[selectedFips] ?? STATES_BY_FIPS['42'];
  const selectedMargin = summary.margins[selected.fips] ?? selected.baseLean;
  const selectedFmt = formatMarginText(selectedMargin);

  const lastActionMonth = state.stateActionUsedMonth[selected.fips] ?? -99;
  const cooldownLeft = Math.max(0, 2 - (state.month - lastActionMonth));
  const canVisit = cooldownLeft === 0 && state.metrics.capital >= 2;
  const canGrant = cooldownLeft === 0 && state.metrics.capital >= 1;

  const dcMargin = summary.margins['11'] ?? 78;

  const segPct = (val: number) => `${(val / TOTAL_ELECTORS) * 100}%`;

  return (
    <div className="mx-auto max-w-[1360px] space-y-7 px-5 py-7 lg:px-8">
      {/* Header + Toolbar Mode Switch */}
      <div className="flex flex-col gap-4 border-b border-[#DDDAD2] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs text-[#656D7A]">
            Коллегия выборщиков · Всего {TOTAL_ELECTORS} · Для победы нужно 270
          </div>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-[-0.015em] text-[#141820]">
            Электоральная карта США
          </h1>
        </div>

        <div className="inline-flex border border-[#DDDAD2] bg-white p-0.5 self-start md:self-auto">
          {(
            [
              ['projection', 'Прогноз'],
              ['battleground', 'Спорные штаты'],
              ['approval', 'Ваш баланс'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`min-h-[38px] px-3.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                mode === id ? 'bg-[#1B365D] text-white' : 'text-[#434B58] hover:text-[#141820]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Electoral College Balance Strip */}
      <section className="border border-[#DDDAD2] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4 tabular">
          <div>
            <span className="text-xs text-[#555E6B]">Демократы</span>
            <div className="font-mono text-2xl font-semibold text-[#255592]">
              {summary.demProjected}
              <span className="ml-2 font-sans text-xs font-normal text-[#656D7A]">
                ({summary.demSafe + summary.demLean} без спорных)
              </span>
            </div>
          </div>
          <div className="text-center">
            <span className="text-xs text-[#8C5A00]">Колеблющиеся</span>
            <div className="font-mono text-lg font-semibold text-[#8C5A00]">{summary.tossup}</div>
          </div>
          <div className="text-right">
            <span className="text-xs text-[#555E6B]">Республиканцы</span>
            <div className="font-mono text-2xl font-semibold text-[#A63437]">
              <span className="mr-2 font-sans text-xs font-normal text-[#656D7A]">
                ({summary.repSafe + summary.repLean} без спорных)
              </span>
              {summary.repProjected}
            </div>
          </div>
        </div>

        <div className="relative mt-4 flex h-3.5 w-full overflow-hidden bg-[#ECEAE3]">
          <div style={{ width: segPct(summary.demSafe) }} className="bg-[#1B4379]" />
          <div style={{ width: segPct(summary.demLean) }} className="bg-[#6C95C7]" />
          <div style={{ width: segPct(summary.tossup) }} className="bg-[#B59044]" />
          <div style={{ width: segPct(summary.repLean) }} className="bg-[#CE7F81]" />
          <div style={{ width: segPct(summary.repSafe) }} className="bg-[#8A2427]" />
          <div
            aria-label="Порог 270 выборщиков"
            className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#141820]"
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#656D7A] font-mono tabular">
          <span>0</span>
          <span className="text-[#141820] font-medium">270 для победы</span>
          <span>538</span>
        </div>
      </section>

      {/* Map + State Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="relative border border-[#DDDAD2] bg-white p-4 sm:p-6 lg:col-span-8">
          <USMapSvg
            margins={summary.margins}
            mode={mode}
            playerParty={state.party}
            selectedFips={selected.fips}
            hoveredFips={hovered?.fips ?? null}
            onSelect={(fips) => setSelectedFips(fips)}
            onHover={(fips, e) => {
              if (!fips || !e) {
                setHovered(null);
                return;
              }
              const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
              if (!rect) return;
              setHovered({
                fips,
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
              });
            }}
          />

          {/* Compact hover readout */}
          {hovered && STATES_BY_FIPS[hovered.fips] && (
            <div
              className="pointer-events-none absolute z-10 border border-[#141820] bg-white px-3 py-2 text-xs shadow-sm"
              style={{
                left: Math.min(hovered.x + 18, 480),
                top: Math.max(hovered.y - 12, 16),
              }}
            >
              <div className="font-semibold text-[#141820]">
                {STATES_BY_FIPS[hovered.fips].nameRu} ({STATES_BY_FIPS[hovered.fips].electors})
              </div>
              <div className={`font-mono tabular ${formatMarginText(summary.margins[hovered.fips]).toneClass}`}>
                {formatMarginText(summary.margins[hovered.fips]).text} ·{' '}
                {formatMarginText(summary.margins[hovered.fips]).category}
              </div>
            </div>
          )}

          {/* Concise legend + DC inline reference */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E1D9] pt-3 text-xs text-[#555E6B]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {mode === 'approval' ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#1D5C3A]" aria-hidden="true" />
                    Сильная поддержка
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#B8A679]" aria-hidden="true" />
                    Равная борьба
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#9A2B2E]" aria-hidden="true" />
                    Преимущество соперника
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#1B4379]" aria-hidden="true" />
                    Демократы
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#B59044]" aria-hidden="true" />
                    Колеблющиеся
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 bg-[#8A2427]" aria-hidden="true" />
                    Республиканцы
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedFips('11')}
              className="font-mono text-[11px] text-[#434B58] underline-offset-4 hover:underline tabular"
            >
              Округ Колумбия (DC): 3 · Дем. +{dcMargin.toFixed(0)}%
            </button>
          </div>
        </div>

        {/* Selected State Dossier */}
        <aside className="border border-[#DDDAD2] bg-white p-6 lg:col-span-4">
          <div className="text-xs text-[#656D7A]">
            {selected.region} · {selected.code}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-2xl font-semibold text-[#141820]">{selected.nameRu}</h2>
            <span className="font-mono text-sm font-semibold text-[#141820] tabular whitespace-nowrap">
              {selected.electors} выб.
            </span>
          </div>

          <dl className="mt-5 divide-y divide-[#ECE9E1] text-sm">
            <div className="flex items-baseline justify-between py-2.5">
              <dt className="text-[#555E6B]">Текущий прогноз</dt>
              <dd className={`font-mono font-semibold tabular ${selectedFmt.toneClass}`}>
                {selectedFmt.text}
              </dd>
            </div>
            <div className="flex items-baseline justify-between py-2.5">
              <dt className="text-[#555E6B]">Статус штата</dt>
              <dd className="font-medium text-[#141820]">{selectedFmt.category}</dd>
            </div>
            <div className="flex items-baseline justify-between py-2.5">
              <dt className="text-[#555E6B]">Чувствительность к экономике</dt>
              <dd className="font-mono tabular text-[#141820]">
                {selected.econWeight >= 1.3 ? 'Высокая' : selected.econWeight >= 1.1 ? 'Повышенная' : 'Обычная'}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="text-[#555E6B]">Главная тема избирателей</dt>
              <dd className="mt-0.5 text-[#141820]">{selected.keyIssue}</dd>
            </div>
          </dl>

          <div className="mt-6 space-y-3 border-t border-[#E4E1D9] pt-5">
            <div className="flex items-baseline justify-between text-xs text-[#656D7A]">
              <span className="font-medium text-[#141820]">Работа в штате</span>
              <span className="font-mono tabular">
                {cooldownLeft > 0 ? `Пауза: ${cooldownLeft} мес.` : `${state.metrics.capital} ПК`}
              </span>
            </div>

            <button
              type="button"
              disabled={!canVisit}
              onClick={() => onStateAction(selected.fips, 'visit')}
              className={`w-full border px-4 py-3 text-left transition-colors duration-150 ${
                canVisit
                  ? 'border-[#1B365D] bg-[#1B365D] text-white hover:bg-[#132846]'
                  : 'border-[#DDDAD2] bg-[#F5F4F0] text-[#8F96A2] cursor-not-allowed'
              }`}
            >
              <div className="flex items-baseline justify-between text-sm font-semibold">
                <span>Рабочий визит</span>
                <span className="font-mono text-xs">2 ПК</span>
              </div>
              <div className={`mt-0.5 text-xs ${canVisit ? 'text-white/80' : 'text-[#8F96A2]'}`}>
                +2.4% к поддержке в штате и +1% к общему рейтингу
              </div>
            </button>

            <button
              type="button"
              disabled={!canGrant}
              onClick={() => onStateAction(selected.fips, 'grant')}
              className={`w-full border px-4 py-3 text-left transition-colors duration-150 ${
                canGrant
                  ? 'border-[#141820] bg-white text-[#141820] hover:bg-[#F5F4F0]'
                  : 'border-[#DDDAD2] bg-[#F5F4F0] text-[#8F96A2] cursor-not-allowed'
              }`}
            >
              <div className="flex items-baseline justify-between text-sm font-semibold">
                <span>Целевой грант</span>
                <span className="font-mono text-xs">1 ПК</span>
              </div>
              <div className="mt-0.5 text-xs text-[#555E6B]">
                +1.7% к поддержке в штате · +$18 млрд к госдолгу
              </div>
            </button>
          </div>
        </aside>
      </div>

      {/* Key Battleground States Table */}
      <section className="border border-[#DDDAD2] bg-white">
        <div className="border-b border-[#DDDAD2] px-6 py-4">
          <h2 className="font-serif text-xl font-semibold text-[#141820]">Ключевые спорные штаты</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E1D9] text-xs font-medium text-[#656D7A]">
                <th className="px-6 py-3 font-medium">Штат</th>
                <th className="px-4 py-3 font-medium">Регион</th>
                <th className="px-4 py-3 text-right font-medium">Выборщики</th>
                <th className="px-4 py-3 font-medium">Повестка</th>
                <th className="px-6 py-3 text-right font-medium">Баланс</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9E1]">
              {KEY_SWING_FIPS.map((fips) => {
                const info = STATES_BY_FIPS[fips];
                const m = summary.margins[fips];
                const fmt = formatMarginText(m);
                const isSelected = selected.fips === fips;
                return (
                  <tr
                    key={fips}
                    onClick={() => setSelectedFips(fips)}
                    className={`cursor-pointer transition-colors duration-100 ${
                      isSelected ? 'bg-[#F2F0EA]' : 'hover:bg-[#F8F7F4]'
                    }`}
                  >
                    <td className="px-6 py-3 font-semibold text-[#141820]">{info.nameRu}</td>
                    <td className="px-4 py-3 text-[#555E6B]">{info.region}</td>
                    <td className="px-4 py-3 text-right font-mono tabular text-[#141820]">
                      {info.electors}
                    </td>
                    <td className="px-4 py-3 text-[#434B58]">{info.keyIssue}</td>
                    <td className={`px-6 py-3 text-right font-mono font-semibold tabular ${fmt.toneClass}`}>
                      {fmt.text} · <span className="font-sans text-xs font-normal">{fmt.category}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
