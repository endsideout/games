/* © 2026 EndsideOut, Inc. All rights reserved. */
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { useLocation } from "react-router-dom";
import { MascotCharacter } from "./MascotScene";
import { GAME_INSTRUCTIONS } from "./gameInstructions";
import { playClip as playVoiceClip, stopVoice, setSoundOn } from "../../lib/audio";
import { getA11yPrefs, setA11yPrefs, useA11yPrefs } from "../../lib/a11yPrefs";

const HINT_DELAY_MS = 6000;

export function MascotWidget() {
  const location                          = useLocation();
  const { soundOn, noTimeLimit }          = useA11yPrefs();
  const [isTalking,     setIsTalking]    = useState(false);
  const [message,       setMessage]      = useState("");
  const [emoji,         setEmoji]        = useState("⭐");
  const [visible,       setVisible]      = useState(false);
  const [minimized,     setMinimized]    = useState(false);
  const [bubbleOpen,    setBubbleOpen]   = useState(true);
  const [characterHidden, setCharacterHidden] = useState(false);
  const [showHint,      setShowHint]     = useState(false);
  const [settingsOpen,  setSettingsOpen] = useState(false);

  const clipPlaying   = useRef(false); // true while the mascot owns the shared voice channel
  const clipId        = useRef(0);     // ignores onEnd from clips that a newer clip replaced
  const currentAudio  = useRef<string>("");
  const hintTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readTimer     = useRef<ReturnType<typeof setTimeout> | null>(null); // sound off: time to read the bubble
  const messageRef    = useRef("");
  messageRef.current  = message;

  const clearHintTimer = useCallback(() => {
    if (hintTimer.current) {
      clearTimeout(hintTimer.current);
      hintTimer.current = null;
    }
    if (readTimer.current) {
      clearTimeout(readTimer.current);
      readTimer.current = null;
    }
  }, []);

  const startHintTimer = useCallback(() => {
    clearHintTimer();
    hintTimer.current = setTimeout(() => setShowHint(true), HINT_DELAY_MS);
  }, [clearHintTimer]);

  // Only stops the mascot's own clip — never a game's narration
  const stopAudio = useCallback(() => {
    if (clipPlaying.current) stopVoice();
    setIsTalking(false);
  }, []);

  const playClip = useCallback((src: string) => {
    clearHintTimer();
    setCharacterHidden(false);
    setShowHint(false);

    // Sound off: show the written instructions long enough to read, then tuck the mascot
    // away like it does after a clip, so it doesn't cover the game
    if (!getA11yPrefs().soundOn) {
      setIsTalking(false);
      const readMs = Math.min(15000, Math.max(6000, messageRef.current.length * 70));
      readTimer.current = setTimeout(() => {
        readTimer.current = null;
        setCharacterHidden(true);
        startHintTimer();
      }, readMs);
      return;
    }

    // Shared channel stops any game narration (or previous clip) before this starts
    const id = ++clipId.current;
    clipPlaying.current = true;
    playVoiceClip(src, {
      onStart: () => setIsTalking(true),
      onEnd: (interrupted) => {
        if (id !== clipId.current) return; // replaced by a newer clip
        clipPlaying.current = false;
        setIsTalking(false);
        if (!interrupted) {
          setCharacterHidden(true);
          startHintTimer();
        }
      },
    });
  }, [clearHintTimer, startHintTimer]);

  // On route change: reset and play game-specific audio
  useEffect(() => {
    stopAudio();
    clearHintTimer();
    setCharacterHidden(false);
    setShowHint(false);

    const instruction = GAME_INSTRUCTIONS[location.pathname];
    if (!instruction) {
      setVisible(false);
      return;
    }

    setVisible(true);
    setMinimized(false);
    setBubbleOpen(true);
    setMessage(instruction.text);
    setEmoji(instruction.emoji);
    currentAudio.current = instruction.audio;

    const timer = setTimeout(() => playClip(instruction.audio), 900);
    return () => {
      clearTimeout(timer);
      stopAudio();
      clearHintTimer();
    };
  }, [location.pathname, playClip, stopAudio, clearHintTimer]);

  const handleHelp = useCallback(() => {
    clearHintTimer();
    setShowHint(false);
    setMinimized(false);
    setBubbleOpen(true);
    playClip(currentAudio.current);
  }, [clearHintTimer, playClip]);

  if (!visible) return null;

  return (
    <>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          [data-mascot-pulse] { animation: none !important; }
        }
        @keyframes mascot-pulse {
          0%, 100% { transform: scale(1);    box-shadow: 0 3px 10px rgba(255,140,66,0.35); }
          50%       { transform: scale(1.12); box-shadow: 0 6px 22px rgba(255,140,66,0.75); }
        }
      `}</style>

      <aside
        aria-label="Game helper and settings"
        style={{
          position:      "fixed",
          bottom:        20,
          left:          20,
          zIndex:        9999,
          display:       "flex",
          flexDirection: "column",
          alignItems:    "flex-start",
          pointerEvents: "none",
        }}
      >
        {/* Speech bubble */}
        {!minimized && bubbleOpen && !characterHidden && (
          <div
            style={{
              background:    "white",
              borderRadius:  18,
              padding:       "10px 24px 10px 12px",
              maxWidth:      230,
              marginBottom:  6,
              boxShadow:     "0 6px 24px rgba(0,0,0,0.18)",
              border:        "2.5px solid #FFB347",
              fontSize:      12.5,
              fontWeight:    600,
              color:         "#333",
              lineHeight:    1.45,
              position:      "relative",
              pointerEvents: "auto",
            }}
          >
            <span style={{ marginRight: 5 }}>{emoji}</span>
            {message}

            {/* Bubble tail */}
            <div style={{
              position:    "absolute",
              bottom:      -10,
              left:        28,
              width:       0,
              height:      0,
              borderLeft:  "9px solid transparent",
              borderRight: "9px solid transparent",
              borderTop:   "10px solid #FFB347",
            }} />
            <div style={{
              position:    "absolute",
              bottom:      -7,
              left:        30,
              width:       0,
              height:      0,
              borderLeft:  "7px solid transparent",
              borderRight: "7px solid transparent",
              borderTop:   "8px solid white",
            }} />

            <button
              onClick={() => setBubbleOpen(false)}
              aria-label="Close message"
              style={{
                position:   "absolute",
                top:        0,
                right:      0,
                minWidth:   24,
                minHeight:  24,
                background: "none",
                border:     "none",
                cursor:     "pointer",
                fontSize:   12,
                color:      "#595959",
                lineHeight: 1,
                padding:    "4px 6px",
                pointerEvents: "auto",
              }}
            >✕</button>
          </div>
        )}

        {/* 3D Canvas — hidden after audio ends */}
        {!minimized && !characterHidden && (
          <div
            aria-hidden="true"
            style={{
              width:         160,
              height:        210,
              borderRadius:  20,
              overflow:      "hidden",
              boxShadow:     "0 8px 32px rgba(0,0,0,0.2)",
              background:    "linear-gradient(135deg, #fff9f0 0%, #ffecd2 100%)",
              border:        "3px solid #FFB347",
              pointerEvents: "none",
            }}
          >
            <Canvas
              camera={{ position: [0, 0.6, 6.5], fov: 52 }}
              style={{ width: "100%", height: "100%" }}
              gl={{ antialias: true, alpha: true }}
            >
              <ambientLight intensity={1.1} />
              <directionalLight position={[3, 4, 3]} intensity={1.4} />
              <directionalLight position={[-2, 2, -1]} intensity={0.4} color="#ffe0b2" />
              <MascotCharacter isTalking={isTalking} />
            </Canvas>
          </div>
        )}

        {/* Controls */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, marginTop: 6, pointerEvents: "auto" }}>
          <div style={{ display: "flex", gap: 6 }}>
            {!minimized && !characterHidden && (
              <button
                onClick={() => { setBubbleOpen(true); playClip(currentAudio.current); }}
                aria-label="Replay instructions"
                style={{
                  background:   "linear-gradient(135deg, #C2410C, #9A3412)",
                  border:       "none",
                  borderRadius: 20,
                  padding:      "5px 12px",
                  cursor:       "pointer",
                  fontSize:     13,
                  fontWeight:   700,
                  color:        "white",
                  boxShadow:    "0 3px 10px rgba(255,140,66,0.4)",
                  transition:   "transform 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.07)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
              >
                🔊 Replay
              </button>
            )}

            <button
              onClick={() => {
                if (minimized) {
                  handleHelp();
                } else {
                  stopAudio();
                  setMinimized(m => !m);
                }
              }}
              style={{
                background:   (minimized || characterHidden)
                  ? "linear-gradient(135deg, #C2410C, #9A3412)"
                  : "rgba(255,255,255,0.85)",
                border:       "2px solid #FFB347",
                borderRadius: 20,
                padding:      "5px 12px",
                cursor:       "pointer",
                fontSize:     12,
                fontWeight:   700,
                color:        (minimized || characterHidden) ? "white" : "#9A3412",
                boxShadow:    "0 3px 10px rgba(0,0,0,0.1)",
                transition:   "transform 0.15s",
                animation:    showHint ? "mascot-pulse 1.1s ease-in-out 4" : "none",
              }}
              data-mascot-pulse
              onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.07)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
            >
              {(minimized || characterHidden) ? "🤖 Help!" : "✕ Hide"}
            </button>

            <button
              type="button"
              aria-expanded={settingsOpen}
              aria-controls="mascot-settings"
              aria-label={`Settings: sound ${soundOn ? "on" : "off"}, ${noTimeLimit ? "no time limit" : "timer on"}`}
              onClick={() => setSettingsOpen(o => !o)}
              style={{ ...settingStyle(settingsOpen), padding: "5px 9px" }}
            >
              ⚙️{!soundOn && " 🔇"}{noTimeLimit && " ⏸️"}
            </button>
          </div>

          {/* Accessibility settings: sound and time limit (remembered between games).
              Folded behind one small button so they don't cover the game. */}
          {settingsOpen && (
          <div id="mascot-settings" role="group" aria-label="Game settings" style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              aria-pressed={!soundOn}
              onClick={() => setSoundOn(!soundOn)}
              style={settingStyle(!soundOn)}
            >
              {soundOn ? "🔊 Sound on" : "🔇 Sound off"}
            </button>
            <button
              type="button"
              aria-pressed={noTimeLimit}
              onClick={() => setA11yPrefs({ noTimeLimit: !noTimeLimit })}
              style={settingStyle(noTimeLimit)}
            >
              {noTimeLimit ? "⏸️ No time limit" : "⏱️ Timer on"}
            </button>
          </div>
          )}

          {/* Idle hint */}
          {showHint && !minimized && (
            <div data-mascot-pulse style={{
              fontSize:      11,
              fontWeight:    600,
              color:         "#B45309",
              paddingLeft:   4,
              pointerEvents: "none",
              animation:     "mascot-pulse 1.1s ease-in-out 4",
            }}>
              👆 Tap Help! to replay
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function settingStyle(active: boolean): React.CSSProperties {
  return {
    background:   active ? "#005d5b" : "rgba(255,255,255,0.95)",
    border:       "2px solid #005d5b",
    borderRadius: 20,
    padding:      "5px 10px",
    minHeight:    28,
    cursor:       "pointer",
    fontSize:     12,
    fontWeight:   700,
    color:        active ? "white" : "#005d5b",
    boxShadow:    "0 3px 10px rgba(0,0,0,0.1)",
  };
}
