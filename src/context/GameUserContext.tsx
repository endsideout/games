/* © 2026 EndsideOut, Inc. All rights reserved. */
import React, {
  createContext,
  useContext,
  useMemo,
  useCallback,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { saveGameEventToFirebase } from "../lib/gameTracking";
import { handleLmsGameEvent } from "../lib/lmsTracking";
import { getA11yPrefs } from "../lib/a11yPrefs";

export interface GameUser {
  email: string | null;
  name: string | null;
  grade: string | null;
  teacherName: string | null;
  schoolName: string | null;
  school: string | null;
  token?: string | null;
}

export interface GameTrackingEvent {
  gameId: string;
  event: "game_started" | "game_completed" | "game_over";
  sessionId?: string; // Correlation ID to link events from the same game session
  score?: number;
  moves?: number;
  timeRemaining?: number;
  metadata?: Record<string, unknown>;
}

interface GameUserContextValue {
  user: GameUser;
  token: string | null;
  isLmsSession: boolean;
  isIdentified: boolean;
  isProfileComplete: boolean;
  setPlayerProfile: (profile: {
    name: string;
    grade: string;
    teacherName: string;
    schoolName: string;
  }) => void;
  trackEvent: (event: GameTrackingEvent) => void;
}

const GameUserContext = createContext<GameUserContextValue | null>(null);
const PLAYER_PROFILE_STORAGE_KEY = "endsideout-player-profile";

function getStoredProfile(): Partial<GameUser> {
  if (typeof window === "undefined") {
    return {};
  }

  const rawProfile = window.localStorage.getItem(PLAYER_PROFILE_STORAGE_KEY);
  if (!rawProfile) {
    return {};
  }

  try {
    const parsed = JSON.parse(rawProfile) as Partial<GameUser>;
    return {
      name: parsed.name ?? null,
      grade: parsed.grade ?? null,
      teacherName: parsed.teacherName ?? null,
      schoolName: parsed.schoolName ?? null,
      school: parsed.schoolName ?? parsed.school ?? null,
    };
  } catch {
    return {};
  }
}

function parseUserFromSearchParams(searchParams: URLSearchParams): GameUser {
  const email = searchParams.get("email") || null;
  // Thinkific sends firstName; also support explicit "name" param
  const name =
    searchParams.get("name") ||
    searchParams.get("firstName") ||
    null;
  const grade = searchParams.get("grade") || null;
  const teacherName = searchParams.get("teacherName") || null;
  const schoolName = searchParams.get("schoolName") || searchParams.get("school") || null;
  const school = schoolName;
  const token = searchParams.get("token") || null;

  return { email, name, grade, teacherName, schoolName, school, token };
}

export function GameUserProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [searchParams] = useSearchParams();
  const [storedProfile, setStoredProfile] = useState<Partial<GameUser>>(getStoredProfile);

  const searchParamUser = useMemo(
    () => parseUserFromSearchParams(searchParams),
    [searchParams]
  );

  const user = useMemo<GameUser>(() => {
    const mergedUser = {
      ...searchParamUser,
      name: searchParamUser.name ?? storedProfile.name ?? null,
      grade: searchParamUser.grade ?? storedProfile.grade ?? null,
      teacherName: searchParamUser.teacherName ?? storedProfile.teacherName ?? null,
      schoolName: searchParamUser.schoolName ?? storedProfile.schoolName ?? storedProfile.school ?? null,
    };

    return {
      ...mergedUser,
      school: mergedUser.schoolName ?? searchParamUser.school ?? storedProfile.school ?? null,
      token: searchParamUser.token ?? null,
    };
  }, [searchParamUser, storedProfile]);

  const token = user.token ?? null;
  const isLmsSession = Boolean(token);
  const isIdentified = Boolean(user.email || user.name || token);
  const isProfileComplete = Boolean(
    isLmsSession ||
      (user.name?.trim() &&
        user.grade?.trim() &&
        user.teacherName?.trim() &&
        user.schoolName?.trim())
  );

  const setPlayerProfile = useCallback((profile: {
    name: string;
    grade: string;
    teacherName: string;
    schoolName: string;
  }) => {
    const normalizedProfile: Partial<GameUser> = {
      name: profile.name.trim(),
      grade: profile.grade.trim(),
      teacherName: profile.teacherName.trim(),
      schoolName: profile.schoolName.trim(),
      school: profile.schoolName.trim(),
    };

    setStoredProfile(normalizedProfile);

    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        PLAYER_PROFILE_STORAGE_KEY,
        JSON.stringify(normalizedProfile)
      );
    }
  }, []);

  const trackEvent = useCallback((event: GameTrackingEvent): void => {
    // With the "No time limit" setting on, there is no countdown: don't report a time remaining
    // (it would read as the full time) and mark the run as untimed for the dashboard.
    const untimed = getA11yPrefs().noTimeLimit;
    const { timeRemaining, ...rest } = event;
    const payload = {
      ...rest,
      ...(!untimed && timeRemaining !== undefined ? { timeRemaining } : {}),
      ...(untimed ? { metadata: { ...(event.metadata ?? {}), untimed: true } } : {}),
      user,
      timestamp: new Date().toISOString(),
    };

    if (import.meta.env.DEV) {
      console.log("[Game Tracking]", payload);
    }

    void saveGameEventToFirebase(payload);
    void handleLmsGameEvent(event, user.token);
  }, [user]);

  const value = useMemo<GameUserContextValue>(
    () => ({
      user,
      token,
      isLmsSession,
      isIdentified,
      isProfileComplete,
      setPlayerProfile,
      trackEvent,
    }),
    [user, token, isLmsSession, isIdentified, isProfileComplete, setPlayerProfile, trackEvent]
  );

  return (
    <GameUserContext.Provider value={value}>{children}</GameUserContext.Provider>
  );
}

export function useGameUser(): GameUserContextValue {
  const ctx = useContext(GameUserContext);
  if (!ctx) {
    throw new Error("useGameUser must be used within GameUserProvider");
  }
  return ctx;
}

/**
 * Optional: use when provider may not wrap the component (e.g. outside Router)
 * Returns null if no provider.
 */
export function useGameUserOptional(): GameUserContextValue | null {
  return useContext(GameUserContext);
}
