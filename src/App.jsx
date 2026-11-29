import { useState, useEffect, useRef } from 'react';
import SnowCanvas from './components/SnowCanvas';
import Gatekeeper from './components/Gatekeeper';
import Header from './components/Header';
import AdventDoor from './components/AdventDoor';
import LetterModal from './components/LetterModal';
import CheatModal from './components/CheatModal';
import DevToolbar from './components/DevToolbar';
import calendarData from './data/calendar.json';
import { soundManager } from './utils/audio';
import {
  isDayLocked,
  getTodayAdventDay,
  getNextSurpriseCountdown,
} from './utils/date';
import bgImage from './assets/images/christmas_bg.webp';
import './App.css';

const VALID_DAYS = new Set(calendarData.map((item) => item.day));

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('biquette_auth') === 'true';
    } catch {
      return false;
    }
  });

  const [openedDays, setOpenedDays] = useState(() => {
    // Reset any previously discovered cards
    try {
      localStorage.removeItem('biquette_opened_days');
      const saved = localStorage.getItem('biquette_opened_days_v2');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return [...new Set(parsed.filter((d) => Number.isInteger(d) && VALID_DAYS.has(d)))];
    } catch {
      return [];
    }
  });

  const [activeDayData, setActiveDayData] = useState(null);
  const [cheatDay, setCheatDay] = useState(null);
  const [isSexyMode, setIsSexyMode] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [lockedNotice, setLockedNotice] = useState(null);
  const [devUnlockAll, setDevUnlockAll] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const lockedNoticeTimerRef = useRef(null);
  const hasInteractedRef = useRef(false);
  const audioStateRef = useRef({ soundMuted, isSexyMode });

  useEffect(() => {
    audioStateRef.current = { soundMuted, isSexyMode };
  }, [soundMuted, isSexyMode]);

  // Refresh Paris time every 30s so countdown and midnight unlocks stay live
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const todayAdventDay = getTodayAdventDay(now);
  const countdown = getNextSurpriseCountdown(now);
  const isDoorLocked = (dayNumber) =>
    import.meta.env.DEV && devUnlockAll ? false : isDayLocked(dayNumber, now);

  useEffect(() => {
    return () => {
      if (lockedNoticeTimerRef.current) {
        clearTimeout(lockedNoticeTimerRef.current);
      }
    };
  }, []);

  // Prevent background page scrolling while a modal is open
  const isModalOpen = Boolean(activeDayData) || cheatDay !== null;
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isModalOpen]);

  const handleUnlock = () => {
    setIsAuthenticated(true);
    try {
      localStorage.setItem('biquette_auth', 'true');
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  };

  const handleLock = () => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('biquette_auth');
    } catch {
      // Ignore storage restrictions
    }
    setActiveDayData(null);
  };

  // Start ambient music loop once on first user interaction (browser autoplay policy compliant)
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (hasInteractedRef.current) return;
      hasInteractedRef.current = true;
      const { soundMuted: muted, isSexyMode: sexy } = audioStateRef.current;
      if (!muted) {
        soundManager.init();
        soundManager.startAmbiance(sexy ? 'sexy' : 'classic');
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    soundManager.setMuted(nextMuted);
    if (!nextMuted) {
      soundManager.init();
      soundManager.startAmbiance(isSexyMode ? 'sexy' : 'classic');
    }
  };

  const handleToggleSexyMode = () => {
    const next = !isSexyMode;
    setIsSexyMode(next);
    soundManager.switchAmbiance(next ? 'sexy' : 'classic');
  };

  const handleDoorClick = (dayItem) => {
    if (isDoorLocked(dayItem.day)) {
      const dayLabel = dayItem.day === 1 ? '1er' : dayItem.day;
      setLockedNotice(
        isSexyMode
          ? `Patience Biquette ! Le Père Noël peaufine encore ses biceps pour le ${dayLabel} décembre 💪🔥`
          : `Patience Biquette ! Le Père Noël prépare encore cette surprise pour le ${dayLabel} décembre 🎅🎁`
      );
      soundManager.playBell(300);
      if (lockedNoticeTimerRef.current) {
        clearTimeout(lockedNoticeTimerRef.current);
      }
      lockedNoticeTimerRef.current = setTimeout(() => {
        setLockedNotice(null);
        lockedNoticeTimerRef.current = null;
      }, 3500);
      return;
    }

    // Mark as opened
    if (!openedDays.includes(dayItem.day)) {
      const nextOpened = [...openedDays, dayItem.day];
      setOpenedDays(nextOpened);
      try {
        localStorage.setItem('biquette_opened_days_v2', JSON.stringify(nextOpened));
      } catch {
        // Ignore storage restrictions
      }
    }

    setActiveDayData(dayItem);
  };

  const handleSelectDay = (dayNumber) => {
    const targetItem = calendarData.find((item) => item.day === dayNumber);
    if (targetItem) {
      handleDoorClick(targetItem);
    }
  };

  const handleScrollToToday = () => {
    if (!todayAdventDay) return;
    const doorEl = document.getElementById(`advent-door-${todayAdventDay}`);
    if (!doorEl) return;
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    doorEl.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
    const focusTarget = doorEl.querySelector('.door-inner');
    if (focusTarget) {
      focusTarget.focus({ preventScroll: true });
    }
  };

  return (
    <div className={`app-container ${isSexyMode ? 'sexy-mode-active' : ''}`}>
      {/* Dynamic Falling Snowflakes */}
      <SnowCanvas />

      {/* Background Ambience Layer */}
      <div
        className="christmas-bg-layer"
        style={{ backgroundImage: `url(${bgImage})` }}
        aria-hidden="true"
      ></div>
      <div className="christmas-vignette" aria-hidden="true"></div>

      {/* Floating Locked Notice Toast */}
      {lockedNotice && (
        <div className="locked-toast" role="alert">
          <span className="toast-icon">{isSexyMode ? '🔥' : '⏳'}</span>
          <span className="toast-text">{lockedNotice}</span>
        </div>
      )}

      {!isAuthenticated ? (
        <Gatekeeper
          onUnlock={handleUnlock}
          soundMuted={soundMuted}
          onToggleSound={handleToggleSound}
        />
      ) : (
        <div className="calendar-main-view">
          <Header
            openedCount={openedDays.length}
            totalDays={calendarData.length}
            soundMuted={soundMuted}
            onToggleSound={handleToggleSound}
            isSexyMode={isSexyMode}
            onToggleSexyMode={handleToggleSexyMode}
            onLock={handleLock}
          />

          <main className="calendar-content">
            <div className={`calendar-intro-banner ${isSexyMode ? 'banner-sexy' : ''}`}>
              <div className="banner-icon">{isSexyMode ? '🔞' : '🎄'}</div>
              <div className="banner-text">
                <h3>
                  {isSexyMode
                    ? "Attention les yeux : Le Père Noël est en mode Caliente ! 💪🩲"
                    : "Chaque case renferme une lettre venue tout droit du Pôle Nord"}
                </h3>
                <p>
                  {isSexyMode
                    ? "Toutes les lettres et apparitions du Père Noël sont passées en version bodybuildée ultra musclée. Tu as chaud ? C'est normal !"
                    : "Clique sur une case pour briser le cachet de cire et déplier la lettre secrète que le Père Noël a rédigée pour toi."}
                </p>
                <div className="banner-meta-row">
                  <span
                    className={`countdown-pill ${isSexyMode ? 'countdown-sexy' : ''}`}
                    aria-live="polite"
                  >
                    <span className="countdown-icon" aria-hidden="true">⏳</span>
                    <span>{countdown.label}</span>
                  </span>
                  {todayAdventDay !== null && (
                    <button
                      type="button"
                      className={`today-jump-btn ${isSexyMode ? 'today-jump-sexy' : ''}`}
                      onClick={handleScrollToToday}
                    >
                      <span>{isSexyMode ? '🔥' : '✨'}</span>
                      <span>Aller au jour {todayAdventDay}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="calendar-grid">
              {calendarData.map((item) => (
                 <AdventDoor
                   key={item.day}
                   dayData={item}
                   isOpened={openedDays.includes(item.day)}
                   isLocked={isDoorLocked(item.day)}
                   isToday={todayAdventDay === item.day}
                   isSexyMode={isSexyMode}
                   onClick={handleDoorClick}
                   onCheat={(target) => setCheatDay(target.day)}
                 />
              ))}
            </div>
          </main>

          <footer className="calendar-footer">
            <p>
              {isSexyMode
                ? "Fait avec passion et beaucoup de muscles pour Biquette • Édition Caliente 🔞🔥"
                : "Fait avec tout l'amour de Noël pour Biquette • Décembre 2026 ❄️"}
            </p>
          </footer>
        </div>
      )}

      {/* 3D Envelope & Letter Modal */}
      {activeDayData && (
        <LetterModal
          dayData={activeDayData}
          isSexyMode={isSexyMode}
          onClose={() => setActiveDayData(null)}
          onSelectDay={handleSelectDay}
          totalDays={calendarData.length}
          canGoNext={
            activeDayData.day < calendarData.length &&
            !isDoorLocked(activeDayData.day + 1)
          }
        />
      )}

      {/* Humorous Anti-Cheat Santa Modal */}
      {cheatDay !== null && (
        <CheatModal
          day={cheatDay}
          isSexyMode={isSexyMode}
          onClose={() => setCheatDay(null)}
        />
      )}

      {/* Dev-only toolbar: statically stripped from production builds */}
      {import.meta.env.DEV && (
        <DevToolbar
          unlockAll={devUnlockAll}
          onToggleUnlockAll={() => setDevUnlockAll((prev) => !prev)}
          onResetOpened={() => {
            setOpenedDays([]);
            setActiveDayData(null);
            try {
              localStorage.removeItem('biquette_opened_days_v2');
            } catch {
              // Ignore storage restrictions
            }
          }}
          isAuthenticated={isAuthenticated}
          onToggleAuth={() => (isAuthenticated ? handleLock() : handleUnlock())}
        />
      )}
    </div>
  );
}
