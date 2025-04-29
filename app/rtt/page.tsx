"use client";

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Import types and utilities
import type { Team, Round, ClueTransaction } from "@/types/game";
import { predefinedTargets } from "@/types/game";
import { calculateClueOutput } from "@/lib/gameUtils";

// Import components
import GameHeader from "@/components/RTT/GameHeader";
import TeamSetup from "@/components/RTT/TeamSetup";
import TargetSelection from "@/components/RTT/TargetSelection";

import TeamClueSection from "@/components/RTT/TeamClueSection";
import TeamGuessSection from "@/components/RTT/TeamGuessSection";
import ClueHistory from "@/components/RTT/ClueHistory";
import TimerControl from "@/components/RTT/TimerController";
import RoundControls from "@/components/RTT/RoundControl";
import TeamPointsCard from "@/components/RTT/TeamPointCard";

export default function GameMasterInterface() {
  // State for teams
  const [team1, setTeam1] = useState<Team>({
    name: "Team 1",
    points: 125,
    guesses: [],
    correctGuesses: 0,
    bonusPoints: 0,
  });

  const [team2, setTeam2] = useState<Team>({
    name: "Team 2",
    points: 125,
    guesses: [],
    correctGuesses: 0,
    bonusPoints: 0,
  });

  // State for rounds
  const [rounds, setRounds] = useState<Round[]>([]);
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [currentTarget, setCurrentTarget] = useState<number>(
    predefinedTargets[0]
  );
  const [customTarget, setCustomTarget] = useState<string>("");
  const [useCustomTarget, setUseCustomTarget] = useState<boolean>(false);

  // State for timer
  const [timeRemaining, setTimeRemaining] = useState<number>(120); // 2 minutes in seconds
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // State for clues
  const [team1SelectedClue, setTeam1SelectedClue] = useState<string>("");
  const [team2SelectedClue, setTeam2SelectedClue] = useState<string>("");
  const [team1ClueInput, setTeam1ClueInput] = useState<string>("");
  const [team2ClueInput, setTeam2ClueInput] = useState<string>("");
  const [team1ClueOutput, setTeam1ClueOutput] = useState<string | number>("");
  const [team2ClueOutput, setTeam2ClueOutput] = useState<string | number>("");
  const [clueHistory, setClueHistory] = useState<ClueTransaction[]>([]);

  // State for guesses
  const [team1Guess, setTeam1Guess] = useState<string>("");
  const [team2Guess, setTeam2Guess] = useState<string>("");

  // Save game state to localStorage

  // Load game state from localStorage
  useEffect(() => {
    try {
      const savedState = localStorage.getItem("reachTheTargetGameState");
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        setTeam1(parsedState.team1);
        setTeam2(parsedState.team2);
        setRounds(parsedState.rounds);
        setCurrentRound(parsedState.currentRound);
        setCurrentTarget(parsedState.currentTarget);
        setTimeRemaining(parsedState.timeRemaining);
        setIsTimerRunning(false); // Always start with timer paused
        setClueHistory(parsedState.clueHistory);
      } else {
        initializeRound(1);
      }
    } catch (error) {
      console.error("Error loading game state:", error);
    }
  }, []);

  useEffect(() => {
    if (team1.name && team2.name) {
      const gameState = {
        team1,
        team2,
        rounds,
        currentRound,
        currentTarget,
        timeRemaining,
        isTimerRunning,
        clueHistory,
      };
      localStorage.setItem(
        "reachTheTargetGameState",
        JSON.stringify(gameState)
      );
    }
  }, [
    team1,
    team2,
    rounds,
    currentRound,
    currentTarget,
    timeRemaining,
    isTimerRunning,
    clueHistory,
  ]);

  // Timer effect
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current as NodeJS.Timeout);
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning]);

  // Initialize a new round
  const initializeRound = (roundNumber: number) => {
    const isTiebreaker = roundNumber > 10;
    const newRound: Round = {
      number: roundNumber,
      target:
        predefinedTargets[roundNumber - 1] ||
        Math.floor(Math.random() * 1000) + 1,
      winner: null,
      team1Guesses: [],
      team2Guesses: [],
      cluesPurchased: [],
      timeRemaining: isTiebreaker ? 180 : 120, // 3 minutes for tiebreaker, 2 minutes otherwise
      isActive: false,
      isComplete: false,
    };

    setRounds((prev) => [...prev, newRound]);
    setCurrentTarget(newRound.target);
    setTimeRemaining(newRound.timeRemaining);
    setClueHistory([]);
  };

  // Start the round
  const startRound = () => {
    const target =
      useCustomTarget && customTarget
        ? Number.parseInt(customTarget)
        : currentTarget;

    if (
      useCustomTarget &&
      (!customTarget || isNaN(Number.parseInt(customTarget)))
    ) {
      toast.error("Please enter a valid target number");
      return;
    }

    setCurrentTarget(target);
    setIsTimerRunning(true);

    // Update the current round
    setRounds((prev) =>
      prev.map((round, index) =>
        index === currentRound - 1
          ? { ...round, isActive: true, target: target }
          : round
      )
    );

    toast.success(`Round ${currentRound} started! Target: ${target}`);
  };

  // End the round
  const endRound = (winningTeam?: string) => {
    setIsTimerRunning(false);

    // Update the current round
    setRounds((prev) =>
      prev.map((round, index) =>
        index === currentRound - 1
          ? {
              ...round,
              isActive: false,
              isComplete: true,
              winner: winningTeam || null,
              timeRemaining: timeRemaining,
            }
          : round
      )
    );

    // Award bonus points if there's a winner
    if (winningTeam) {
      if (winningTeam === team1.name) {
        setTeam1((prev) => ({
          ...prev,
          correctGuesses: prev.correctGuesses + 1,
          bonusPoints: prev.bonusPoints + 50,
          points: prev.points + 50,
        }));
        toast.success(
          `${team1.name} guessed correctly and earned 50 bonus points!`
        );
      } else {
        setTeam2((prev) => ({
          ...prev,
          correctGuesses: prev.correctGuesses + 1,
          bonusPoints: prev.bonusPoints + 50,
          points: prev.points + 50,
        }));
        toast.success(
          `${team2.name} guessed correctly and earned 50 bonus points!`
        );
      }
    } else {
      toast.info(
        `Round ${currentRound} ended. No one guessed the target: ${currentTarget}`
      );
    }

    // Move to next round if not the last
    if (currentRound < 11) {
      setCurrentRound((prev) => prev + 1);
      initializeRound(currentRound + 1);
    } else {
      // Game over
      determineWinner();
    }
  };

  // Determine the winner of the game
  const determineWinner = () => {
    if (team1.points > team2.points) {
      toast.success(`${team1.name} wins the game with ${team1.points} points!`);
    } else if (team2.points > team1.points) {
      toast.success(`${team2.name} wins the game with ${team2.points} points!`);
    } else {
      toast.info("The game is tied! A tiebreaker round is needed.");
      // Logic for tiebreaker could be added here
    }
  };

  // Reset the game
  const resetGame = () => {
    if (
      confirm(
        "Are you sure you want to reset the game? All progress will be lost."
      )
    ) {
      setTeam1({
        name: "Team 1",
        points: 125,
        guesses: [],
        correctGuesses: 0,
        bonusPoints: 0,
      });

      setTeam2({
        name: "Team 2",
        points: 125,
        guesses: [],
        correctGuesses: 0,
        bonusPoints: 0,
      });

      setRounds([]);
      setCurrentRound(1);
      setCurrentTarget(predefinedTargets[0]);
      setTimeRemaining(120);
      setIsTimerRunning(false);
      setClueHistory([]);
      setTeam1SelectedClue("");
      setTeam2SelectedClue("");
      setTeam1ClueInput("");
      setTeam2ClueInput("");
      setTeam1ClueOutput("");
      setTeam2ClueOutput("");

      initializeRound(1);
      localStorage.removeItem("reachTheTargetGameState");
      toast.success("Game reset successfully!");
    }
  };

  // Calculate clue output for team 1
  const calculateTeam1ClueOutput = () => {
    if (!team1SelectedClue) {
      toast.error("Please select a clue type first");
      return;
    }

    const clueType = team1SelectedClue;
    const input = team1ClueInput ? Number.parseInt(team1ClueInput) : undefined;
    const requiresInput = [
      "Lower/Upper",
      "Is Divisible By",
      "Modulo Result",
    ].includes(clueType);
    const cost =
      {
        "Lower/Upper": 5,
        "Sum of Digits": 5,
        "Is Divisible By": 2,
        "Last Digit": 10,
        "First Digit": 10,
        "Is Prime": 5,
        "Modulo Result": 10,
        "Product of Digits": 5,
      }[clueType] || 0;

    if (requiresInput && (input === undefined || isNaN(input))) {
      toast.error(`Input required for ${team1SelectedClue} clue`);
      return;
    }

    // Check if team has enough points
    if (team1.points < cost) {
      toast.error(
        `${team1.name} doesn't have enough points to purchase this clue`
      );
      return;
    }

    const output = calculateClueOutput(team1SelectedClue, currentTarget, input);

    // Deduct points
    setTeam1((prev) => ({ ...prev, points: prev.points - cost }));

    // Record the transaction
    const transaction: ClueTransaction = {
      team: team1.name,
      clueType: team1SelectedClue,
      cost,
      input,
      output,
      timestamp: Date.now(),
    };

    setClueHistory((prev) => [...prev, transaction]);
    setTeam1ClueOutput(output);
  };

  // Calculate clue output for team 2
  const calculateTeam2ClueOutput = () => {
    if (!team2SelectedClue) {
      toast.error("Please select a clue type first");
      return;
    }

    const clueType = team2SelectedClue;
    const input = team2ClueInput ? Number.parseInt(team2ClueInput) : undefined;
    const requiresInput = [
      "Lower/Upper",
      "Is Divisible By",
      "Modulo Result",
    ].includes(clueType);
    const cost =
      {
        "Lower/Upper": 5,
        "Sum of Digits": 5,
        "Is Divisible By": 2,
        "Last Digit": 10,
        "First Digit": 10,
        "Is Prime": 5,
        "Modulo Result": 10,
        "Product of Digits": 5,
      }[clueType] || 0;

    if (requiresInput && (input === undefined || isNaN(input))) {
      toast.error(`Input required for ${team2SelectedClue} clue`);
      return;
    }

    // Check if team has enough points
    if (team2.points < cost) {
      toast.error(
        `${team2.name} doesn't have enough points to purchase this clue`
      );
      return;
    }

    const output = calculateClueOutput(team2SelectedClue, currentTarget, input);

    // Deduct points
    setTeam2((prev) => ({ ...prev, points: prev.points - cost }));

    // Record the transaction
    const transaction: ClueTransaction = {
      team: team2.name,
      clueType: team2SelectedClue,
      cost,
      input,
      output,
      timestamp: Date.now(),
    };

    setClueHistory((prev) => [...prev, transaction]);
    setTeam2ClueOutput(output);
  };

  // Handle team guess
  const handleGuess = (team: string, guess: string) => {
    const guessNum = Number.parseInt(guess);

    if (isNaN(guessNum)) {
      toast.error("Please enter a valid number");
      return;
    }

    if (team === team1.name) {
      setTeam1((prev) => ({ ...prev, guesses: [...prev.guesses, guessNum] }));
      setTeam1Guess("");

      setRounds((prev) =>
        prev.map((round, index) =>
          index === currentRound - 1
            ? { ...round, team1Guesses: [...round.team1Guesses, guessNum] }
            : round
        )
      );

      if (guessNum === currentTarget) {
        endRound(team1.name);
      }
    } else {
      setTeam2((prev) => ({ ...prev, guesses: [...prev.guesses, guessNum] }));
      setTeam2Guess("");

      setRounds((prev) =>
        prev.map((round, index) =>
          index === currentRound - 1
            ? { ...round, team2Guesses: [...round.team2Guesses, guessNum] }
            : round
        )
      );

      if (guessNum === currentTarget) {
        endRound(team2.name);
      }
    }

    toast.info(`${team} guessed: ${guessNum}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white p-4 md:p-8">
      <GameHeader />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Game Controls */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="text-white">Game Controls</span>
              <Badge
                variant={isTimerRunning ? "default" : "outline"}
                className="ml-2 text-white"
              >
                Round {currentRound}/11
              </Badge>
            </CardTitle>
            <CardDescription className="text-slate-300">
              Manage the game flow and rounds
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Team Names */}
            <TeamSetup
              team1={team1}
              team2={team2}
              setTeam1={setTeam1}
              setTeam2={setTeam2}
              isTimerRunning={isTimerRunning}
            />

            {/* Target Number */}
            <TargetSelection
              currentTarget={currentTarget}
              setCurrentTarget={setCurrentTarget}
              customTarget={customTarget}
              setCustomTarget={setCustomTarget}
              useCustomTarget={useCustomTarget}
              setUseCustomTarget={setUseCustomTarget}
              isTimerRunning={isTimerRunning}
            />

            {/* Timer */}
            <TimerControl
              timeRemaining={timeRemaining}
              isTimerRunning={isTimerRunning}
              setIsTimerRunning={setIsTimerRunning}
              setTimeRemaining={setTimeRemaining}
              currentRound={currentRound}
            />

            {/* Round Controls */}
            <RoundControls
              startRound={startRound}
              endRound={() => endRound()}
              resetGame={resetGame}
              isTimerRunning={isTimerRunning}
            />
          </CardContent>
        </Card>

        {/* Middle Column - Clues and Guesses */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Clues & Guesses</CardTitle>
            <CardDescription className="text-slate-300">
              Process clue purchases and team guesses
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Team 1 Clue Section */}
            <TeamClueSection
              teamName={team1.name}
              teamPoints={team1.points}
              selectedClue={team1SelectedClue}
              setSelectedClue={setTeam1SelectedClue}
              clueInput={team1ClueInput}
              setClueInput={setTeam1ClueInput}
              clueOutput={team1ClueOutput}
              calculateClueOutput={calculateTeam1ClueOutput}
              color="purple"
            />

            {/* Team 2 Clue Section */}
            <TeamClueSection
              teamName={team2.name}
              teamPoints={team2.points}
              selectedClue={team2SelectedClue}
              setSelectedClue={setTeam2SelectedClue}
              clueInput={team2ClueInput}
              setClueInput={setTeam2ClueInput}
              clueOutput={team2ClueOutput}
              calculateClueOutput={calculateTeam2ClueOutput}
              color="blue"
            />

            <Separator className="bg-slate-600" />

            {/* Guesses Section */}
          </CardContent>
        </Card>

        {/* Right Column - Game Status */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Game Status</CardTitle>
            <CardDescription className="text-slate-300">
              Team points and history
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-4">
              <TeamGuessSection
                teamName={team1.name}
                guess={team1Guess}
                setGuess={setTeam1Guess}
                handleGuess={handleGuess}
                isTimerRunning={isTimerRunning}
                color="purple"
              />

              <TeamGuessSection
                teamName={team2.name}
                guess={team2Guess}
                setGuess={setTeam2Guess}
                handleGuess={handleGuess}
                isTimerRunning={isTimerRunning}
                color="blue"
              />

              <div className="space-y-2 mt-4">
                <h3 className="font-semibold text-white">
                  Current Target:{" "}
                  <span className="text-purple-400">{currentTarget}</span>
                </h3>
                <p className="text-sm text-slate-300">
                  When a team guesses correctly, they earn 50 bonus points and
                  the round ends.
                </p>
              </div>
            </div>
            {/* Team Points */}
            <div className="grid grid-cols-2 gap-4">
              <TeamPointsCard
                teamName={team1.name}
                points={team1.points}
                bonusPoints={team1.bonusPoints}
                color="purple"
              />

              <TeamPointsCard
                teamName={team2.name}
                points={team2.points}
                bonusPoints={team2.bonusPoints}
                color="blue"
              />
            </div>

            {/* Clue History */}
            <ClueHistory clueHistory={clueHistory} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
