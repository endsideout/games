/* © 2026 EndsideOut, Inc. All rights reserved. */
import React from "react";
import { Link } from "react-router-dom";

const BRAND   = "#005d5b";
const BRAND_L = "#e6f3f3";
const WCAG    = "https://www.w3.org/TR/WCAG22/";

const META = {
  product: "EndsideOut Games Platform",
  version: "v1.1",
  date:    "December 2026",
  contact: "info@endsideout.org",

  description:
    "EndsideOut Games is a web-based interactive health-education platform serving K–12 students. " +
    "It provides 22 curriculum-aligned mini-games organized across three course tracks: Know Your Health, " +
    "covering nutrition, hydration, brain health, physical activity, and body image; the 7 Dimensions of " +
    "Wellbeing, encompassing social, emotional, environmental, intellectual, occupational, physical, and " +
    "spiritual health; and Financial Literacy. Game interactions include multiple-choice selection, " +
    "drag-and-drop sorting, and fill-in-the-blank mechanics. The platform includes text-to-speech " +
    "voiceovers, animated characters, and real-time progress tracking stored via Firebase Firestore. " +
    "It is deployed on Netlify and integrates with the Thinkific learning management system.",

  evalMethods:
    "The May 2026 evaluation was conducted by the product engineering team through manual source-code review of all " +
    "game React components against each applicable WCAG 2.x success criterion. Automated accessibility " +
    "checks were performed using the Storybook Accessibility Addon (axe-core ruleset) during component " +
    "development. Keyboard-only navigation was tested in Chrome 124 and Safari 17. Semantic structure " +
    "and ARIA role verification were performed using macOS VoiceOver and the Chrome Accessibility Tree " +
    "inspector. Colour contrast was evaluated using the Chrome DevTools contrast checker. All testers " +
    "had full working knowledge of the product's functionality and interaction flows. The December 2026 " +
    "update was evaluated with automated axe-core scans of the games' start and play screens in " +
    "Chromium, automated keyboard tests using Playwright, and source-code review of each change.",

  notes:
    "This report reflects the accessibility state of the platform as of December 2026. The May 2026 " +
    "version of this report set a target of full conformance by June 30, 2026; that target was not met. " +
    "Since then, two rounds of fixes have shipped: a skip link, a main landmark and per-page titles; " +
    "focus management after game screens change; site-wide Sound off and No time limit settings; " +
    "higher-contrast text; keyboard and tap alternatives to dragging in every game; and screen-reader " +
    "announcements for game feedback. Ratings below have been revised to match, and some earlier " +
    "Supports ratings have been lowered where they had not been verified. A manual screen-reader " +
    "and tablet review is still to be completed. EndsideOut now targets WCAG 2.1 Level AA conformance, " +
    "the standard named in the ADA Title II rule for state and local government, by December 15, 2026. " +
    "This document will be updated as each phase is completed.",
};

type Level =
  | "Supports"
  | "Partially Supports"
  | "Does Not Support"
  | "Not Applicable"
  | "Not Evaluated";

interface Criterion {
  id:      string;
  label:   string;
  anchor:  string;
  badge?:  string;
  level:   Level;
  remarks: string;
}

const LEVEL_STYLE: Record<Level, { color: string; bg: string; border: string }> = {
  "Supports":           { color: "#14532d", bg: "#f0fdf4", border: "#86efac" },
  "Partially Supports": { color: "#78350f", bg: "#fffbeb", border: "#fcd34d" },
  "Does Not Support":   { color: "#7f1d1d", bg: "#fef2f2", border: "#fca5a5" },
  "Not Applicable":     { color: "#374151", bg: "#f9fafb", border: "#d1d5db" },
  "Not Evaluated":      { color: "#374151", bg: "#f9fafb", border: "#d1d5db" },
};

const LEVEL_A: Criterion[] = [
  {
    id: "1.1.1", label: "Non-text Content", anchor: "#text-equiv-all", badge: "Level A",
    level: "Partially Supports",
    remarks:
      "The decorative 3D mascot canvas is now hidden from assistive technology, and interactive game pieces that are shown mainly as emoji or images now carry accessible names (for example \"Add Apple to the plate\"). SVG characters and illustrations that carry meaning (for example the water glass and the race track) now have text alternatives that update as the game changes, and decorative SVGs and emoji are hidden from screen readers. A full screen-reader review to confirm this is scheduled.",
  },
  {
    id: "1.2.1", label: "Audio-only and Video-only (Prerecorded)", anchor: "#audio-only-and-video-only-prerecorded", badge: "Level A",
    level: "Partially Supports",
    remarks:
      "Each game opens with a prerecorded instruction clip spoken by the helper character. The same instructions are shown as text in the helper's speech bubble while the clip plays, and can be shown again at any time with the Help button. With sound turned off, the text is shown instead of playing the clip and is sent to screen readers. The First Paycheck pages read aloud text that is already on screen. The wording of every clip has not yet been checked word for word against its text.",
  },
  {
    id: "1.2.2", label: "Captions (Prerecorded)", anchor: "#captions-prerecorded", badge: "Level A",
    level: "Not Applicable",
    remarks:
      "The platform has no prerecorded video. Its instruction clips are audio-only and are covered under 1.2.1.",
  },
  {
    id: "1.2.3", label: "Audio Description or Media Alternative (Prerecorded)", anchor: "#audio-description-or-media-alternative-prerecorded", badge: "Level A",
    level: "Not Applicable",
    remarks: "The platform does not use prerecorded synchronized video content.",
  },
  {
    id: "1.3.1", label: "Info and Relationships", anchor: "#info-and-relationships", badge: "Level A",
    level: "Partially Supports",
    remarks:
      "Every page now has a single main landmark and a skip link target. Game choice cards, jars, drop zones and falling items are exposed as buttons with names and pressed states, and the Banking Word Hunt letter grid uses grid, row and gridcell roles. Some in-game screens still lack a level-one heading, a few pages skip heading levels, and score badges and timers are not yet grouped or labelled. Manual screen-reader verification is still to be completed.",
  },
  {
    id: "1.3.2", label: "Meaningful Sequence", anchor: "#meaningful-sequence", badge: "Level A",
    level: "Supports",
    remarks: "Content is presented in a DOM order that matches the intended reading sequence.",
  },
  {
    id: "1.3.3", label: "Sensory Characteristics", anchor: "#sensory-characteristics", badge: "Level A",
    level: "Supports",
    remarks:
      "Every game's instructions were reviewed one by one. Instructions no longer depend on colour, shape or position alone: they name the target in words (for example \"Drag or tap each food into the right group\" and \"tap a habit and then tap Good Habit or Bad Habit\"), and connected habits in Study Habits show the words Good or Bad next to the coloured marker.",
  },
  {
    id: "1.4.1", label: "Use of Color", anchor: "#use-of-color", badge: "Level A",
    level: "Supports",
    remarks:
      "Correct and incorrect feedback uses text and icons as well as colour. The countdown timer no longer relies on its colour change alone: when time is running low a warning symbol (⚠️) appears next to the time, and screen readers hear \"Hurry!\" with the seconds left.",
  },
  {
    id: "1.4.2", label: "Audio Control", anchor: "#audio-control", badge: "Level A",
    level: "Supports",
    remarks:
      "A Sound on / Sound off button in the settings (⚙️) menu of the game helper, available on every game page, turns off all mascot voice, read-aloud and sound effects. The setting is remembered between games. Closing the mascot panel also stops any audio that is playing.",
  },
  {
    id: "2.1.1", label: "Keyboard", anchor: "#keyboard", badge: "Level A",
    level: "Partially Supports",
    remarks:
      "All games now have a keyboard path: game pieces can be reached with Tab and chosen with Enter or Space, drag-and-drop games offer a choose-then-place alternative, and the Banking Word Hunt grid can be moved with arrow keys. Automated tests confirm keyboard play in several games. The two arcade games (Planet Protector and Habit Guard) are playable from the keyboard in slow mode but remain demanding, and full keyboard-only play-throughs of every game have not yet been completed.",
  },
  {
    id: "2.1.2", label: "No Keyboard Trap", anchor: "#no-keyboard-trap", badge: "Level A",
    level: "Supports",
    remarks: "No modal dialogs or custom focus traps are implemented. Keyboard users can navigate freely between elements.",
  },
  {
    id: "2.1.4", label: "Character Key Shortcuts", anchor: "#character-key-shortcuts", badge: "Level A — 2.1 and 2.2",
    level: "Not Applicable",
    remarks: "The platform does not implement single-character keyboard shortcuts.",
  },
  {
    id: "2.2.1", label: "Timing Adjustable", anchor: "#timing-adjustable", badge: "Level A",
    level: "Supports",
    remarks:
      "A \"No time limit\" setting in the same settings (⚙️) menu turns off the countdown in all timed games, and the timer shows \"No limit\". In the two arcade games the same setting slows falling items to one tenth of their normal speed, spaces them further apart and adds a Finish button, and an item that has keyboard focus or has been picked up stops falling. The setting is remembered between games.",
  },
  {
    id: "2.2.2", label: "Pause, Stop, Hide", anchor: "#pause-stop-hide", badge: "Level A",
    level: "Supports",
    remarks:
      "The Surya Namaskar pose animation has a pause button and starts paused when the user has asked their system to reduce motion. Other looping animations (bouncing, pulsing and the race runner) stop on their own within about five seconds, and all animation is turned off when the user has asked their system to reduce motion.",
  },
  {
    id: "2.3.1", label: "Three Flashes or Below Threshold", anchor: "#three-flashes-or-below-threshold", badge: "Level A",
    level: "Supports",
    remarks: "The platform contains no flashing or strobing content.",
  },
  {
    id: "2.4.1", label: "Bypass Blocks", anchor: "#bypass-blocks", badge: "Level A",
    level: "Supports",
    remarks:
      "A \"Skip to main content\" link is the first item on every page and moves keyboard focus to the main content region.",
  },
  {
    id: "2.4.2", label: "Page Titled", anchor: "#page-titled", badge: "Level A",
    level: "Supports",
    remarks:
      "Every page has its own title that names the game or page and its course, for example \"Set 1 – Know Your Health | EndsideOut Games\". An automated test checks that more than 40 routes have unique titles.",
  },
  {
    id: "2.4.3", label: "Focus Order", anchor: "#focus-order", badge: "Level A",
    level: "Partially Supports",
    remarks:
      "When a game's Start button or a finished screen is removed, focus now moves to the new screen's heading instead of being lost. Focus order within some game screens has not yet been verified manually.",
  },
  {
    id: "2.4.4", label: "Link Purpose (In Context)", anchor: "#link-purpose-in-context", badge: "Level A",
    level: "Supports",
    remarks:
      "All navigation links use descriptive visible text, including \"Back to Set 1\", \"Exit\", " +
      "\"Play Again\", and \"See Results\". No ambiguous link text is present.",
  },
  {
    id: "2.5.1", label: "Pointer Gestures", anchor: "#pointer-gestures", badge: "Level A — 2.1 and 2.2",
    level: "Partially Supports",
    remarks:
      "Every drag interaction now has a single-tap alternative: tap an item, then tap where it goes, or tap the target directly. Line-drawing in Study Habits has a tap alternative. These alternatives have been tested in a desktop browser; testing on tablets is still to be completed.",
  },
  {
    id: "2.5.2", label: "Pointer Cancellation", anchor: "#pointer-cancellation", badge: "Level A — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "Game selections in choice-based games are triggered on pointer-up. Releasing the pointer " +
      "outside a target before the up-event cancels the action. No irreversible function is " +
      "triggered on the down-event.",
  },
  {
    id: "2.5.3", label: "Label in Name", anchor: "#label-in-name", badge: "Level A — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "The accessible name of every game control and drop zone now starts with its visible label (for example \"Needs: put Rent in this jar\" for the Needs jar). An automated test checks the drag-and-tap games for any control whose name does not include its visible text.",
  },
  {
    id: "2.5.4", label: "Motion Actuation", anchor: "#motion-actuation", badge: "Level A — 2.1 and 2.2",
    level: "Not Applicable",
    remarks: "No functionality is triggered by device motion or user motion.",
  },
  {
    id: "3.1.1", label: "Language of Page", anchor: "#language-of-page", badge: "Level A",
    level: "Supports",
    remarks: "The root HTML element sets lang=\"en\" in the application's index.html file.",
  },
  {
    id: "3.2.1", label: "On Focus", anchor: "#on-focus", badge: "Level A",
    level: "Supports",
    remarks: "No unexpected context changes occur when any element receives focus.",
  },
  {
    id: "3.2.2", label: "On Input", anchor: "#on-input", badge: "Level A",
    level: "Supports",
    remarks: "The player profile form does not trigger page navigation or context changes on input.",
  },
  {
    id: "3.2.6", label: "Consistent Help", anchor: "#consistent-help", badge: "Level A — 2.2 only",
    level: "Supports",
    remarks:
      "The mascot widget Help button appears in a consistent position on every game screen and " +
      "provides audio instruction replay.",
  },
  {
    id: "3.3.1", label: "Error Identification", anchor: "#error-identification", badge: "Level A",
    level: "Supports",
    remarks:
      "Incorrect game answers come with text feedback. On the player profile form, each field with a problem is marked as invalid, shows a text error under the field that is linked to it for screen readers, and is listed in an error summary that is announced; focus moves to the first field to fix.",
  },
  {
    id: "3.3.2", label: "Labels or Instructions", anchor: "#labels-or-instructions", badge: "Level A",
    level: "Supports",
    remarks:
      "Game instructions are shown as text and read aloud at the start of each game, and they describe both the drag and the tap way to play. Every field on the player profile form has a visible label tied to the field, and required fields are marked both in the label text and in code.",
  },
  {
    id: "3.3.7", label: "Redundant Entry", anchor: "#redundant-entry", badge: "Level A — 2.2 only",
    level: "Supports",
    remarks:
      "Player profile information, including name, grade, teacher, and school, is stored in " +
      "localStorage and is not requested again during a session.",
  },
  {
    id: "4.1.1", label: "Parsing", anchor: "#parsing", badge: "Level A",
    level: "Supports",
    remarks:
      "React 19 produces valid HTML5 markup. Per the WCAG 2.0 and 2.1 September 2023 editorial " +
      "errata, this criterion is considered satisfied when markup is valid.",
  },
  {
    id: "4.1.2", label: "Name, Role, Value", anchor: "#name-role-value", badge: "Level A",
    level: "Partially Supports",
    remarks:
      "Custom game controls now expose a button role, an accessible name, and pressed or disabled states. The settings buttons use aria-pressed, and the word grid uses grid roles with selected states. Some decorative and status elements still lack names or roles. Manual screen-reader verification is still to be completed.",
  },
];

const LEVEL_AA: Criterion[] = [
  {
    id: "1.2.4", label: "Captions (Live)", anchor: "#captions-live", badge: "Level AA",
    level: "Not Applicable",
    remarks: "The platform does not include live audio or video streaming.",
  },
  {
    id: "1.2.5", label: "Audio Description (Prerecorded)", anchor: "#audio-description-prerecorded", badge: "Level AA",
    level: "Not Applicable",
    remarks: "The platform does not use prerecorded synchronized video content.",
  },
  {
    id: "1.3.4", label: "Orientation", anchor: "#orientation", badge: "Level AA — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "Game layouts use responsive CSS utilities and adapt to both portrait and landscape " +
      "orientations without restricting display to a single orientation.",
  },
  {
    id: "1.3.5", label: "Identify Input Purpose", anchor: "#identify-input-purpose", badge: "Level AA — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "Player profile and admin sign-in fields that ask for information about the user carry standard autocomplete values (name, organization, email and current-password). Grade and teacher have no matching standard value.",
  },
  {
    id: "1.4.3", label: "Contrast (Minimum)", anchor: "#contrast-minimum", badge: "Level AA",
    level: "Supports",
    remarks:
      "Low-contrast text colours were replaced across the platform, including white text on gradient-coloured buttons, the First Paycheck pages, and the feedback and results screens of every game. Automated contrast checks, plus a separate check of text on gradient backgrounds (which standard tools skip), report no failures on the start, play and results screens of every game.",
  },
  {
    id: "1.4.4", label: "Resize text", anchor: "#resize-text", badge: "Level AA",
    level: "Partially Supports",
    remarks:
      "Text uses relative sizing in most places, but the games have not been fully re-tested at 200% zoom, and some fixed-size game boards may clip or overlap text when enlarged.",
  },
  {
    id: "1.4.5", label: "Images of Text", anchor: "#images-of-text", badge: "Level AA",
    level: "Supports",
    remarks: "All text is rendered as HTML text. The platform does not use images of text.",
  },
  {
    id: "1.4.10", label: "Reflow", anchor: "#reflow", badge: "Level AA — 2.1 and 2.2",
    level: "Partially Supports",
    remarks:
      "Game screens tested at a 320-pixel viewport width, including Least Sugar, Pair Matching, " +
      "Fruit or Vegetable, Eco Fix-It and Job Path Maze, now reflow without horizontal scrolling; " +
      "three-column layouts stack into one column. A check of every page at 400% zoom is still to be completed.",
  },
  {
    id: "1.4.11", label: "Non-text Contrast", anchor: "#non-text-contrast", badge: "Level AA — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "Focus indicators use a dark 3-pixel outline with a white inner band, which stays above 3:1 on both light and coloured backgrounds. Form field borders were darkened to meet 3:1, and drop zones and game controls were checked against the 3:1 minimum.",
  },
  {
    id: "1.4.12", label: "Text Spacing", anchor: "#text-spacing", badge: "Level AA — 2.1 and 2.2",
    level: "Partially Supports",
    remarks:
      "Most content reflows when text spacing is increased, but this has not been verified in every game, and some fixed-height cards may cut off text.",
  },
  {
    id: "1.4.13", label: "Content on Hover or Focus", anchor: "#content-on-hover-or-focus", badge: "Level AA — 2.1 and 2.2",
    level: "Not Applicable",
    remarks: "The platform does not present content that appears exclusively on hover or focus.",
  },
  {
    id: "2.4.5", label: "Multiple Ways", anchor: "#multiple-ways", badge: "Level AA",
    level: "Supports",
    remarks:
      "Games can be reached from their course and module pages, and also from an All games page that lists every game grouped by course with a filter box. The All games page is linked from the footer of every page. An automated test checks that every game route is on the list.",
  },
  {
    id: "2.4.6", label: "Headings and Labels", anchor: "#headings-and-labels", badge: "Level AA",
    level: "Partially Supports",
    remarks:
      "Every game screen, including the First Paycheck pages, has one level-one heading, and skipped " +
      "heading levels have been fixed. Every page uses a main landmark. Labels on form fields and " +
      "interactive sections will be confirmed in the manual screen-reader review.",
  },
  {
    id: "2.4.7", label: "Focus Visible", anchor: "#focus-visible", badge: "Level AA",
    level: "Supports",
    remarks:
      "Every link, button, form field and custom game control shows a dark 3-pixel focus outline with a white inner band when reached by keyboard, so it is visible on light and coloured backgrounds alike. The First Paycheck pages have their own visible focus styles. An automated test tabs through pages and checks that the outline is drawn.",
  },
  {
    id: "2.4.11", label: "Focus Not Obscured (Minimum)", anchor: "#focus-not-obscured-minimum", badge: "Level AA — 2.2 only",
    level: "Partially Supports",
    remarks:
      "The mascot widget floating overlay occupies the bottom-right corner of the viewport and " +
      "may partially obscure focused elements positioned in that area.",
  },
  {
    id: "2.5.7", label: "Dragging Movements", anchor: "#dragging-movements", badge: "Level AA — 2.2 only",
    level: "Partially Supports",
    remarks:
      "Every drag-and-drop and line-drawing interaction now has a non-dragging alternative using taps, clicks or the keyboard. Testing on tablets is still to be completed.",
  },
  {
    id: "2.5.8", label: "Target Size (Minimum)", anchor: "#target-size-minimum", badge: "Level AA — 2.2 only",
    level: "Partially Supports",
    remarks:
      "Most controls meet the 24 by 24 pixel minimum, and the mascot close button was enlarged to meet it. Small Back links and icon-only buttons in the games have been enlarged to meet it. Letter-grid cells on narrow screens have not yet been measured.",
  },
  {
    id: "3.1.2", label: "Language of Parts", anchor: "#language-of-parts", badge: "Level AA",
    level: "Not Applicable",
    remarks: "The platform is English-only and contains no passages in other languages.",
  },
  {
    id: "3.2.3", label: "Consistent Navigation", anchor: "#consistent-navigation", badge: "Level AA",
    level: "Supports",
    remarks:
      "Navigation elements, including back links, exit links, the logo, the score badge, and " +
      "the timer, appear in the same relative order across all game and module screens.",
  },
  {
    id: "3.2.4", label: "Consistent Identification", anchor: "#consistent-identification", badge: "Level AA",
    level: "Supports",
    remarks:
      "Components that perform the same function, such as the score badge, timer, mascot Help " +
      "button, and back link, are identified consistently across all screens.",
  },
  {
    id: "3.3.3", label: "Error Suggestion", anchor: "#error-suggestion", badge: "Level AA",
    level: "Supports",
    remarks:
      "Incorrect game answers come with a text explanation of the correct choice. Each player profile form error says how to fix it, for example \"Enter your name, for example Maya Lee.\" or \"Choose your school from the list.\"",
  },
  {
    id: "3.3.4", label: "Error Prevention (Legal, Financial, Data)", anchor: "#error-prevention-legal-financial-data", badge: "Level AA",
    level: "Not Applicable",
    remarks: "The platform does not involve legal, financial, or irreversible data submission.",
  },
  {
    id: "3.3.8", label: "Accessible Authentication (Minimum)", anchor: "#accessible-authentication-minimum", badge: "Level AA — 2.2 only",
    level: "Supports",
    remarks:
      "The player profile form requires only name and grade entry and imposes no cognitive " +
      "function test. The admin login uses standard email and password without a CAPTCHA.",
  },
  {
    id: "4.1.3", label: "Status Messages", anchor: "#status-messages", badge: "Level AA — 2.1 and 2.2",
    level: "Partially Supports",
    remarks:
      "A shared, visually hidden live region now announces questions, correct and incorrect feedback (including the right answer), progress, time running out and final scores in all games. Manual screen-reader verification is still to be completed.",
  },
];

const LEVEL_AAA: Criterion[] = [
  {
    id: "1.2.6", label: "Sign Language (Prerecorded)", anchor: "#sign-language-prerecorded", badge: "Level AAA",
    level: "Does Not Support",
    remarks: "No sign language interpretation is provided for audio content.",
  },
  {
    id: "1.2.7", label: "Extended Audio Description (Prerecorded)", anchor: "#extended-audio-description-prerecorded", badge: "Level AAA",
    level: "Not Applicable",
    remarks: "The platform does not use prerecorded synchronized video content.",
  },
  {
    id: "1.2.8", label: "Media Alternative (Prerecorded)", anchor: "#media-alternative-prerecorded", badge: "Level AAA",
    level: "Not Applicable",
    remarks: "The platform does not use prerecorded video content.",
  },
  {
    id: "1.2.9", label: "Audio-only (Live)", anchor: "#audio-only-live", badge: "Level AAA",
    level: "Not Applicable",
    remarks: "The platform does not stream live audio content.",
  },
  {
    id: "1.3.6", label: "Identify Purpose", anchor: "#identify-purpose", badge: "Level AAA — 2.1 and 2.2",
    level: "Not Evaluated",
    remarks: "This criterion was not evaluated in the current report cycle.",
  },
  {
    id: "1.4.6", label: "Contrast (Enhanced)", anchor: "#contrast-enhanced", badge: "Level AAA",
    level: "Not Evaluated",
    remarks: "A comprehensive enhanced contrast audit has not been completed.",
  },
  {
    id: "1.4.7", label: "Low or No Background Audio", anchor: "#low-or-no-background-audio", badge: "Level AAA",
    level: "Supports",
    remarks:
      "Text-to-speech voiceovers are delivered without background audio. Sound effects are " +
      "brief and do not play concurrently with speech.",
  },
  {
    id: "1.4.8", label: "Visual Presentation", anchor: "#visual-presentation", badge: "Level AAA",
    level: "Not Evaluated",
    remarks: "This criterion was not evaluated in the current report cycle.",
  },
  {
    id: "1.4.9", label: "Images of Text (No Exception)", anchor: "#images-of-text-no-exception", badge: "Level AAA",
    level: "Supports",
    remarks: "The platform does not use images of text.",
  },
  {
    id: "2.1.3", label: "Keyboard (No Exception)", anchor: "#keyboard-no-exception", badge: "Level AAA",
    level: "Does Not Support",
    remarks:
      "Drag-and-drop games have no keyboard alternative. Full keyboard operability without " +
      "exception is not achieved. Refer to criterion 2.1.1 for detail.",
  },
  {
    id: "2.2.3", label: "No Timing", anchor: "#no-timing", badge: "Level AAA",
    level: "Does Not Support",
    remarks:
      "All game modes include countdown timers as a core mechanic. No untimed game mode " +
      "is available.",
  },
  {
    id: "2.2.4", label: "Interruptions", anchor: "#interruptions", badge: "Level AAA",
    level: "Not Evaluated",
    remarks: "This criterion was not evaluated in the current report cycle.",
  },
  {
    id: "2.2.5", label: "Re-authenticating", anchor: "#re-authenticating", badge: "Level AAA",
    level: "Not Applicable",
    remarks: "The platform does not implement session timeouts that require re-authentication.",
  },
  {
    id: "2.2.6", label: "Timeouts", anchor: "#timeouts", badge: "Level AAA — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "Game sessions do not expire due to inactivity. Firebase authentication sessions persist " +
      "without data loss.",
  },
  {
    id: "2.3.2", label: "Three Flashes", anchor: "#three-flashes", badge: "Level AAA",
    level: "Supports",
    remarks: "No content flashes more than three times per second.",
  },
  {
    id: "2.3.3", label: "Animation from Interactions", anchor: "#animation-from-interactions", badge: "Level AAA — 2.1 and 2.2",
    level: "Does Not Support",
    remarks:
      "CSS animations triggered by user interaction do not respond to the prefers-reduced-motion " +
      "media query. No reduced-motion alternative is implemented.",
  },
  {
    id: "2.4.8", label: "Location", anchor: "#location", badge: "Level AAA",
    level: "Partially Supports",
    remarks:
      "Module overview pages indicate which games belong to each module. The platform does not " +
      "provide breadcrumb navigation or a site-map location indicator.",
  },
  {
    id: "2.4.9", label: "Link Purpose (Link Only)", anchor: "#link-purpose-link-only", badge: "Level AAA",
    level: "Supports",
    remarks: "All links use descriptive visible text that conveys their purpose without requiring surrounding context.",
  },
  {
    id: "2.4.10", label: "Section Headings", anchor: "#section-headings", badge: "Level AAA",
    level: "Partially Supports",
    remarks:
      "Each game page uses an h1 heading. Multi-section game screens, such as the scenario " +
      "card, choice area, and feedback panel, do not use additional section-level headings.",
  },
  {
    id: "2.4.12", label: "Focus Not Obscured (Enhanced)", anchor: "#focus-not-obscured-enhanced", badge: "Level AAA — 2.2 only",
    level: "Not Evaluated",
    remarks: "This criterion was not evaluated in the current report cycle.",
  },
  {
    id: "2.4.13", label: "Focus Appearance", anchor: "#focus-appearance", badge: "Level AAA — 2.2 only",
    level: "Does Not Support",
    remarks:
      "No custom focus-visible styles meeting the minimum area, perimeter, and contrast " +
      "requirements have been implemented for interactive elements.",
  },
  {
    id: "2.5.5", label: "Target Size", anchor: "#target-size", badge: "Level AAA — 2.1 and 2.2",
    level: "Supports",
    remarks:
      "Game choice panels and primary action buttons substantially exceed the 44 by 44 pixel " +
      "enhanced target size requirement.",
  },
  {
    id: "2.5.6", label: "Concurrent Input Mechanisms", anchor: "#concurrent-input-mechanisms", badge: "Level AAA — 2.1 and 2.2",
    level: "Supports",
    remarks: "The platform supports touch and mouse pointer input simultaneously without restricting either.",
  },
  {
    id: "3.1.3", label: "Unusual Words", anchor: "#unusual-words", badge: "Level AAA",
    level: "Partially Supports",
    remarks:
      "Health terminology is explained in context through game feedback text and text-to-speech " +
      "narration. No dedicated glossary is available.",
  },
  {
    id: "3.1.4", label: "Abbreviations", anchor: "#abbreviations", badge: "Level AAA",
    level: "Not Applicable",
    remarks: "Game content does not use unexpanded abbreviations.",
  },
  {
    id: "3.1.5", label: "Reading Level", anchor: "#reading-level", badge: "Level AAA",
    level: "Supports",
    remarks:
      "Game content is written and validated at a Grade 3 to 4 reading level. Text-to-speech " +
      "pacing is set to approximately 120 words per minute, calibrated for the target age group.",
  },
  {
    id: "3.1.6", label: "Pronunciation", anchor: "#pronunciation", badge: "Level AAA",
    level: "Not Applicable",
    remarks: "Game content does not contain words with ambiguous pronunciation.",
  },
  {
    id: "3.2.5", label: "Change on Request", anchor: "#change-on-request", badge: "Level AAA",
    level: "Not Evaluated",
    remarks: "This criterion was not evaluated in the current report cycle.",
  },
  {
    id: "3.3.5", label: "Help", anchor: "#help", badge: "Level AAA",
    level: "Partially Supports",
    remarks:
      "The mascot widget provides instruction replay on all game screens. Step-by-step " +
      "contextual help for individual game interactions is not available.",
  },
  {
    id: "3.3.6", label: "Error Prevention (All)", anchor: "#error-prevention-all", badge: "Level AAA",
    level: "Partially Supports",
    remarks:
      "Game choices can be reviewed before a user advances to the next question. No data loss " +
      "results from an incorrect selection. The player profile form does not include a " +
      "confirmation step prior to submission.",
  },
  {
    id: "3.3.9", label: "Accessible Authentication (Enhanced)", anchor: "#accessible-authentication-enhanced", badge: "Level AAA — 2.2 only",
    level: "Supports",
    remarks: "No cognitive function tests are required for any authentication flow in the platform.",
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function LevelBadge({ level }: { level: Level }) {
  const s = LEVEL_STYLE[level];
  return (
    <span style={{
      display:      "inline-block",
      padding:      "3px 10px",
      borderRadius: 99,
      fontSize:     "0.77rem",
      fontWeight:   700,
      fontFamily:   "sans-serif",
      color:        s.color,
      background:   s.bg,
      border:       `1px solid ${s.border}`,
      whiteSpace:   "nowrap",
    }}>
      {level}
    </span>
  );
}

function CriteriaTable({ criteria, tableNum, title }: {
  criteria:  Criterion[];
  tableNum:  number;
  title:     string;
}) {
  return (
    <section className="print-section" aria-labelledby={`t${tableNum}`} style={{ marginBottom: "3rem" }}>
      {/* Screen heading — hidden in print; the in-thead row takes over */}
      <h2
        id={`t${tableNum}`}
        style={{
          fontSize:     "1rem",
          fontWeight:   700,
          color:        "white",
          background:   BRAND,
          padding:      "10px 16px",
          margin:       0,
          borderRadius: "6px 6px 0 0",
          fontFamily:   "sans-serif",
        }}
      >
        Table {tableNum}: Success Criteria, {title}
      </h2>
      <div style={{ overflowX: "auto", border: "1px solid #d1d5db", borderTop: "none", borderRadius: "0 0 6px 6px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
          <thead>
            {/* Repeating title row — hidden on screen, repeats on every print page */}
            <tr className="table-title-row">
              <th
                colSpan={3}
                style={{
                  padding:    "6px 0 4px",
                  fontFamily: "sans-serif",
                  fontWeight: 700,
                  fontSize:   "0.9rem",
                  color:      BRAND,
                  borderBottom: `2px solid ${BRAND}`,
                  textAlign:  "left",
                }}
              >
                Table {tableNum}: Success Criteria, {title}
              </th>
            </tr>
            <tr style={{ background: "#f8fafa" }}>
              {(["Criteria", "Conformance Level", "Remarks and Explanations"] as const).map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  style={{
                    padding:       "10px 14px",
                    textAlign:     "left",
                    fontFamily:    "sans-serif",
                    fontWeight:    700,
                    borderBottom:  `2px solid ${BRAND}`,
                    color:         BRAND,
                    width:         i === 0 ? "34%" : i === 1 ? "18%" : undefined,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={c.id} style={{ background: i % 2 === 0 ? "white" : BRAND_L, borderBottom: "1px solid #e5e7eb" }}>
                <td style={{ padding: "10px 14px", verticalAlign: "top", lineHeight: 1.5 }}>
                  <a
                    href={`${WCAG}${c.anchor}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: BRAND, fontWeight: 700, textDecoration: "underline", fontFamily: "sans-serif" }}
                  >
                    {c.id} {c.label}
                  </a>
                  {c.badge && (
                    <span style={{ display: "block", fontSize: "0.72rem", color: "#4b5563", marginTop: 2, fontFamily: "sans-serif" }}>
                      ({c.badge})
                    </span>
                  )}
                </td>
                <td style={{ padding: "10px 14px", verticalAlign: "top" }}>
                  <LevelBadge level={c.level} />
                </td>
                <td style={{ padding: "10px 14px", verticalAlign: "top", lineHeight: 1.75, color: "#374151", fontFamily: "sans-serif" }}>
                  {c.remarks}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export function VPATReport(): React.JSX.Element {
  return (
    <>
      <style>{`
        /* Hide the repeating title row on screen — the h2 above the table serves that role */
        .table-title-row { display: none; }

        @media print {
          .no-print { display: none !important; }
          a[href]::after { content: none; }

          /* Full width on paper, no side padding waste */
          .print-container { max-width: 100% !important; padding: 0.25rem 0.75rem !important; }

          /* Tighten global line-height — the biggest space saver */
          * { line-height: 1.35 !important; }

          /* Compact font size throughout */
          body, p, td, th, li, span { font-size: 8.5pt !important; }
          h1 { font-size: 15pt !important; margin-bottom: 0.75rem !important; }
          h2 { font-size: 10.5pt !important; margin-top: 0 !important; margin-bottom: 0.25rem !important; page-break-after: avoid; }
          h3 { page-break-after: avoid; }
          p  { margin-top: 0.1rem !important; margin-bottom: 0.3rem !important; }

          /* Hide the screen-only table section heading — the in-thead title row takes over in print */
          h2[id^="t"] { display: none !important; }

          /* Show the in-thead repeating title row only in print */
          .table-title-row { display: table-row !important; }

          /* Compress table cell padding — single biggest layout win */
          td, th { padding: 5px 8px !important; }

          /* Collapse section margins — zero top margin prevents gaps between intro text and first table */
          section { margin-top: 0 !important; margin-bottom: 0.5rem !important; }
          header  { padding-bottom: 0.75rem !important; margin-bottom: 1rem !important; }

          /* Remove overflow wrappers — they block row-level page breaks inside criteria tables */
          div    { overflow: visible !important; }

          /* Table structure */
          table  { page-break-inside: auto; border-collapse: collapse !important; width: 100%; }
          thead  { display: table-header-group; }

          /* Only row-level page-break prevention — don't try to keep whole sections together */
          tr     { page-break-inside: avoid; }

          /* Allow all sections to flow naturally — no forced page-break-before */
          .print-section { page-break-before: auto; }
          .print-keep    { page-break-inside: avoid; }
        }
      `}</style>

      <div className="print-container" style={{ maxWidth: 1040, margin: "0 auto", padding: "2rem 1.25rem", color: "#1a1a1a" }}>

        {/* Toolbar */}
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <Link to="/" style={{ color: BRAND, fontWeight: 600, fontFamily: "sans-serif", fontSize: "0.88rem", textDecoration: "none" }}>
            &larr; Back to Home
          </Link>
          <button
            onClick={() => window.print()}
            style={{
              background:   BRAND,
              color:        "white",
              border:       "none",
              borderRadius: 8,
              padding:      "9px 20px",
              fontWeight:   700,
              fontSize:     "0.88rem",
              cursor:       "pointer",
              fontFamily:   "sans-serif",
            }}
          >
            Print / Save as PDF
          </button>
        </div>

        {/* Report header */}
        <header style={{ borderBottom: `3px solid ${BRAND}`, paddingBottom: "1.75rem", marginBottom: "2rem" }}>
          <p style={{
            fontSize:      "0.78rem",
            fontWeight:    700,
            color:         BRAND,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            fontFamily:    "sans-serif",
            margin:        "0 0 6px",
          }}>
            WCAG Edition &middot; Based on VPAT&reg; Version 2.5Rev
          </p>
          <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: BRAND, margin: "0 0 1.5rem", fontFamily: "sans-serif", lineHeight: 1.25 }}>
            EndsideOut Accessibility Conformance Report
          </h1>

          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "0.88rem" }}>
            <tbody>
              {([
                ["Name of Product / Version", `${META.product}, ${META.version}`],
                ["Report Date",               META.date],
                ["Contact Information",       META.contact],
                ["Product Description",       META.description],
                ["Notes",                     META.notes],
                ["Evaluation Methods Used",   META.evalMethods],
              ] as [string, string][]).map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <th scope="row" style={{ padding: "9px 14px 9px 0", fontWeight: 700, fontFamily: "sans-serif", color: "#374151", width: "22%", verticalAlign: "top", whiteSpace: "nowrap" }}>
                    {k}
                  </th>
                  <td style={{ padding: "9px 0", fontFamily: "sans-serif", color: "#374151", lineHeight: 1.75 }}>
                    {k === "Contact Information"
                      ? <a href={`mailto:${v}`} style={{ color: BRAND, textDecoration: "underline" }}>{v}</a>
                      : v}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </header>

        {/* Remediation Schedule */}
        <section className="print-section" aria-labelledby="remediation-h" style={{ marginBottom: "2.5rem" }}>
          <h2 id="remediation-h" style={{ fontSize: "1.05rem", fontWeight: 700, color: BRAND, fontFamily: "sans-serif", marginBottom: "0.5rem" }}>
            Accessibility Remediation Schedule
          </h2>
          <p style={{ fontFamily: "sans-serif", fontSize: "0.88rem", color: "#374151", marginBottom: "0.75rem" }}>
            The following table shows remediation work completed since the May 2026 report and the work that
            remains. Remaining work targets WCAG 2.1 Level AA conformance by December 15, 2026.
          </p>
          <table style={{ borderCollapse: "collapse", fontSize: "0.83rem", width: "100%", border: "1px solid #c9cdd4" }}>
            <thead>
              <tr style={{ background: "#e8edf0" }}>
                {(["Phase", "Criteria", "Remediation Work", "Target Date"] as const).map((h, i) => (
                  <th key={h} scope="col" style={{
                    padding:      "10px 14px",
                    textAlign:    "left",
                    fontFamily:   "sans-serif",
                    fontWeight:   700,
                    color:        "#374151",
                    borderBottom: "1px solid #c9cdd4",
                    borderRight:  "1px solid #c9cdd4",
                    width:        i === 0 ? 80 : i === 1 ? "22%" : i === 3 ? 150 : undefined,
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {([
                [
                  "Done",
                  "2.4.1, 2.4.2, 2.4.3, 1.3.1",
                  "Skip link and single main landmark on every page; browser tab title set from each page's heading; focus moved to the new heading when a game screen changes.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "1.4.2, 2.2.1",
                  "Site-wide Sound on / off and Timer on / No time limit settings in the game helper (⚙️), remembered between games. All countdowns stop when No time limit is on.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "1.4.3",
                  "Low-contrast text colours replaced across all games and pages, including white text on gradient buttons and the First Paycheck pages.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "2.1.1, 2.5.1, 2.5.7, 4.1.2",
                  "Keyboard and single-tap play in every game: choice cards and drop zones exposed as buttons, choose-then-place alternative to dragging, arrow-key navigation in the word grid, slow mode for arcade games.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "4.1.3, 2.4.7, 2.2.2, 1.3.3",
                  "Screen-reader announcements for questions, feedback, progress and scores; visible focus outline on game controls; pause button for the pose animation; colour-only instructions reworded.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "1.1.1, 1.3.1, 2.4.6",
                  "Text alternatives for SVG characters and content emoji; a level-one heading on every game screen, including the First Paycheck pages; skipped heading levels fixed.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "2.2.1, 2.2.2",
                  "Arcade slow mode raised to ten times normal time, with items holding still while focused; looping animations stop within five seconds and respect the reduced-motion setting.",
                  "Completed December 2026",
                ],
                [
                  "Done",
                  "1.4.10, 2.5.8",
                  "Game layouts reflow at 320-pixel width without sideways scrolling; small Back links and icon buttons enlarged to at least 24 pixels.",
                  "Completed December 2026",
                ],
                [
                  "Phase 3",
                  "1.2.1",
                  "Check that every instruction clip matches the text shown in the helper's speech bubble word for word, and correct any that differ.",
                  "December 12, 2026",
                ],
                [
                  "Phase 3",
                  "1.4.4, 1.4.12",
                  "Test layouts at 200% zoom and with increased text spacing, and fix anything found.",
                  "December 12, 2026",
                ],
                [
                  "Phase 3",
                  "All criteria marked Partially Supports",
                  "Manual review with VoiceOver, NVDA and an iPad: full keyboard-only and tap-only play-through of every game, with fixes for anything found.",
                  "December 12, 2026",
                ],
                [
                  "Done",
                  "1.4.11, 2.5.3, 1.3.5, 2.4.5",
                  "Form field borders and focus outlines meet 3:1, accessible names start with the visible label, profile and sign-in fields use autocomplete, and an All games page offers a second way to find games.",
                  "Completed December 2026",
                ],
                [
                  "Review",
                  "All",
                  "Updated Accessibility Conformance Report published after re-testing.",
                  "December 15, 2026",
                ],
              ] as [string, string, string, string][]).map(([phase, criterion, work, date], i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "white" : "#f4f6f8", borderBottom: "1px solid #e2e5e9" }}>
                  <td style={{ padding: "10px 14px", fontFamily: "sans-serif", color: "#374151", borderRight: "1px solid #c9cdd4", fontWeight: 600, verticalAlign: "top", whiteSpace: "nowrap" }}>
                    {phase}
                  </td>
                  <td style={{ padding: "10px 14px", fontFamily: "sans-serif", color: BRAND, borderRight: "1px solid #c9cdd4", fontWeight: 700, verticalAlign: "top" }}>
                    {criterion}
                  </td>
                  <td style={{ padding: "10px 14px", fontFamily: "sans-serif", color: "#374151", borderRight: "1px solid #c9cdd4", lineHeight: 1.7, verticalAlign: "top" }}>
                    {work}
                  </td>
                  <td style={{ padding: "10px 14px", fontFamily: "sans-serif", color: "#374151", verticalAlign: "top", whiteSpace: "nowrap" }}>
                    {date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Applicable Standards */}
        <section className="print-section print-keep" aria-labelledby="standards-h" style={{ marginBottom: "2.5rem" }}>
          <h2 id="standards-h" style={{ fontSize: "1.05rem", fontWeight: 700, color: BRAND, fontFamily: "sans-serif", marginBottom: "0.75rem" }}>
            Applicable Standards / Guidelines
          </h2>
          <p style={{ fontFamily: "sans-serif", fontSize: "0.88rem", marginBottom: "0.75rem", color: "#374151" }}>
            This report covers the degree of conformance for the following accessibility standards:
          </p>
          <table style={{ borderCollapse: "collapse", fontSize: "0.85rem", width: "100%", border: "1px solid #c9cdd4" }}>
            <thead>
              <tr style={{ background: "#e8edf0" }}>
                <th scope="col" style={{ padding: "10px 16px", textAlign: "left",   fontFamily: "sans-serif", fontWeight: 700, color: "#374151", borderBottom: "1px solid #c9cdd4", borderRight: "1px solid #c9cdd4" }}>
                  Standard / Guideline
                </th>
                {(["Level A", "Level AA", "Level AAA"] as const).map(lv => (
                  <th key={lv} scope="col" style={{ padding: "10px 16px", textAlign: "left", fontFamily: "sans-serif", fontWeight: 700, color: "#374151", borderBottom: "1px solid #c9cdd4", borderRight: "1px solid #c9cdd4", width: 110 }}>
                    {lv}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {([
                ["Web Content Accessibility Guidelines 2.0", "Yes", "Yes", "Yes"],
                ["Web Content Accessibility Guidelines 2.1", "Yes", "Yes", "Yes"],
                ["Web Content Accessibility Guidelines 2.2", "Yes", "Yes", "Yes"],
              ] as [string, string, string, string][]).map(([std, a, aa, aaa], i) => (
                <tr key={std} style={{ background: i % 2 === 0 ? "white" : "#f4f6f8" }}>
                  <td style={{ padding: "10px 16px", fontFamily: "sans-serif", color: "#374151", borderBottom: "1px solid #e2e5e9", borderRight: "1px solid #c9cdd4" }}>
                    {std}
                  </td>
                  {[a, aa, aaa].map((val, j) => (
                    <td key={j} style={{ padding: "10px 16px", fontFamily: "sans-serif", color: "#374151", borderBottom: "1px solid #e2e5e9", borderRight: "1px solid #c9cdd4" }}>
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Terms */}
        <section className="print-section" aria-labelledby="terms-h" style={{ marginBottom: "2.5rem" }}>
          <h2 id="terms-h" style={{ fontSize: "1.05rem", fontWeight: 700, color: BRAND, fontFamily: "sans-serif", marginBottom: "0.75rem" }}>
            Terms
          </h2>
          <ul style={{ fontFamily: "sans-serif", fontSize: "0.88rem", lineHeight: 2.1, paddingLeft: "1.5rem", color: "#374151" }}>
            {([
              ["Supports",           "The functionality of the product has at least one method that meets the criterion without known defects or meets with equivalent facilitation."],
              ["Partially Supports", "Some functionality of the product does not meet the criterion."],
              ["Does Not Support",   "The majority of product functionality does not meet the criterion."],
              ["Not Applicable",     "The criterion is not relevant to the product."],
              ["Not Evaluated",      "The product has not been evaluated against the criterion. This term may only be used for WCAG Level AAA criteria."],
            ] as [Level, string][]).map(([term, def]) => (
              <li key={term}>
                <LevelBadge level={term} />{" "}
                <span style={{ marginLeft: 6 }}>{def}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* WCAG tables */}
        <section className="print-section" aria-labelledby="wcag-h">
          <h2 id="wcag-h" style={{ fontSize: "1.1rem", fontWeight: 800, color: BRAND, fontFamily: "sans-serif", marginBottom: "0.4rem" }}>
            WCAG 2.x Report
          </h2>
          <p style={{ fontFamily: "sans-serif", fontSize: "0.83rem", color: "#4b5563", marginBottom: "2rem" }}>
            Criteria are evaluated for full pages and complete processes, using technology in ways that
            are supported by accessibility features, in accordance with the WCAG 2.0 Conformance
            Requirements. Each criterion title links to the corresponding section of the W3C WCAG 2.2
            specification.
          </p>

          <CriteriaTable criteria={LEVEL_A}   tableNum={1} title="Level A" />
          <CriteriaTable criteria={LEVEL_AA}  tableNum={2} title="Level AA" />
          <CriteriaTable criteria={LEVEL_AAA} tableNum={3} title="Level AAA" />
        </section>

        {/* Footer */}
        <footer style={{ borderTop: `2px solid ${BRAND}`, paddingTop: "1rem", marginTop: "2rem", fontSize: "0.77rem", color: "#4b5563", fontFamily: "sans-serif" }}>
          <p>
            For questions regarding this report, contact{" "}
            <a href={`mailto:${META.contact}`} style={{ color: BRAND, textDecoration: "underline" }}>{META.contact}</a>
          </p>
        </footer>

      </div>
    </>
  );
}
