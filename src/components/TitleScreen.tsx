import { ArrowRight, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { BACKGROUNDS, CANDIDATE_NAMES, DIFFICULTIES, PARTY_LABELS } from '../data/world';
import { formatMonthDate } from '../engine/simulation';
import type {
  BackgroundId,
  CareerRecords,
  DifficultyId,
  GameState,
  Party,
  SetupConfig,
} from '../types/game';
import { EditorialImage } from './EditorialImage';

interface TitleScreenProps {
  savedGame: GameState | null;
  records: CareerRecords;
  onStartNew: (config: SetupConfig) => void;
  onContinue: () => void;
}

export function TitleScreen({ savedGame, records, onStartNew, onContinue }: TitleScreenProps) {
  const [name, setName] = useState(CANDIDATE_NAMES[0]);
  const [party, setParty] = useState<Party>('dem');
  const [background, setBackground] = useState<BackgroundId>('governor');
  const [difficulty, setDifficulty] = useState<DifficultyId>('realistic');

  const shuffleName = () => {
    const others = CANDIDATE_NAMES.filter((n) => n !== name);
    setName(others[Math.floor(Math.random() * others.length)] ?? CANDIDATE_NAMES[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartNew({
      presidentName: name.trim() || CANDIDATE_NAMES[0],
      party,
      background,
      difficulty,
    });
  };

  return (
    <main className="min-h-screen bg-[#F5F4F0]">
      <div className="mx-auto grid min-h-screen max-w-[1440px] grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Left Setup Column */}
        <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-7 lg:px-16 lg:py-12">
          <div className="mx-auto w-full max-w-[580px]">
            <p className="text-xs text-[#656D7A]">
              Политическая стратегия · 48 месяцев · 50 штатов и 538 выборщиков
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2.5rem,4.6vw,4rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#141820]">
              Овальный кабинет
            </h1>
            <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-[#434B58]">
              Примите присягу президента США. Проводите законы через Конгресс, удерживайте бюджет и союзников, отвечайте на кризисы и выиграйте борьбу за 270 голосов выборщиков.
            </p>

            {savedGame && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-[#1B365D]/30 bg-white px-4 py-3">
                <div className="text-sm">
                  <span className="font-semibold text-[#141820]">{savedGame.presidentName}</span>
                  <span className="mx-2 text-[#9AA0AA]" aria-hidden="true">·</span>
                  <span className="text-[#555E6B]">
                    {PARTY_LABELS[savedGame.party].short} · {formatMonthDate(savedGame.startYear, savedGame.month)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onContinue}
                  className="min-h-[38px] border border-[#1B365D] px-4 text-xs font-semibold text-[#1B365D] transition-colors duration-150 hover:bg-[#1B365D] hover:text-white whitespace-nowrap"
                >
                  Продолжить срок
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-6 border-t border-[#DDDAD2] pt-6">
              {/* Name */}
              <div>
                <label htmlFor="president-name" className="block text-xs font-medium text-[#434B58]">
                  Имя президента
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="president-name"
                    type="text"
                    maxLength={40}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Введите имя и фамилию"
                    className="min-h-[44px] w-full border border-[#CFCAC0] bg-white px-3.5 text-sm font-medium text-[#141820] placeholder:text-[#8E95A0] focus:border-[#1B365D] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={shuffleName}
                    aria-label="Случайное имя"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#CFCAC0] bg-white px-3.5 text-xs font-medium text-[#434B58] transition-colors duration-150 hover:border-[#141820] hover:text-[#141820] whitespace-nowrap shrink-0"
                  >
                    <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Другое имя</span>
                  </button>
                </div>
              </div>

              {/* Party & Difficulty row */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <span className="block text-xs font-medium text-[#434B58]">Партия</span>
                  <div className="mt-2 grid grid-cols-2 border border-[#CFCAC0] bg-white p-0.5">
                    {(
                      [
                        ['dem', 'Демократы'],
                        ['rep', 'Республиканцы'],
                      ] as const
                    ).map(([id, label]) => {
                      const active = party === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setParty(id)}
                          aria-pressed={active}
                          className={`min-h-[40px] px-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                            active
                              ? id === 'dem'
                                ? 'bg-[#255592] text-white'
                                : 'bg-[#A63437] text-white'
                              : 'text-[#434B58] hover:text-[#141820]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#434B58]">Сложность</span>
                  <div className="mt-2 grid grid-cols-3 border border-[#CFCAC0] bg-white p-0.5">
                    {DIFFICULTIES.map((d) => {
                      const active = difficulty === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDifficulty(d.id)}
                          aria-pressed={active}
                          className={`min-h-[40px] px-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                            active
                              ? 'bg-[#1B365D] text-white'
                              : 'text-[#434B58] hover:text-[#141820]'
                          }`}
                        >
                          {d.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Background Selector */}
              <div>
                <span className="block text-xs font-medium text-[#434B58]">Политический опыт</span>
                <div className="mt-2 divide-y divide-[#E4E1D9] border border-[#CFCAC0] bg-white">
                  {BACKGROUNDS.map((bg) => {
                    const active = background === bg.id;
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setBackground(bg.id)}
                        aria-pressed={active}
                        className={`flex w-full items-baseline justify-between gap-4 px-4 py-3 text-left transition-colors duration-150 ${
                          active ? 'bg-[#ECEAE3]' : 'hover:bg-[#F8F7F3]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#141820]">{bg.title}</div>
                          <div className="text-xs text-[#555E6B]">{bg.bonusText}</div>
                        </div>
                        <span
                          className={`text-xs font-medium whitespace-nowrap ${
                            active ? 'text-[#1B365D]' : 'text-[#969DA8]'
                          }`}
                        >
                          {active ? 'Выбрано' : 'Выбрать'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <span className="text-xs text-[#656D7A]">
                  {DIFFICULTIES.find((d) => d.id === difficulty)?.note}
                </span>
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 bg-[#1B365D] px-7 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#132846] sm:w-auto whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
                >
                  <span>Начать срок</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>

          <footer className="mx-auto mt-8 flex w-full max-w-[580px] flex-wrap items-center justify-between gap-3 border-t border-[#DDDAD2] pt-4 text-xs text-[#656D7A] tabular">
            {records.gamesCompleted > 0 ? (
              <span>
                Завершено сроков: {records.gamesCompleted} · Побед: {records.electionsWon} · Рекорд:{' '}
                {records.bestElectors > 0 ? `${records.bestElectors} выб.` : `${records.bestApproval}% рейтинга`}
              </span>
            ) : (
              <span>Прогресс автоматически сохраняется в браузере.</span>
            )}
            <span className="font-mono">Январь 2029</span>
          </footer>
        </div>

        {/* Right Full-Height Archival Photo */}
        <div className="min-h-[340px] lg:col-span-5 lg:min-h-screen">
          <EditorialImage
            domain="hero"
            className="h-full w-full lg:h-full"
            showCaption
          />
        </div>
      </div>
    </main>
  );
}
