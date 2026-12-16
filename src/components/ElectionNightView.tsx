import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { KEY_SWING_FIPS, STATES_BY_FIPS, TOTAL_ELECTORS, WAVE_LABELS } from '../data/states';
import type { ElectionOutcome, Party } from '../types/game';
import { sound } from '../utils/audio';
import { USMapSvg } from './USMapSvg';

interface ElectionNightViewProps {
  presidentName: string;
  playerParty: Party;
  outcome: ElectionOutcome;
  onFinish: () => void;
}

export function ElectionNightView({
  presidentName,
  playerParty,
  outcome,
  onFinish,
}: ElectionNightViewProps) {
  const [wave, setWave] = useState(0);

  useEffect(() => {
    if (wave >= 5) return;
    const timer = window.setTimeout(() => {
      setWave((prev) => {
        const next = Math.min(5, prev + 1);
        if (next === 5) {
          sound.playFanfare(outcome.playerWon);
        } else {
          sound.playClick();
        }
        return next;
      });
    }, wave === 0 ? 550 : 1200);
    return () => window.clearTimeout(timer);
  }, [wave, outcome.playerWon]);

  const { revealedSet, demCount, repCount, margins, winners } = useMemo(() => {
    const rev = new Set<string>();
    const m: Record<string, number> = {};
    const w: Record<string, Party> = {};
    let dem = 0;
    let rep = 0;

    for (const s of outcome.states) {
      m[s.fips] = s.margin;
      w[s.fips] = s.winner;
      if (s.wave <= wave) {
        rev.add(s.fips);
        if (s.winner === 'dem') dem += s.electors;
        else rep += s.electors;
      }
    }
    return { revealedSet: rev, demCount: dem, repCount: rep, margins: m, winners: w };
  }, [outcome.states, wave]);

  const demName = playerParty === 'dem' ? presidentName : outcome.rivalName;
  const repName = playerParty === 'rep' ? presidentName : outcome.rivalName;
  const complete = wave >= 5;

  const swingResults = KEY_SWING_FIPS.map((fips) => outcome.states.find((s) => s.fips === fips)!).filter(Boolean);

  return (
    <main className="min-h-screen bg-[#F5F4F0] px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-[1220px] space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141820] pb-5">
          <div>
            <div className="text-xs text-[#656D7A]">
              Специальный выпуск · Президентские выборы {outcome.year} года
            </div>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#141820] sm:text-4xl">
              {complete
                ? outcome.playerWon
                  ? `${presidentName} выигрывает выборы`
                  : `${outcome.rivalName} одерживает победу`
                : `Ночь подсчёта голосов: ${WAVE_LABELS[Math.max(1, wave)]}`}
            </h1>
          </div>

          {!complete ? (
            <button
              type="button"
              onClick={() => {
                setWave(5);
                sound.playFanfare(outcome.playerWon);
              }}
              className="min-h-[40px] border border-[#141820] bg-white px-4 text-xs font-semibold text-[#141820] transition-colors hover:bg-[#141820] hover:text-white whitespace-nowrap"
            >
              Показать итоговый результат
            </button>
          ) : (
            <button
              type="button"
              onClick={onFinish}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#1B365D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#132846] whitespace-nowrap"
            >
              <span>Итоги срока</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </header>

        {/* Live Electoral Scoreboard */}
        <section className="border border-[#DDDAD2] bg-white p-6">
          <div className="grid grid-cols-2 gap-6 items-end">
            <div>
              <div className="text-xs text-[#555E6B]">
                Демократическая партия{playerParty === 'dem' ? ' · Вы' : ''}
              </div>
              <div className="mt-0.5 font-serif text-xl font-semibold text-[#141820]">{demName}</div>
              <div className="mt-1 flex items-baseline gap-3 tabular">
                <span className="font-mono text-4xl font-semibold text-[#255592]">{demCount}</span>
                {complete && (
                  <span className="font-mono text-xs text-[#555E6B]">{outcome.popularDemPct}% голосов</span>
                )}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-[#555E6B]">
                {playerParty === 'rep' ? 'Вы · ' : ''}Республиканская партия
              </div>
              <div className="mt-0.5 font-serif text-xl font-semibold text-[#141820]">{repName}</div>
              <div className="mt-1 flex items-baseline justify-end gap-3 tabular">
                {complete && (
                  <span className="font-mono text-xs text-[#555E6B]">{outcome.popularRepPct}% голосов</span>
                )}
                <span className="font-mono text-4xl font-semibold text-[#A63437]">{repCount}</span>
              </div>
            </div>
          </div>

          <div className="relative mt-5 flex h-4 w-full justify-between overflow-hidden bg-[#ECEAE3]">
            <div
              className="h-full bg-[#255592] origin-left transition-transform duration-500"
              style={{ width: '100%', transform: `scaleX(${demCount / TOTAL_ELECTORS})`, position: 'absolute', left: 0 }}
            />
            <div
              className="h-full bg-[#A63437] origin-right transition-transform duration-500"
              style={{ width: '100%', transform: `scaleX(${repCount / TOTAL_ELECTORS})`, position: 'absolute', right: 0 }}
            />
            <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#141820]" />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-[#656D7A] tabular">
            <span>Обработано волн: {wave} из 5</span>
            <span className="font-medium text-[#141820]">Порог победы: 270</span>
            <span>Подсчитано: {demCount + repCount} / {TOTAL_ELECTORS}</span>
          </div>
        </section>

        {/* Map + Key Calls */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="border border-[#DDDAD2] bg-white p-5 lg:col-span-8">
            <USMapSvg
              margins={margins}
              winnersOverride={winners}
              revealedFips={revealedSet}
              playerParty={playerParty}
              interactive={false}
            />
          </div>

          <aside className="border border-[#DDDAD2] bg-white p-6 lg:col-span-4">
            <h2 className="font-serif text-lg font-semibold text-[#141820]">Спорные штаты</h2>
            <div className="mt-3 divide-y divide-[#ECE9E1] text-sm">
              {swingResults.map((res) => {
                const info = STATES_BY_FIPS[res.fips];
                const isCalled = revealedSet.has(res.fips);
                return (
                  <div key={res.fips} className="flex items-baseline justify-between py-2.5 tabular">
                    <div>
                      <span className="font-medium text-[#141820]">{info.nameRu}</span>
                      <span className="ml-1.5 font-mono text-xs text-[#656D7A]">({info.electors})</span>
                    </div>
                    {isCalled ? (
                      <span
                        className={`font-mono text-xs font-semibold ${
                          res.winner === 'dem' ? 'text-[#255592]' : 'text-[#A63437]'
                        }`}
                      >
                        {res.winner === 'dem' ? 'Дем.' : 'Респ.'} +{Math.abs(res.margin).toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-xs text-[#8A919E]">Идёт подсчёт</span>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
