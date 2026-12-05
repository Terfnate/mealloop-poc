'use client';

import Link from 'next/link';
import { forwardRef } from 'react';

export function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="3.4" strokeDasharray="58 11.1" transform="rotate(-60 16 16)" />
      <rect x="21" y="3.5" width="8.5" height="6.5" rx="1.6" fill="#1F8A5F" />
    </svg>
  );
}

export function HomeLogo() {
  return (
    <Link className="logo" href="/" aria-label="MealLoop home">
      <LogoMark />
      MealLoop
    </Link>
  );
}

/** The required About panel: demo data, no partnership, no certification, AI credit. */
export const AboutDialog = forwardRef<HTMLDialogElement>(function AboutDialog(_, ref) {
  return (
    <dialog className="about" ref={ref} aria-labelledby="aboutTitle">
      <h2 id="aboutTitle">About this prototype</h2>
      <ul>
        <li>Round 1 proof of concept for MealLoop. NextGen Founders, QSTP, Track 02: Circular Materials.</li>
        <li>Demo data only. No real customers or orders.</li>
        <li>Dieture is an example company. No partnership is implied.</li>
        <li>Not a food-safety certification.</li>
        <li>Built with the help of AI tools (Claude, by Anthropic).</li>
      </ul>
      <form method="dialog"><button className="btn-main" type="submit">Close</button></form>
    </dialog>
  );
});
