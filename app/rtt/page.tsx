"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Trophy, RotateCcw, Save, AlertCircle } from "lucide-react";
import { toast, Toaster } from "sonner";

// Define types
interface Team {
  name: string;
  points: number;
  guesses: number[];
  correctGuesses: number;
  bonusPoints: number;
}

interface Round {
  number: number;
  target: number;
  winner: string | null;
  team1Guesses: number[];
  team2Guesses: number[];
  cluesPurchased: ClueTransaction[];
  timeRemaining: number;
  isActive: boolean;
  isComplete: boolean;
}

interface ClueTransaction {
  team: string;
  clueType: string;
  cost: number;
  input?: number;
  output: string | number;
  timestamp: number;
}

interface ClueType {
  name: string;
  cost: number;
  requiresInput: boolean;
}

// Define clue types
const clueTypes: ClueType[] = [
  { name: "Lower/Upper", cost: 5, requiresInput: true },
  { name: "Sum of Digits", cost: 5, requiresInput: false },
  { name: "Is Divisible By", cost: 2, requiresInput: true },
  { name: "Last Digit", cost: 10, requiresInput: false },
  { name: "First Digit", cost: 10, requiresInput: false },
  { name: "Is Prime", cost: 5, requiresInput: false },
  { name: "Modulo Result", cost: 10, requiresInput: true },
  { name: "Product of Digits", cost: 5, requiresInput: false },
];

// Sample predefined targets
const predefinedTargets = [
  42, 123, 777, 100, 256, 512, 1024, 99, 888, 333, 555,
];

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

  // Initialize first round
  useEffect(() => {
    initializeRound(1);
  }, []);

  // Save game state to localStorage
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
      }
    } catch (error) {
      console.error("Error loading game state:", error);
    }
  }, []);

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

    const clueType = clueTypes.find((c) => c.name === team1SelectedClue);
    if (!clueType) return;

    const input = team1ClueInput ? Number.parseInt(team1ClueInput) : undefined;

    if (clueType.requiresInput && (input === undefined || isNaN(input))) {
      toast.error(`Input required for ${team1SelectedClue} clue`, {
        icon: <AlertCircle className="h-4 w-4 text-white" />,
      });
      return;
    }

    // Check if team has enough points
    if (team1.points < clueType.cost) {
      toast.error(
        `${team1.name} doesn't have enough points to purchase this clue`,
        {
          icon: <AlertCircle className="h-4 w-4 text-white" />,
        }
      );
      return;
    }

    const output = calculateClueOutput(team1SelectedClue, input);

    // Deduct points
    setTeam1((prev) => ({ ...prev, points: prev.points - clueType.cost }));

    // Record the transaction
    const transaction: ClueTransaction = {
      team: team1.name,
      clueType: team1SelectedClue,
      cost: clueType.cost,
      input,
      output,
      timestamp: Date.now(),
    };

    setClueHistory((prev) => [...prev, transaction]);
    setTeam1ClueOutput(output);

    toast.success(
      `Clue purchased by ${team1.name} for ${clueType.cost} points`
    );
  };

  // Calculate clue output for team 2
  const calculateTeam2ClueOutput = () => {
    if (!team2SelectedClue) {
      toast.error("Please select a clue type first");
      return;
    }

    const clueType = clueTypes.find((c) => c.name === team2SelectedClue);
    if (!clueType) return;

    const input = team2ClueInput ? Number.parseInt(team2ClueInput) : undefined;

    if (clueType.requiresInput && (input === undefined || isNaN(input))) {
      toast.error(`Input required for ${team2SelectedClue} clue`, {
        icon: <AlertCircle className="h-4 w-4 text-white" />,
      });
      return;
    }

    // Check if team has enough points
    if (team2.points < clueType.cost) {
      toast.error(
        `${team2.name} doesn't have enough points to purchase this clue`,
        {
          icon: <AlertCircle className="h-4 w-4 text-white" />,
        }
      );
      return;
    }

    const output = calculateClueOutput(team2SelectedClue, input);

    // Deduct points
    setTeam2((prev) => ({ ...prev, points: prev.points - clueType.cost }));

    // Record the transaction
    const transaction: ClueTransaction = {
      team: team2.name,
      clueType: team2SelectedClue,
      cost: clueType.cost,
      input,
      output,
      timestamp: Date.now(),
    };

    setClueHistory((prev) => [...prev, transaction]);
    setTeam2ClueOutput(output);

    toast.success(
      `Clue purchased by ${team2.name} for ${clueType.cost} points`
    );
  };

  // Calculate clue output based on type and input
  const calculateClueOutput = (
    clueType: string,
    input?: number
  ): string | number => {
    let output: string | number = "";

    switch (clueType) {
      case "Lower/Upper":
        output = input! < currentTarget ? "UPPER" : "LOWER";
        break;

      case "Sum of Digits":
        output = currentTarget
          .toString()
          .split("")
          .reduce((sum, digit) => sum + Number.parseInt(digit), 0);
        break;

      case "Is Divisible By":
        output = currentTarget % input! === 0 ? "YES" : "NO";
        break;

      case "Last Digit":
        output = currentTarget % 10;
        break;

      case "First Digit":
        output = Number.parseInt(currentTarget.toString()[0]);
        break;

      case "Is Prime":
        output = isPrime(currentTarget) ? "YES" : "NO";
        break;

      case "Modulo Result":
        output = input! > currentTarget ? -1 : currentTarget % input!;
        break;

      case "Product of Digits":
        output = currentTarget
          .toString()
          .split("")
          .reduce((product, digit) => product * Number.parseInt(digit), 1);
        break;
    }

    return output;
  };

  // Check if a number is prime
  const isPrime = (num: number): boolean => {
    if (num <= 1) return false;
    if (num <= 3) return true;
    if (num % 2 === 0 || num % 3 === 0) return false;

    let i = 5;
    while (i * i <= num) {
      if (num % i === 0 || num % (i + 2) === 0) return false;
      i += 6;
    }

    return true;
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

      // Update round guesses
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

      // Update round guesses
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

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Export game data
  const exportGameData = () => {
    const gameData = {
      team1,
      team2,
      rounds,
      currentRound,
      currentTarget,
      timeRemaining,
      clueHistory,
    };

    const dataStr = JSON.stringify(gameData);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;

    const exportFileDefaultName = `reach-the-target-game-${new Date().toISOString().slice(0, 10)}.json`;

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white p-4 md:p-8">
      <Toaster position="top-center" />

      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-purple-600">
          Reach The Target
        </h1>
        <p className="text-slate-300 mt-2">Game Master Interface</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Game Controls */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Game Controls</span>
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="team1Name" className="text-white">
                  Team 1 Name
                </Label>
                <Input
                  id="team1Name"
                  value={team1.name}
                  onChange={(e) =>
                    setTeam1((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="bg-slate-700 border-slate-600 text-white"
                  disabled={isTimerRunning}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="team2Name" className="text-white">
                  Team 2 Name
                </Label>
                <Input
                  id="team2Name"
                  value={team2.name}
                  onChange={(e) =>
                    setTeam2((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="bg-slate-700 border-slate-600 text-white"
                  disabled={isTimerRunning}
                />
              </div>
            </div>

            {/* Target Number */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="targetNumber" className="text-white">
                  Target Number
                </Label>
                <div className="flex items-center space-x-2">
                  <Label htmlFor="customTarget" className="text-sm text-white">
                    Custom
                  </Label>
                  <Switch
                    id="customTarget"
                    checked={useCustomTarget}
                    onCheckedChange={setUseCustomTarget}
                    disabled={isTimerRunning}
                  />
                </div>
              </div>

              {useCustomTarget ? (
                <Input
                  id="targetNumber"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                  placeholder="Enter custom target"
                  disabled={isTimerRunning}
                />
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {predefinedTargets.slice(0, 9).map((target, index) => (
                    <Button
                      key={index}
                      variant={currentTarget === target ? "default" : "outline"}
                      className={
                        currentTarget === target
                          ? "bg-purple-600 text-white"
                          : "border-slate-600 text-white"
                      }
                      onClick={() => setCurrentTarget(target)}
                      disabled={isTimerRunning}
                    >
                      {target}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            {/* Timer */}
            <div className="space-y-2">
              <Label className="text-white">Timer</Label>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-mono bg-slate-700 px-4 py-2 rounded-md text-white">
                  {formatTime(timeRemaining)}
                </div>
                <div className="space-x-2">
                  <Button
                    size="sm"
                    variant={isTimerRunning ? "destructive" : "default"}
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className={
                      isTimerRunning
                        ? "bg-red-600 text-white"
                        : "bg-green-600 text-white"
                    }
                  >
                    {isTimerRunning ? "Pause" : "Start"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setTimeRemaining(currentRound > 10 ? 180 : 120)
                    }
                    disabled={isTimerRunning}
                    className="border-slate-600 text-white"
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>

            {/* Round Controls */}
            <div className="space-y-4">
              <div className="flex justify-between">
                <Button
                  onClick={startRound}
                  disabled={isTimerRunning}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Start Round
                </Button>
                <Button
                  onClick={() => endRound()}
                  disabled={!isTimerRunning}
                  variant="destructive"
                  className="bg-red-600 text-white"
                >
                  End Round
                </Button>
              </div>

              <Button
                onClick={resetGame}
                variant="outline"
                className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset Game
              </Button>
            </div>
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
            <Tabs defaultValue="clues">
              <TabsList className="grid grid-cols-2 bg-slate-700">
                <TabsTrigger
                  value="clues"
                  className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
                >
                  Clues
                </TabsTrigger>
                <TabsTrigger
                  value="guesses"
                  className="data-[state=active]:bg-purple-600 data-[state=active]:text-white"
                >
                  Guesses
                </TabsTrigger>
              </TabsList>

              <TabsContent value="clues" className="space-y-6 mt-4">
                {/* Team 1 Clue Section */}
                <Card className="bg-slate-700/30 border-slate-600">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-white">
                      <span>{team1.name}</span>
                      <Badge
                        variant="outline"
                        className="font-mono text-white border-white"
                      >
                        {team1.points} pts
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-white">Select Clue Type</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {clueTypes.map((clue) => (
                          <Button
                            key={clue.name}
                            variant={
                              team1SelectedClue === clue.name
                                ? "default"
                                : "outline"
                            }
                            className={
                              team1SelectedClue === clue.name
                                ? "bg-purple-600 text-white"
                                : "border-slate-500 text-black"
                            }
                            onClick={() => {
                              setTeam1SelectedClue(clue.name);
                              setTeam1ClueInput("");
                            }}
                            size="sm"
                          >
                            {clue.name} ({clue.cost} pts)
                          </Button>
                        ))}
                      </div>
                    </div>

                    {team1SelectedClue &&
                      clueTypes.find((c) => c.name === team1SelectedClue)
                        ?.requiresInput && (
                        <div className="space-y-2">
                          <Label
                            htmlFor="team1ClueInput"
                            className="text-white"
                          >
                            Input Value
                          </Label>
                          <Input
                            id="team1ClueInput"
                            value={team1ClueInput}
                            onChange={(e) => setTeam1ClueInput(e.target.value)}
                            className="bg-slate-600 border-slate-500 text-white"
                            placeholder="Enter value"
                            type="number"
                          />
                        </div>
                      )}

                    <Button
                      onClick={calculateTeam1ClueOutput}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                      disabled={!team1SelectedClue}
                    >
                      Calculate Clue
                    </Button>

                    {team1ClueOutput !== "" && (
                      <div className="p-3 bg-purple-900/50 rounded-md mt-2 border border-purple-500/30">
                        <p className="text-sm text-purple-200">
                          Result for {team1SelectedClue}:
                        </p>
                        <p className="text-xl font-bold text-white">
                          {team1ClueOutput}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Team 2 Clue Section */}
                <Card className="bg-slate-700/30 border-slate-600">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-white">
                      <span>{team2.name}</span>
                      <Badge
                        variant="outline"
                        className="font-mono text-white border-white"
                      >
                        {team2.points} pts
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-white">Select Clue Type</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {clueTypes.map((clue) => (
                          <Button
                            key={clue.name}
                            variant={
                              team2SelectedClue === clue.name
                                ? "default"
                                : "outline"
                            }
                            className={
                              team2SelectedClue === clue.name
                                ? "bg-blue-600 text-white"
                                : "border-slate-500 text-white hover:bg-slate-700"
                            }
                            onClick={() => {
                              setTeam2SelectedClue(clue.name);
                              setTeam2ClueInput("");
                            }}
                            size="sm"
                          >
                            {clue.name} ({clue.cost} pts)
                          </Button>
                        ))}
                      </div>
                    </div>

                    {team2SelectedClue &&
                      clueTypes.find((c) => c.name === team2SelectedClue)
                        ?.requiresInput && (
                        <div className="space-y-2">
                          <Label
                            htmlFor="team2ClueInput"
                            className="text-white"
                          >
                            Input Value
                          </Label>
                          <Input
                            id="team2ClueInput"
                            value={team2ClueInput}
                            onChange={(e) => setTeam2ClueInput(e.target.value)}
                            className="bg-slate-600 border-slate-500 text-white"
                            placeholder="Enter value"
                            type="number"
                          />
                        </div>
                      )}

                    <Button
                      onClick={calculateTeam2ClueOutput}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={!team2SelectedClue}
                    >
                      Calculate Clue
                    </Button>

                    {team2ClueOutput !== "" && (
                      <div className="p-3 bg-blue-900/50 rounded-md mt-2 border border-blue-500/30">
                        <p className="text-sm text-blue-200">
                          Result for {team2SelectedClue}:
                        </p>
                        <p className="text-xl font-bold text-white">
                          {team2ClueOutput}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="guesses" className="space-y-4 mt-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="team1Guess" className="text-white">
                      {team1.name} Guess
                    </Label>
                    <div className="flex space-x-2">
                      <Input
                        id="team1Guess"
                        value={team1Guess}
                        onChange={(e) => setTeam1Guess(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-white"
                        placeholder="Enter guess"
                        type="number"
                      />
                      <Button
                        onClick={() => handleGuess(team1.name, team1Guess)}
                        disabled={!isTimerRunning || team1Guess === ""}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                      >
                        Submit
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="team2Guess" className="text-white">
                      {team2.name} Guess
                    </Label>
                    <div className="flex space-x-2">
                      <Input
                        id="team2Guess"
                        value={team2Guess}
                        onChange={(e) => setTeam2Guess(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-white"
                        placeholder="Enter guess"
                        type="number"
                      />
                      <Button
                        onClick={() => handleGuess(team2.name, team2Guess)}
                        disabled={!isTimerRunning || team2Guess === ""}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Submit
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator className="bg-slate-600" />

                <div className="space-y-2">
                  <h3 className="font-semibold text-white">
                    Current Target:{" "}
                    <span className="text-purple-400">{currentTarget}</span>
                  </h3>
                  <p className="text-sm text-slate-300">
                    When a team guesses correctly, they earn 50 bonus points and
                    the round ends.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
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
            {/* Team Points */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-purple-900/30 border-purple-700/50">
                <CardHeader className="py-3">
                  <CardTitle className="text-lg text-white">
                    {team1.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">
                    {team1.points} pts
                  </div>
                  <p className="text-xs text-purple-200 mt-1">
                    Bonus: +{team1.bonusPoints}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-blue-900/30 border-blue-700/50">
                <CardHeader className="py-3">
                  <CardTitle className="text-lg text-white">
                    {team2.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-white">
                    {team2.points} pts
                  </div>
                  <p className="text-xs text-blue-200 mt-1">
                    Bonus: +{team2.bonusPoints}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Clue History */}
            <div className="space-y-2">
              <h3 className="font-semibold flex items-center text-white">
                <Clock className="h-4 w-4 mr-1" /> Clue History
              </h3>

              <ScrollArea className="h-[200px] rounded-md border border-slate-600 p-2">
                {clueHistory.length > 0 ? (
                  <div className="space-y-2">
                    {clueHistory.map((clue, index) => (
                      <div
                        key={index}
                        className="text-sm p-2 bg-slate-700 rounded-md"
                      >
                        <div className="flex justify-between">
                          <span className="font-medium text-white">
                            {clue.team}
                          </span>
                          <span className="text-red-300">-{clue.cost} pts</span>
                        </div>
                        <div className="text-slate-200">
                          {clue.clueType}
                          {clue.input !== undefined && `: ${clue.input}`} →{" "}
                          <span className="text-purple-300 font-medium">
                            {clue.output}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 text-center py-4">
                    No clues purchased yet
                  </p>
                )}
              </ScrollArea>
            </div>

            {/* Export Game Data */}
            <Button
              onClick={exportGameData}
              variant="outline"
              className="w-full border-slate-600 text-white hover:bg-slate-700"
            >
              <Save className="mr-2 h-4 w-4" />
              Export Game Data
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Round History */}
      <Card className="mt-6 bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Round History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {rounds.map((round, index) => (
              <Card
                key={index}
                className={`bg-slate-700 border-slate-600 ${round.isActive ? "ring-2 ring-purple-500" : ""}`}
              >
                <CardHeader className="py-3">
                  <CardTitle className="text-lg flex items-center justify-between text-white">
                    Round {round.number}
                    {round.winner && (
                      <Badge className="ml-2 bg-green-600 text-white">
                        <Trophy className="h-3 w-3 mr-1" />
                        {round.winner}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="py-2">
                  <p className="font-mono text-white">Target: {round.target}</p>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <p className="text-xs text-slate-300">
                        {team1.name} Guesses:
                      </p>
                      <p className="text-sm text-white">
                        {round.team1Guesses.length > 0
                          ? round.team1Guesses.join(", ")
                          : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-300">
                        {team2.name} Guesses:
                      </p>
                      <p className="text-sm text-white">
                        {round.team2Guesses.length > 0
                          ? round.team2Guesses.join(", ")
                          : "-"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
