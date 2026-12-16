import { DIPLOMATIC_ACTIONS, FOREIGN_POWERS } from '../data/world';
import { getRelationStatus } from '../engine/simulation';
import type { GameState, PowerId } from '../types/game';

interface DiplomacyViewProps {
  state: GameState;
  onDiplomaticAction: (powerId: PowerId, actionId: string) => void;
}

export function DiplomacyView({ state, onDiplomaticAction }: DiplomacyViewProps) {
  return (
    <div className="mx-auto max-w-[1360px] space-y-7 px-5 py-7 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDDAD2] pb-5">
        <div>
          <div className="text-xs text-[#656D7A]">Государственный департамент США</div>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-[-0.015em] text-[#141820]">
            Внешняя политика и союзники
          </h1>
        </div>
        <div className="text-sm text-[#434B58]">
          Доступно политического капитала:{' '}
          <span className="font-mono font-semibold text-[#141820] tabular">{state.metrics.capital} ПК</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {FOREIGN_POWERS.map((power) => {
          const score = state.relations[power.id];
          const status = getRelationStatus(score);
          const actions = DIPLOMATIC_ACTIONS.filter((a) => a.forTypes.includes(power.type));

          const toneText =
            status.tone === 'good'
              ? 'text-[#1D5C3A]'
              : status.tone === 'warn'
                ? 'text-[#8C5A00]'
                : status.tone === 'bad'
                  ? 'text-[#9A2B2E]'
                  : 'text-[#434B58]';

          const barTone =
            status.tone === 'good'
              ? 'bg-[#1D5C3A]'
              : status.tone === 'warn'
                ? 'bg-[#A67417]'
                : status.tone === 'bad'
                  ? 'bg-[#9A2B2E]'
                  : 'bg-[#5E6673]';

          return (
            <article
              key={power.id}
              className="flex flex-col justify-between border border-[#DDDAD2] bg-white p-6"
            >
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#656D7A]">
                  <span>{power.regionLabel}</span>
                  <span className="font-mono">{power.tradeNote}</span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-3">
                  <h2 className="font-serif text-2xl font-semibold text-[#141820]">{power.name}</h2>
                  <div className="text-right whitespace-nowrap tabular">
                    <span className="font-mono text-xl font-semibold text-[#141820]">{score}</span>
                    <span className={`ml-2 text-xs font-semibold ${toneText}`}>{status.label}</span>
                  </div>
                </div>

                <div className="mt-3 h-[4px] w-full overflow-hidden bg-[#ECEAE3]">
                  <div
                    className={`h-full origin-left transition-transform duration-300 ${barTone}`}
                    style={{ transform: `scaleX(${score / 100})` }}
                  />
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#434B58]">{power.summary}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E4E1D9] pt-4">
                {actions.map((action) => {
                  const key = `${power.id}:${action.id}`;
                  const readyAt = state.diplomacyCooldowns[key] ?? 0;
                  const wait = Math.max(0, readyAt - state.month);
                  const canRun = wait === 0 && state.metrics.capital >= action.capitalCost;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      disabled={!canRun}
                      title={action.description}
                      onClick={() => onDiplomaticAction(power.id, action.id)}
                      className={`min-h-[38px] border px-3.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                        canRun
                          ? action.id === 'pressure'
                            ? 'border-[#A63437] text-[#9A2B2E] hover:bg-[#9A2B2E] hover:text-white'
                            : 'border-[#1B365D] text-[#1B365D] hover:bg-[#1B365D] hover:text-white'
                          : 'border-[#E4E1D9] bg-[#F7F6F2] text-[#9298A3] cursor-not-allowed'
                      }`}
                    >
                      {wait > 0
                        ? `${action.label} (${wait} мес.)`
                        : `${action.label} · ${action.capitalCost} ПК`}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
