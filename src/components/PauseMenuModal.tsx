import { Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import { BACKGROUNDS, DIFFICULTIES, PARTY_LABELS } from '../data/world';
import { formatMonthDate } from '../engine/simulation';
import type { GameState } from '../types/game';

interface PauseMenuModalProps {
  open: boolean;
  state: GameState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onReturnToTitle: () => void;
  onResetTerm: () => void;
}

export function PauseMenuModal({
  open,
  state,
  soundEnabled,
  onToggleSound,
  onClose,
  onReturnToTitle,
  onResetTerm,
}: PauseMenuModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const bgLabel = BACKGROUNDS.find((b) => b.id === state.background)?.title ?? state.background;
  const diffLabel = DIFFICULTIES.find((d) => d.id === state.difficulty)?.title ?? state.difficulty;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141820]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-menu-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmReset(false);
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-[#DDDAD2] bg-white p-6 sm:p-8 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between border-b border-[#DDDAD2] pb-4">
            <h2 id="pause-menu-title" className="font-serif text-2xl font-semibold text-[#141820]">
              Меню
            </h2>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onClose();
              }}
              aria-label="Закрыть меню"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#DDDAD2] text-[#141820] hover:bg-[#F5F4F0]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <dl className="mt-5 divide-y divide-[#ECE9E1] text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#555E6B]">Президент</dt>
              <dd className="font-semibold text-[#141820]">{state.presidentName}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#555E6B]">Партия</dt>
              <dd className="text-[#141820]">{PARTY_LABELS[state.party].plural}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#555E6B]">Профиль</dt>
              <dd className="text-[#141820]">{bgLabel}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#555E6B]">Сложность</dt>
              <dd className="text-[#141820]">{diffLabel}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#555E6B]">Дата</dt>
              <dd className="font-mono text-[#141820] tabular">
                {formatMonthDate(state.startYear, state.month)}
              </dd>
            </div>
          </dl>

          {/* Sound Toggle */}
          <div className="mt-6 flex items-center justify-between border-y border-[#E4E1D9] py-4">
            <div>
              <div className="text-sm font-semibold text-[#141820]">Звуковые эффекты</div>
              <div className="text-xs text-[#656D7A]">Мягкие сигналы при решениях и голосованиях</div>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="inline-flex min-h-[38px] items-center gap-2 border border-[#CFCAC0] px-3.5 text-xs font-semibold text-[#141820] hover:border-[#141820] whitespace-nowrap"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{soundEnabled ? 'Вкл' : 'Выкл'}</span>
            </button>
          </div>

          {/* Concise Rules */}
          <div className="mt-6">
            <h3 className="font-serif text-base font-semibold text-[#141820]">Краткие правила</h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#434B58]">
              <li>Каждый месяц на стол ложится новый доклад. После выбора решения вы увидите отклик прессы и сможете перейти к следующему месяцу.</li>
              <li>Политический капитал (ПК) восстанавливается каждый месяц. Тратьте его на лоббирование законов, дипломатию, визиты в спорные штаты и решения аппарата.</li>
              <li>В ноябре второго года проходят промежуточные выборы в Конгресс, а в ноябре четвёртого — борьба за 270 голосов выборщиков.</li>
              <li>Не допускайте падения экономики, стабильности или безопасности до нуля, роста госдолга выше $49 трлн и критического риска импичмента.</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 space-y-2.5 border-t border-[#DDDAD2] pt-5">
          <p className="text-xs text-[#656D7A]">Текущая партия сохраняется автоматически.</p>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onReturnToTitle();
            }}
            className="min-h-[42px] w-full border border-[#1B365D] bg-white px-4 text-sm font-semibold text-[#1B365D] transition-colors hover:bg-[#1B365D] hover:text-white"
          >
            Выйти на главный экран
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[42px] w-full border border-[#CFCAC0] px-4 text-sm font-semibold text-[#9A2B2E] transition-colors hover:border-[#9A2B2E]"
            >
              Начать срок заново
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] border border-[#CFCAC0] px-3 text-xs font-semibold text-[#434B58] hover:text-[#141820]"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetTerm();
                }}
                className="min-h-[42px] bg-[#9A2B2E] px-3 text-xs font-semibold text-white hover:bg-[#7D2225]"
              >
                Подтвердить сброс
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
