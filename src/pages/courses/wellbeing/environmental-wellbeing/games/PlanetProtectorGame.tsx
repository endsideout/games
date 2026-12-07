/* © 2026 EndsideOut, Inc. All rights reserved. */
import React, { useState, useEffect, useRef } from "react";
import { GameMenu } from "../../../../../components";
import { useGameUser } from "../../../../../context/GameUserContext";
import { generateSessionId } from "../../../../../lib/sessionId";
import { useA11yPrefs } from "../../../../../lib/a11yPrefs";
import { announce } from "../../../../../lib/announce";
import { pressable } from "../../../../../lib/a11y";

const EarthImage = new URL(
  "/src/assets/images/games/environmentalwellbeing/earth.webp",
  import.meta.url
).href;

const GAME_ID = "planet-protector-game";

type FallingItem = {
  id: number;
  type: "good" | "bad";
  x: number;
  y: number;
  text: string;
};

const GAME_DURATION = 30;
const ITEM_FALL_SPEED = 2;
const ITEM_SPAWN_INTERVAL = 2500;
// "No time limit" setting: this is a falling-items game, so it plays slowly instead,
// the clock stops, and the player ends the round with "Finish" (WCAG 2.2.1)
const SLOW_FACTOR = 10;        // items fall at a tenth of the speed
const SLOW_SPAWN_FACTOR = 3;   // and arrive a third as often

const TILE_WIDTH = 180;
const TILE_HEIGHT = 60;

const goodItems = [
  "Plant trees",
  "Turning off lights",
  "Biking/walking",
  "Saving water",
  "Picking up trash",
];

const badItems = [
  "Leaving lights on",
  "Driving cars unnecessarily",
  "Throwing trash on the ground",
  "Wasting water",
  "Pollution/smoke",
];

const gameTitle = "Environmental Wellbeing\nPlanet Protector Game";
const gameDescription = "Let good actions naturally reach Earth for +1 point and stop the bad actions for +1 point! Bonus: Drag a good action onto a bad action, or tap a good action and then the bad one, to cancel it out for +2 points!";

export function PlanetProtectorGame(): React.JSX.Element {
  const { trackEvent } = useGameUser();
  const sessionIdRef = useRef<string | null>(null);
  const movesRef = useRef<number>(0);
  const completionTrackedRef = useRef<boolean>(false);
  const [currentView, setCurrentView] = useState<"menu" | "game">("menu");
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(GAME_DURATION);
  const [gameOver, setGameOver] = useState(false);
  const { noTimeLimit: slowMode } = useA11yPrefs();
  // Click / keyboard alternative to dragging: choose a good action, then the bad action it cancels
  const [selectedGood, setSelectedGood] = useState<string | null>(null);
  const focusedIdRef = useRef<number | null>(null);

  const CONTAINER_HEIGHT = 420;
  const EARTH_HEIGHT = 5;
  const EARTH_TOP = CONTAINER_HEIGHT - EARTH_HEIGHT;

  // Track game completion when game completes
  useEffect(() => {
    if (gameOver && sessionIdRef.current && currentView === "game" && !completionTrackedRef.current) {
      completionTrackedRef.current = true;
      trackEvent({
        gameId: GAME_ID,
        event: "game_completed",
        sessionId: sessionIdRef.current,
        score,
        moves: movesRef.current,
        timeRemaining: 0,
      });
    }
  }, [gameOver, score, currentView, trackEvent]);

  const handleStartGame = (): void => {
    // Generate new sessionId and track game start
    const newSessionId = generateSessionId();
    sessionIdRef.current = newSessionId;
    movesRef.current = 0;
    completionTrackedRef.current = false;
    trackEvent({
      gameId: GAME_ID,
      event: "game_started",
      sessionId: newSessionId,
    });
    
    setCurrentView("game");
    resetGame();
  };

  const handleBackToMenu = (): void => {
    // Reset sessionId when returning to menu
    sessionIdRef.current = null;
    movesRef.current = 0;
    completionTrackedRef.current = false;
    setCurrentView("menu");
    resetGame();
  };

  const resetGame = (): void => {
    setItems([]);
    setScore(0);
    setTimer(GAME_DURATION);
    setGameOver(false);
  };

  // Spawn items
  useEffect(() => {
    if (gameOver || currentView !== "game") return;
    const spawnInterval = setInterval(() => {
      const id = Date.now();
      const type = Math.random() < 0.4 ? "good" : "bad";
      const x = Math.random() * (320 - TILE_WIDTH);
      const text =
        type === "good"
          ? goodItems[Math.floor(Math.random() * goodItems.length)]
          : badItems[Math.floor(Math.random() * badItems.length)];

      setItems((prev) => [...prev, { id, type, x, y: 0, text }]);
      announce(`Falling: ${text}`);
    }, slowMode ? ITEM_SPAWN_INTERVAL * SLOW_SPAWN_FACTOR : ITEM_SPAWN_INTERVAL);

    return () => clearInterval(spawnInterval);
  }, [gameOver, currentView, slowMode]);

  // Falling animation + Earth collision
  useEffect(() => {
    if (gameOver || currentView !== "game") return;

    const interval = setInterval(() => {
      setItems((prev) =>
        prev
          // An item with keyboard focus holds still, so it can't fall away while the player decides (WCAG 2.1.1)
          .map((item) => item.id === focusedIdRef.current ? item : ({ ...item, y: item.y + (slowMode ? ITEM_FALL_SPEED / SLOW_FACTOR : ITEM_FALL_SPEED) }))
          .filter((item) => {
            if (item.y + TILE_HEIGHT >= EARTH_TOP) {
              if (item.type === "good") { setScore((s) => s + 1); announce(`${item.text} reached Earth. Plus 1.`); }
              if (item.type === "bad") { setScore((s) => s - 1); announce(`${item.text} hit Earth. Minus 1.`); }
              return false;
            }
            return true;
          })
      );
    }, 50);

    return () => clearInterval(interval);
  }, [gameOver, currentView, slowMode]);

  // Timer
  useEffect(() => {
    if (gameOver || currentView !== "game" || slowMode) return;
    if (timer <= 0) {
      setGameOver(true);
      return;
    }
    const t = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(t);
  }, [timer, gameOver, currentView, slowMode]);

  useEffect(() => {
    if (gameOver && currentView === "game") announce(`Game over! Your planet score is ${score}.`);
  }, [gameOver, currentView]);

  // Cancel a bad action with the chosen good action (same as dropping it there)
  const cancelWithGood = (id: number, good: string): void => {
    movesRef.current += 1;
    setItems((prev) => prev.filter((i) => i.id !== id));
    setScore((s) => s + 2);
    setSelectedGood(null);
    announce(`${good} cancelled it out. Plus 2!`);
  };

  const stopItem = (item: FallingItem): void => {
    // A chosen good action only cancels bad actions (+2); on a good action it acts as a plain tap
    if (selectedGood && item.type === "bad") { cancelWithGood(item.id, selectedGood); return; }
    if (selectedGood) setSelectedGood(null);
    movesRef.current += 1;
    if (item.type === "bad") setScore((s) => s + 1);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    announce(item.type === "bad" ? `Stopped ${item.text}. Plus 1.` : `Stopped ${item.text}. That one was a good action.`);
  };

  // Drag preview
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, text: string): void => {
    e.dataTransfer.setData("text/plain", text);

    const ghost = document.createElement("div");
    ghost.innerText = text;
    ghost.style.width = TILE_WIDTH + "px";
    ghost.style.height = TILE_HEIGHT + "px";
    ghost.style.display = "flex";
    ghost.style.alignItems = "center";
    ghost.style.justifyContent = "center";
    ghost.style.background = "white";
    ghost.style.borderRadius = "6px";
    ghost.style.fontSize = "12px";
    ghost.style.boxShadow = "0 2px 6px rgba(0,0,0,.25)";
    ghost.style.position = "absolute";
    ghost.style.top = "-1000px";

    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, TILE_WIDTH / 2, TILE_HEIGHT / 2);

    setTimeout(() => document.body.removeChild(ghost), 0);
  };

  const allowDrop = (e: React.DragEvent<HTMLDivElement>): void => e.preventDefault();

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, id: number): void => {
    e.preventDefault();
    movesRef.current += 1;
    setItems((prev) => prev.filter((i) => i.id !== id));
    setScore((s) => s + 2);
    announce("Cancelled it out. Plus 2!");
  };

  const handlePlayAgain = (): void => {
    // Generate new sessionId and track game start
    const newSessionId = generateSessionId();
    sessionIdRef.current = newSessionId;
    movesRef.current = 0;
    completionTrackedRef.current = false;
    trackEvent({
      gameId: GAME_ID,
      event: "game_started",
      sessionId: newSessionId,
    });
    
    resetGame();
  };

  // Menu screen
  if (currentView === "menu") {
    return (
      <GameMenu
        onStartGame={handleStartGame}
        title={gameTitle}
        description={gameDescription}
      />
    );
  }

  // Game screen
  return (
    <div className="flex flex-col items-center min-h-screen bg-blue-50 p-4">
      {/* Header */}
      <h1 className="text-4xl font-bold mb-2">🌍 Environmental Wellbeing</h1>
      <p className="text-lg mb-2 text-center">
        Let good actions naturally reach Earth for +1 point and stop the bad actions for +1 point!  
      </p>
      <p className="text-lg mb-4 text-center">
        Bonus: Drag a good action onto a bad action to cancel it out for +2 points!
        (Or tap a good action, then tap the bad action.)
      </p>

      <div className="flex">
        {/* Game */}
        <div className="relative w-[40vw] h-[75vh] bg-blue-100 border-4 rounded-2xl p-4 overflow-hidden shadow-xl">
          <div className="flex justify-between mb-2">
            <div>🌟 {score}</div>
            <div>⏰ {slowMode ? "No limit" : `${timer}s`}</div>
            {slowMode && !gameOver && (
              <button type="button" onClick={() => setGameOver(true)} className="font-bold underline">
                Finish
              </button>
            )}
          </div>

          {!gameOver &&
            items.map((item) => (
              <div
                key={item.id}
                className="absolute bg-white rounded shadow flex items-center justify-center text-center cursor-pointer text-sm"
                style={{
                  left: item.x,
                  top: item.y,
                  width: TILE_WIDTH,
                  height: TILE_HEIGHT,
                }}
                {...pressable(() => stopItem(item), {
                  label: selectedGood ? `${item.text}. Cancel it with ${selectedGood}` : `${item.text}. Stop it`,
                })}
                onDrop={(e) => handleDrop(e, item.id)}
                onDragOver={allowDrop}
                onFocus={() => { focusedIdRef.current = item.id; }}
                onBlur={() => { if (focusedIdRef.current === item.id) focusedIdRef.current = null; }}
              >
                {item.text}
              </div>
            ))}

          {/* Earth */}
          <div className="absolute translate-y-[75%] bottom-0 left-0 w-full overflow-hidden flex justify-center pointer-events-none">
            <img
              src={EarthImage}
              alt=""
              style={{
                width: "120vw",
                height: "90vh",
                display: "block"  
              }}
            />
          </div>

          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
              <h2 className="text-2xl font-bold mb-2">🎉 Game Over! 🎉</h2>
              <p className="mb-4 text-lg">Your Planet Score: {score}</p>

              <div className="flex gap-4">
                <button
                  onClick={handlePlayAgain}
                  className="bg-green-700 hover:bg-green-800 active:scale-95 transition text-white px-6 py-2 rounded-xl shadow-md"
                >
                  Play Again 
                </button>
                <button
                  onClick={handleBackToMenu}
                  className="bg-gray-500 hover:bg-gray-700 active:scale-95 transition text-white px-6 py-2 rounded-xl shadow-md"
                >
                  Back to Menu
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="ml-4 flex flex-col h-[420px]">
          {goodItems.map((text) => (
            <div
              key={text}
              {...pressable(() => {
                const next = selectedGood === text ? null : text;
                setSelectedGood(next);
                announce(next ? `${text} chosen. Now choose a falling bad action to cancel.` : "Choice cleared.");
              }, { pressed: selectedGood === text })}
              draggable
              onDragStart={(e) => handleDragStart(e, text)}
              className={`rounded shadow mb-2 flex items-center justify-center cursor-grab ${selectedGood === text ? "bg-green-500 text-white ring-4 ring-green-800" : "bg-green-200"}`}
              style={{ height: "20%", fontSize: "1.4rem" }}
            >
              {text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
