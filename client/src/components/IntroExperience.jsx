import React, { useEffect, useRef, useState } from 'react';
import { Coffee, Landmark, Rocket, Stethoscope } from 'lucide-react';
import learningIllustration from '../assets/financial-literacy-learning.svg';

const INTRO_SESSION_KEY = 'asr_fin_game_intro_seen_v1';

const internationalFlags = [
  {
    country: 'Japan',
    flag: (
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <rect width="60" height="40" fill="#fff" />
        <circle cx="30" cy="20" r="9" fill="#bc002d" />
      </svg>
    ),
  },
  {
    country: 'Brazil',
    flag: (
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <rect width="60" height="40" fill="#009b3a" />
        <path d="M30 5 54 20 30 35 6 20Z" fill="#ffdf00" />
        <circle cx="30" cy="20" r="8" fill="#002776" />
        <path d="M23 18c5-2 10-1 14 2" fill="none" stroke="#fff" strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    country: 'United Kingdom',
    flag: (
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <rect width="60" height="40" fill="#012169" />
        <path d="m0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="9" />
        <path d="m0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="3.5" />
        <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
        <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="6" />
      </svg>
    ),
  },
  {
    country: 'Kenya',
    flag: (
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <rect width="60" height="12" fill="#111" />
        <rect y="14" width="60" height="12" fill="#bb0000" />
        <rect y="28" width="60" height="12" fill="#006600" />
        <path d="M0 12h60M0 28h60" stroke="#fff" strokeWidth="2" />
        <path d="M30 8c-4 5-5 9-5 12s1 7 5 12c4-5 5-9 5-12s-1-7-5-12Z" fill="#bb0000" stroke="#fff" strokeWidth="1.4" />
        <path d="M30 12v16M27 16l6 8M33 16l-6 8" stroke="#111" strokeWidth="1" />
      </svg>
    ),
  },
  {
    country: 'Canada',
    flag: (
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <rect width="15" height="40" fill="#d80621" />
        <rect x="15" width="30" height="40" fill="#fff" />
        <rect x="45" width="15" height="40" fill="#d80621" />
        <path d="m30 7 3 6 4-2-1 5 4 2-5 2 1 7-4-3-2 6-2-6-4 3 1-7-5-2 4-2-1-5 4 2Z" fill="#d80621" />
      </svg>
    ),
  },
  {
    country: 'Australia',
    flag: (
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <rect width="60" height="40" fill="#012169" />
        <g transform="scale(.5)">
          <rect width="60" height="40" fill="#012169" />
          <path d="m0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="9" />
          <path d="m0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="3.5" />
          <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
          <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="6" />
        </g>
        <path d="m42 8 1 3 3 .2-2.4 1.8.9 3-2.5-1.8-2.5 1.8.9-3L38 11.2l3-.2ZM50 22l1 3 3 .2-2.4 1.8.9 3-2.5-1.8-2.5 1.8.9-3-2.4-1.8 3-.2ZM39 28l1 2 2 .2-1.6 1.2.6 2-2-1.2-1.6 1.2.6-2-1.6-1.2 2-.2Z" fill="#fff" />
      </svg>
    ),
  },
];

const shouldShowIntro = () => {
  if (window.location.hash) return false;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== 'seen';
  } catch {
    return false;
  }
};

export const IntroExperience = () => {
  const [visible, setVisible] = useState(shouldShowIntro);
  const [opening, setOpening] = useState(false);
  const [exiting, setExiting] = useState(false);
  const skipButtonRef = useRef(null);
  const enterButtonRef = useRef(null);
  const exitTimerRef = useRef(null);
  const exitingRef = useRef(false);

  useEffect(() => {
    if (!visible) return undefined;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'seen');
    } catch {
      setVisible(false);
      return undefined;
    }

    const openingTimer = window.setTimeout(() => setOpening(true), 80);
    skipButtonRef.current?.focus();

    return () => {
      window.clearTimeout(openingTimer);
      window.clearTimeout(exitTimerRef.current);
    };
  }, [visible]);

  const dismissIntro = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => setVisible(false), 420);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dismissIntro();
    } else if (event.key === 'Tab') {
      const first = skipButtonRef.current;
      const last = enterButtonRef.current;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  if (!visible) return null;

  return (
    <section
      className={`intro-experience${opening ? ' is-opening' : ''}${exiting ? ' is-exiting' : ''}`}
      aria-label="ASR FinGame Simulator opening"
      aria-modal="true"
      onKeyDown={handleKeyDown}
      role="dialog"
    >
      <div className="intro-scenery" aria-hidden="true">
        <img className="intro-learning-art" src={learningIllustration} alt="" />
        <div className="intro-sunrise" />
        <div className="intro-mist intro-mist-back" />
        <div className="intro-hills intro-hills-far" />
        <div className="intro-hills intro-hills-near" />
        <div className="intro-foreground" />
        <div className="intro-water-splash" />
        <div className="intro-edge-light intro-edge-light-left" />
        <div className="intro-edge-light intro-edge-light-right" />
        <div className="intro-goals" aria-hidden="true">
          <span className="intro-goal intro-goal-astronaut"><Rocket size={18} /> Astronaut</span>
          <span className="intro-goal intro-goal-ias"><Landmark size={18} /> IAS officer</span>
          <span className="intro-goal intro-goal-doctor"><Stethoscope size={18} /> Doctor</span>
          <span className="intro-goal intro-goal-coffee"><Coffee size={18} /> Coffee entrepreneur</span>
        </div>
      </div>

      <div className="intro-tricolour" aria-label="Indian tricolour-inspired ribbon" role="img">
        <span />
        <span />
        <span />
        <i aria-hidden="true" />
      </div>

      <button
        ref={skipButtonRef}
        className="intro-skip"
        onClick={dismissIntro}
        type="button"
      >
        Skip intro
      </button>

      <div className="intro-content">
        <p className="intro-eyebrow">A learning adventure from the Eastern Ghats</p>
        <div className="intro-flags" aria-label="A selection of national flags">
          {internationalFlags.map(({ country, flag }) => (
            <span key={country} role="img" aria-label={`Flag of ${country}`}>
              {flag}
            </span>
          ))}
        </div>
        <h1 className="intro-title">ASR FinGame Simulator</h1>
        <p className="intro-credits">Created by Sahadev, Jagadeesh &amp; Tejesh</p>
        <button ref={enterButtonRef} className="intro-enter" onClick={dismissIntro} type="button">
          Enter the Financial Adventure
        </button>
      </div>

      <div className="intro-curtain intro-curtain-left" aria-hidden="true" />
      <div className="intro-curtain intro-curtain-right" aria-hidden="true" />
    </section>
  );
};
