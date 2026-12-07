/* © 2026 EndsideOut, Inc. All rights reserved. */
import React from "react";
import { Link } from "react-router-dom";
import { COPYRIGHT_NOTICE } from "../lib/copyright";

const footerLink =
  "inline-block px-1 py-1 text-white underline underline-offset-2 hover:text-gray-100";

// Rendered once in App after the routes, so it sits at the end of every page
// in normal flow (never fixed) and does not cover game controls.
// The "All games" link gives every page a second way to reach any game (WCAG 2.4.5).
export function CopyrightFooter(): React.JSX.Element {
  return (
    <footer
      role="contentinfo"
      data-testid="copyright-footer"
      className="w-full bg-gray-900 text-gray-200 text-center text-sm py-3 px-4 print:bg-transparent print:text-gray-600"
    >
      <nav aria-label="Site" className="mb-1 print:hidden">
        <Link to="/all-games" className={footerLink}>All games</Link>
        <span aria-hidden="true" className="mx-2 text-gray-400">·</span>
        <Link to="/accessibility" className={footerLink}>Accessibility</Link>
      </nav>
      {COPYRIGHT_NOTICE}
    </footer>
  );
}
