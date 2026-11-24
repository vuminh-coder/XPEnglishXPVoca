"use client";

import React, { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { PageEntranceWrapper, MotionItem } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { GameSuiteNavTabs } from "@/shared/components/layout/nav-tabs/GameSuiteNavTabs";
import {
  usePvPBattle,
  PvPLobby,
  PvPMatchmaking,
  PvPArena,
  PvPResults,
} from "@/features/pvp";
import {
  isPvPSoundEnabled,
  setPvPSoundEnabled,
} from "@/features/pvp/utils/pvpSoundEngine";

export default function PvpQuizArenaPage() {
  const {
    matchType,
    setMatchType,
    gameState,
    difficulty,
    setDifficulty,
    gameMode,
    setGameMode,
    roomCodeInput,
    setRoomCodeInput,
    roomCode,
    isHost,
    isRoomLoading,
    roomError,
    copiedCode,
    roomCountdown,
    roomGuestName,
    searchTime,
    matchedOpponent,
    questions,
    currentQuestionIndex,
    timer,
    maxTimer,
    answered,
    selectedOptionId,
    userScore,
    opponentScore,
    userResults,
    oppResults,
    opponentStatus,
    spellingInput,
    scrambledLetters,
    usedTileIndices,
    xpAwarded,
    coinsAwarded,
    levelUp,
    startMatch,
    handleCreateRoom,
    handleJoinRoom,
    handleHostStartRoom,
    handleCopyCode,
    handleSelectOption,
    handleLetterClick,
    handleRemoveLastLetter,
    handleGiveUp,
    handleCancelLobbyAction,
    handleRematch,
    handleReturnLobby,
    playWordAudio,
    matchStats,
    recentMatches,
    isLoadingHistory,
  } = usePvPBattle();

  const [soundEnabled, setSoundEnabled] = useState(() => isPvPSoundEnabled());

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setPvPSoundEnabled(next);
  };

  const currentPackage = questions[currentQuestionIndex] || questions[0];

  return (
    <PageEntranceWrapper className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] text-slate-900 dark:text-slate-100 pb-24 sm:pb-14 font-sans antialiased">
      <AppTopHeader
        showGamificationStats={false}
        hideMobileSearch={true}
        rightDesktopContent={
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Tắt âm thanh đấu trường" : "Bật âm thanh đấu trường"}
            className="h-8 px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
                <span>Âm thanh: Bật</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Âm thanh: Tắt</span>
              </>
            )}
          </button>
        }
      >
        <GameSuiteNavTabs />
      </AppTopHeader>

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <MotionItem>
          {gameState === "lobby" && (
            <PvPLobby
              matchType={matchType}
              setMatchType={setMatchType}
              gameMode={gameMode}
              setGameMode={setGameMode}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              onStartMatch={startMatch}
              roomCodeInput={roomCodeInput}
              setRoomCodeInput={setRoomCodeInput}
              onJoinRoom={handleJoinRoom}
              onCreateRoom={handleCreateRoom}
              isRoomLoading={isRoomLoading}
              roomError={roomError}
              matchStats={matchStats}
              recentMatches={recentMatches}
              isLoadingHistory={isLoadingHistory}
              soundEnabled={soundEnabled}
              onToggleSound={toggleSound}
            />
          )}

          {(gameState === "searching" ||
            gameState === "room_created" ||
            gameState === "starting_count") && (
            <PvPMatchmaking
              gameState={gameState}
              searchTime={searchTime}
              matchedOpponent={matchedOpponent}
              onCancel={handleCancelLobbyAction}
              roomCode={roomCode}
              roomGuestName={roomGuestName}
              copiedCode={copiedCode}
              onCopyRoomCode={handleCopyCode}
              isHost={isHost}
              onHostStartGame={handleHostStartRoom}
              countdown={roomCountdown}
            />
          )}

          {gameState === "battle" && currentPackage && (
            <PvPArena
              currentQuestionIndex={currentQuestionIndex}
              totalQuestions={questions.length}
              currentPackage={currentPackage}
              gameMode={gameMode}
              timer={timer}
              maxTimer={maxTimer}
              userScore={userScore}
              opponentScore={opponentScore}
              opponent={matchedOpponent}
              opponentStatus={opponentStatus}
              userResults={userResults}
              oppResults={oppResults}
              selectedOptionId={selectedOptionId}
              answered={answered}
              onSelectOption={handleSelectOption}
              onPlayAudio={() => playWordAudio(currentPackage.question.word)}
              onGiveUp={handleGiveUp}
              spellingInput={spellingInput}
              onRemoveLastLetter={handleRemoveLastLetter}
              scrambledLetters={scrambledLetters}
              usedTileIndices={usedTileIndices}
              onLetterClick={handleLetterClick}
              soundEnabled={soundEnabled}
              onToggleSound={toggleSound}
            />
          )}

          {gameState === "results" && (
            <PvPResults
              userScore={userScore}
              oppScore={opponentScore}
              opponent={matchedOpponent}
              xpAwarded={xpAwarded}
              coinsAwarded={coinsAwarded}
              levelUp={levelUp}
              onRematch={handleRematch}
              onReturnLobby={handleReturnLobby}
            />
          )}
        </MotionItem>
      </div>
    </PageEntranceWrapper>
  );
}
