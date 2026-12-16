import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BriefingView } from './components/BriefingView';
import { ChronicleView } from './components/ChronicleView';
import { CongressView } from './components/CongressView';
import { DiplomacyView } from './components/DiplomacyView';
import { ElectionNightView } from './components/ElectionNightView';
import { ElectoralMapView } from './components/ElectoralMapView';
import { EndScreen } from './components/EndScreen';
import { MetricsStrip } from './components/MetricsStrip';
import { PauseMenuModal } from './components/PauseMenuModal';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import {
  advanceMonth,
  applyDiplomaticAction,
  applyEventChoice,
  applyExecutiveAction,
  applySotuPriority,
  applyStateAction,
  calculateElectoralSummary,
  clearSavedGame,
  createInitialState,
  finalizeElectionNight,
  loadRecords,
  loadSavedGame,
  lobbyBill,
  recordCompletedRun,
  saveGame,
  setBudgetLever,
  startSecondTerm,
  voteOnBill,
} from './engine/simulation';
import type {
  ActiveTab,
  BudgetLevel,
  BudgetLeverKey,
  CareerRecords,
  GameState,
  PowerId,
  SetupConfig,
} from './types/game';
import { sound } from './utils/audio';

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [savedGame, setSavedGame] = useState<GameState | null>(() => loadSavedGame());
  const [records, setRecords] = useState<CareerRecords>(() => loadRecords());
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => sound.isEnabled());
  const recordedEndingRef = useRef<string | null>(null);

  // Persist active games automatically
  useEffect(() => {
    if (!gameState) return;
    if (gameState.phase === 'PLAYING') {
      saveGame(gameState);
      setSavedGame(gameState);
    } else if (gameState.phase === 'GAME_OVER' && gameState.ending) {
      const key = `${gameState.presidentName}:${gameState.month}:${gameState.ending}`;
      if (recordedEndingRef.current !== key) {
        recordedEndingRef.current = key;
        setRecords(recordCompletedRun(gameState));
        clearSavedGame();
        setSavedGame(null);
      }
    }
  }, [gameState]);

  // Auto-clear metric delta indicator after brief visual cue
  useEffect(() => {
    if (!gameState?.lastFlash) return;
    const flashId = gameState.lastFlash.id;
    const timer = window.setTimeout(() => {
      setGameState((prev) =>
        prev && prev.lastFlash?.id === flashId ? { ...prev, lastFlash: null } : prev
      );
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [gameState?.lastFlash]);

  const handleStartNew = useCallback((config: SetupConfig) => {
    sound.playFanfare(true);
    recordedEndingRef.current = null;
    const fresh = createInitialState(config);
    saveGame(fresh);
    setSavedGame(fresh);
    setGameState(fresh);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const handleContinue = useCallback(() => {
    if (!savedGame) return;
    sound.playClick();
    setGameState({ ...savedGame, phase: 'PLAYING' });
    window.scrollTo({ top: 0 });
  }, [savedGame]);

  const handleSelectTab = useCallback((tab: ActiveTab) => {
    sound.playClick();
    setGameState((prev) => (prev ? { ...prev, activeTab: tab } : prev));
    window.scrollTo({ top: 0 });
  }, []);

  const handleChooseEvent = useCallback((choiceIndex: number) => {
    sound.playDecision();
    setGameState((prev) => (prev ? applyEventChoice(prev, choiceIndex) : prev));
  }, []);

  const handleChooseSotu = useCallback((priorityId: string) => {
    sound.playDecision();
    setGameState((prev) => (prev ? applySotuPriority(prev, priorityId) : prev));
  }, []);

  const handleAdvanceMonth = useCallback(() => {
    sound.playTurnMonth();
    setGameState((prev) => {
      if (!prev) return prev;
      const next = advanceMonth(prev);
      if (next.phase === 'GAME_OVER') {
        sound.playFanfare(next.ending === 'SECOND_TERM_COMPLETE');
      }
      return next;
    });
    window.scrollTo({ top: 0 });
  }, []);

  const handleExecutiveAction = useCallback((actionId: string) => {
    sound.playClick();
    setGameState((prev) => (prev ? applyExecutiveAction(prev, actionId) : prev));
  }, []);

  const handleLobbyBill = useCallback((billId: string) => {
    sound.playClick();
    setGameState((prev) => (prev ? lobbyBill(prev, billId) : prev));
  }, []);

  const handleVoteBill = useCallback((billId: string) => {
    setGameState((prev) => {
      if (!prev) return prev;
      const { nextState, passed } = voteOnBill(prev, billId);
      sound.playGavel(passed);
      return nextState;
    });
  }, []);

  const handleSetBudget = useCallback((lever: BudgetLeverKey, level: BudgetLevel) => {
    sound.playClick();
    setGameState((prev) => (prev ? setBudgetLever(prev, lever, level) : prev));
  }, []);

  const handleDiplomaticAction = useCallback((powerId: PowerId, actionId: string) => {
    sound.playDecision();
    setGameState((prev) => (prev ? applyDiplomaticAction(prev, powerId, actionId) : prev));
  }, []);

  const handleStateAction = useCallback((fips: string, actionType: 'visit' | 'grant') => {
    sound.playClick();
    setGameState((prev) => (prev ? applyStateAction(prev, fips, actionType) : prev));
  }, []);

  const handleFinishElectionNight = useCallback(() => {
    sound.playClick();
    setGameState((prev) => (prev ? finalizeElectionNight(prev) : prev));
    window.scrollTo({ top: 0 });
  }, []);

  const handleStartSecondTerm = useCallback(() => {
    sound.playFanfare(true);
    recordedEndingRef.current = null;
    setGameState((prev) => (prev ? startSecondTerm(prev) : prev));
    window.scrollTo({ top: 0 });
  }, []);

  const handleReturnToTitle = useCallback(() => {
    sound.playClick();
    setMenuOpen(false);
    setGameState(null);
    window.scrollTo({ top: 0 });
  }, []);

  const handleResetTerm = useCallback(() => {
    if (!gameState) return;
    handleStartNew({
      presidentName: gameState.presidentName,
      party: gameState.party,
      background: gameState.background,
      difficulty: gameState.difficulty,
    });
  }, [gameState, handleStartNew]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      sound.setEnabled(next);
      if (next) sound.playClick();
      return next;
    });
  }, []);

  const projectedElectors = useMemo(() => {
    if (!gameState) return 270;
    return calculateElectoralSummary(gameState).playerProjected;
  }, [gameState]);

  if (!gameState || gameState.phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        savedGame={savedGame}
        records={records}
        onStartNew={handleStartNew}
        onContinue={handleContinue}
      />
    );
  }

  if (gameState.phase === 'ELECTION_NIGHT' && gameState.pendingElection) {
    return (
      <ElectionNightView
        presidentName={gameState.presidentName}
        playerParty={gameState.party}
        outcome={gameState.pendingElection}
        onFinish={handleFinishElectionNight}
      />
    );
  }

  if (gameState.phase === 'GAME_OVER') {
    return (
      <EndScreen
        state={gameState}
        onStartSecondTerm={handleStartSecondTerm}
        onRestartMenu={handleReturnToTitle}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#141820]">
      <TopBar
        activeTab={gameState.activeTab}
        onSelectTab={handleSelectTab}
        onOpenMenu={() => {
          sound.playClick();
          setMenuOpen(true);
        }}
      />

      <MetricsStrip state={gameState} />

      <main className="pb-14">
        {gameState.activeTab === 'briefing' && (
          <BriefingView
            state={gameState}
            onChooseEvent={handleChooseEvent}
            onChooseSotu={handleChooseSotu}
            onAdvanceMonth={handleAdvanceMonth}
            onExecutiveAction={handleExecutiveAction}
            onOpenMap={() => handleSelectTab('map')}
            projectedElectors={projectedElectors}
          />
        )}

        {gameState.activeTab === 'congress' && (
          <CongressView
            state={gameState}
            onLobbyBill={handleLobbyBill}
            onVoteBill={handleVoteBill}
            onSetBudget={handleSetBudget}
          />
        )}

        {gameState.activeTab === 'map' && (
          <ElectoralMapView
            state={gameState}
            onStateAction={handleStateAction}
          />
        )}

        {gameState.activeTab === 'diplomacy' && (
          <DiplomacyView
            state={gameState}
            onDiplomaticAction={handleDiplomaticAction}
          />
        )}

        {gameState.activeTab === 'chronicle' && <ChronicleView state={gameState} />}
      </main>

      <PauseMenuModal
        open={menuOpen}
        state={gameState}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onClose={() => setMenuOpen(false)}
        onReturnToTitle={handleReturnToTitle}
        onResetTerm={handleResetTerm}
      />
    </div>
  );
}
