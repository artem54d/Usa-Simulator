import { ArrowRight, RotateCcw } from 'lucide-react';
import { PARTY_LABELS } from '../data/world';
import {
  evaluateLegacy,
  formatDebt,
  formatMonthDate,
  formatSignedBillions,
} from '../engine/simulation';
import type { EndingType, GameState } from '../types/game';
import { EditorialImage } from './EditorialImage';

interface EndScreenProps {
  state: GameState;
  onStartSecondTerm: () => void;
  onRestartMenu: () => void;
}

const ENDING_HEADERS: Record<EndingType, { kicker: string; title: string; tone: string }> = {
  REELECTED: {
    kicker: 'Победа на выборах · Второй мандат',
    title: 'Избиратели доверили ещё четыре года',
    tone: 'text-[#1D5C3A]',
  },
  SECOND_TERM_COMPLETE: {
    kicker: 'История · Два полных срока',
    title: 'Завершение исторического президентства',
    tone: 'text-[#1B365D]',
  },
  LOST_ELECTION: {
    kicker: 'Итоги выборов · Передача власти',
    title: 'Президентство завершено после одного срока',
    tone: 'text-[#434B58]',
  },
  IMPEACHED: {
    kicker: 'Экстренный выпуск · Решение Сената',
    title: 'Импичмент и досрочная отставка',
    tone: 'text-[#9A2B2E]',
  },
  ECONOMIC_DEFAULT: {
    kicker: 'Экстренный выпуск · Финансовый кризис',
    title: 'Отставка на фоне обвала экономики',
    tone: 'text-[#9A2B2E]',
  },
  STABILITY_COLLAPSE: {
    kicker: 'Экстренный выпуск · Внутренний кризис',
    title: 'Потеря управляемости и уход с поста',
    tone: 'text-[#9A2B2E]',
  },
  SECURITY_CRISIS: {
    kicker: 'Экстренный выпуск · Национальная безопасность',
    title: 'Стратегический кризис завершил срок',
    tone: 'text-[#9A2B2E]',
  },
};

export function EndScreen({ state, onStartSecondTerm, onRestartMenu }: EndScreenProps) {
  const verdict = evaluateLegacy(state);
  const meta = ENDING_HEADERS[state.ending ?? 'LOST_ELECTION'];
  const canContinueSecondTerm = state.ending === 'REELECTED' && state.termNumber === 1;

  return (
    <main className="min-h-screen bg-[#F5F4F0] px-5 py-10 lg:px-8">
      <article className="mx-auto max-w-[920px] border border-[#DDDAD2] bg-white">
        <div className="border-b border-[#141820] px-6 py-4 sm:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#656D7A]">
            <span>Итоговый архив · Вашингтонский вестник</span>
            <span className="font-mono tabular">
              {state.startYear} — {formatMonthDate(state.startYear, state.month)}
            </span>
          </div>
        </div>

        <EditorialImage
          domain={canContinueSecondTerm || state.ending === 'SECOND_TERM_COMPLETE' ? 'campaign' : 'capitol'}
          className="aspect-[24/9] w-full"
        />

        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <div className={`text-xs font-semibold ${meta.tone}`}>{meta.kicker}</div>
          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#141820] sm:text-4xl">
            {meta.title}
          </h1>
          <p className="mt-2 text-sm text-[#555E6B]">
            {state.presidentName} · {PARTY_LABELS[state.party].full} · Оценка историков:{' '}
            <strong className="font-semibold text-[#141820]">{verdict.rankTitle}</strong>
          </p>

          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#242A34]">
            {verdict.summary}
          </p>

          {/* Summary KPI Grid */}
          <dl className="mt-8 grid grid-cols-2 divide-y divide-[#E4E1D9] border-y border-[#DDDAD2] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="py-4 sm:px-5 sm:first:pl-0">
              <dt className="text-xs text-[#656D7A]">Средний рейтинг</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-[#141820] tabular">
                {verdict.avgApproval}%
              </dd>
            </div>
            <div className="py-4 pl-4 sm:px-5">
              <dt className="text-xs text-[#656D7A]">
                {state.pendingElection ? 'Голоса выборщиков' : 'Итоговая экономика'}
              </dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-[#141820] tabular">
                {state.pendingElection ? `${state.pendingElection.playerElectors} / 538` : state.metrics.economy}
              </dd>
            </div>
            <div className="py-4 sm:px-5">
              <dt className="text-xs text-[#656D7A]">Подписано законов</dt>
              <dd className="mt-1 font-mono text-2xl font-semibold text-[#141820] tabular">
                {verdict.passedLawsCount}
              </dd>
            </div>
            <div className="py-4 pl-4 sm:px-5 sm:last:pr-0">
              <dt className="text-xs text-[#656D7A]">Госдолг</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-[#141820] tabular">
                {formatDebt(state.metrics.debtBillions)}
              </dd>
              <div className="font-mono text-[11px] text-[#656D7A] tabular">
                {formatSignedBillions(verdict.debtChangeBillions)}
              </div>
            </div>
          </dl>

          {/* Key Historical Takeaways */}
          <div className="mt-7">
            <h2 className="font-serif text-lg font-semibold text-[#141820]">Главные итоги срока</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#353C47]">
              {verdict.highlights.map((line, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-mono text-xs text-[#656D7A] mt-0.5">0{i + 1}.</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3 border-t border-[#E4E1D9] pt-6">
            {canContinueSecondTerm && (
              <button
                type="button"
                onClick={onStartSecondTerm}
                className="inline-flex min-h-[46px] items-center gap-2.5 bg-[#1B365D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#132846] whitespace-nowrap"
              >
                <span>Продолжить на второй срок</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onRestartMenu}
              className={`inline-flex min-h-[46px] items-center gap-2 px-6 text-sm font-semibold transition-colors whitespace-nowrap ${
                canContinueSecondTerm
                  ? 'border border-[#141820] bg-white text-[#141820] hover:bg-[#F5F4F0]'
                  : 'bg-[#1B365D] text-white hover:bg-[#132846]'
              }`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Начать новую игру</span>
            </button>
          </div>
        </div>
      </article>
    </main>
  );
}
