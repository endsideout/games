/* © 2026 EndsideOut, Inc. All rights reserved. */
// A single list of every game, grouped by course, with a filter box. It gives players a second way to
// find a game besides the course and module pages (WCAG 2.4.5 Multiple Ways). It is linked from the
// footer on every page. When you add a game, add it here too (the e2e test checks every route is listed).
import React, { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";

export interface GameListing {
  name: string;
  href: string;
  course: string;
  // Static pages under public/ are outside the router and need a plain <a>
  external?: boolean;
}

export const ALL_GAMES: GameListing[] = [
  { course: "Know Your Health", name: "Sometimes or Anytime?", href: "/sometimes-anytime-food" },
  { course: "Know Your Health", name: "Fruit & Vegetable Matching Game", href: "/fruit-vegetable-matching-game" },
  { course: "Know Your Health", name: "Fruit & Veggie Quiz", href: "/fruit-veggie-quiz" },
  { course: "Know Your Health", name: "Added vs. Natural Sugar", href: "/least-sugar-game" },
  { course: "Know Your Health", name: "Help Flame-man!", href: "/brain-health-game" },
  { course: "Know Your Health", name: "Fill the Glass!", href: "/water-glass-game" },
  { course: "Know Your Health", name: "Finish the Race!", href: "/finish-race-game" },
  { course: "Know Your Health", name: "Guard Your Health!", href: "/habit-guard-game" },
  { course: "Know Your Health", name: "Body Image Quiz", href: "/body-image-game" },
  { course: "Social Wellbeing", name: "The Principle of Relationship", href: "/principle-of-relationship-pair-matching-game" },
  { course: "Social Wellbeing", name: "Mental Health Challenge", href: "/challenge-quiz" },
  { course: "Emotional Wellbeing", name: "Emotion Detective", href: "/emotion-detective-game" },
  { course: "Environmental Wellbeing", name: "Planet Protector", href: "/environmental-wellbeing/planet-protector" },
  { course: "Environmental Wellbeing", name: "Eco Sort Challenge", href: "/environmental-wellbeing/eco-fix-it" },
  { course: "Intellectual Wellbeing", name: "Study Habits Sort", href: "/study-habits-game" },
  { course: "Occupational Wellbeing", name: "Job Path Maze", href: "/job-path-maze" },
  { course: "Occupational Wellbeing", name: "Dream Job Builder", href: "/dream-job-builder" },
  { course: "Occupational Wellbeing", name: "Skills & Jobs Sort", href: "/skills-jobs-sort" },
  { course: "Physical Wellbeing", name: "Healthy Plate Builder", href: "/healthy-plate" },
  { course: "Spiritual Wellbeing", name: "Surya Namaskar", href: "/surya-namaskar" },
  { course: "Financial Literacy", name: "Banking Word Hunt", href: "/banking-word-search" },
  { course: "Financial Literacy", name: "Budgeting Jars", href: "/budgeting-game" },
  { course: "Financial Literacy", name: "Money Town", href: "/first-paycheck/money-town/index.html", external: true },
  { course: "Financial Literacy", name: "On Your Own", href: "/first-paycheck/on-your-own/index.html", external: true },
];

const COURSE_PAGES: Record<string, string> = {
  "Know Your Health": "/know-your-health",
  "Social Wellbeing": "/social-wellbeing",
  "Emotional Wellbeing": "/emotional-wellbeing",
  "Environmental Wellbeing": "/environmental-wellbeing",
  "Intellectual Wellbeing": "/intellectual-wellbeing",
  "Occupational Wellbeing": "/occupational-wellbeing",
  "Physical Wellbeing": "/physical-wellbeing",
  "Spiritual Wellbeing": "/spiritual-wellbeing",
  "Financial Literacy": "/financial-literacy",
};

const linkClass =
  "inline-block py-1 font-semibold text-[#005d5b] underline underline-offset-2 hover:text-[#003d3c]";

export function AllGames(): React.JSX.Element {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const statusId = useId();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? ALL_GAMES.filter((g) => g.name.toLowerCase().includes(q) || g.course.toLowerCase().includes(q))
      : ALL_GAMES;
  }, [query]);

  const courses = Array.from(new Set(matches.map((g) => g.course)));

  return (
    <div className="min-h-screen bg-[#f4f8f8] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="inline-block py-1 text-gray-700 underline hover:text-gray-900">
          ← Home
        </Link>
        <h1 className="mt-3 text-3xl font-black text-gray-900">All games</h1>
        <p className="mt-2 text-gray-700">
          Every game in one list, grouped by course. Type to filter by game or course name.
        </p>

        <div className="mt-6">
          <label htmlFor={inputId} className="block text-sm font-semibold text-gray-800">
            Find a game
          </label>
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-describedby={statusId}
            className="mt-1 w-full rounded-xl border-2 border-gray-500 bg-white px-4 py-3 focus:outline-none focus:ring-4 focus:ring-[#005d5b]/50 focus:border-[#005d5b]"
            placeholder="For example: budget, water, emotion"
          />
          <p id={statusId} role="status" className="mt-2 text-sm text-gray-700">
            {matches.length === 1 ? "1 game" : `${matches.length} games`}
            {query.trim() ? ` match "${query.trim()}"` : ""}
          </p>
        </div>

        {courses.length === 0 && (
          <p className="mt-6 text-gray-800">No games match. Try a shorter word, or clear the box to see them all.</p>
        )}

        {courses.map((course) => (
          <section key={course} className="mt-8" aria-labelledby={`course-${course.replace(/\W+/g, "-")}`}>
            <h2 id={`course-${course.replace(/\W+/g, "-")}`} className="text-xl font-bold text-gray-900">
              {course}
            </h2>
            {COURSE_PAGES[course] && (
              <Link to={COURSE_PAGES[course]} className="inline-block py-1 text-sm text-gray-700 underline hover:text-gray-900">
                Go to the {course} page
              </Link>
            )}
            <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
              {matches.filter((g) => g.course === course).map((g) => (
                <li key={g.href}>
                  {g.external ? (
                    <a href={g.href} className={linkClass}>{g.name}</a>
                  ) : (
                    <Link to={g.href} className={linkClass}>{g.name}</Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
