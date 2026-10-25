import { useState, useEffect } from 'react';
import SnowCanvas from './components/SnowCanvas';
import Gatekeeper from './components/Gatekeeper';
import Header from './components/Header';
import AdventDoor from './components/AdventDoor';
import LetterModal from './components/LetterModal';
import CheatModal from './components/CheatModal';
import defaultCalendarData from './data/calendar.json';
import { soundManager } from './utils/audio';
import { isDayLocked } from './utils/date';
import bgImage from './assets/images/christmas_bg.jpg';
import './App.css';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('biquette_auth') === 'true';
  });

  const [calendarData, setCalendarData] = useState(defaultCalendarData);
  const [openedDays, setOpenedDays] = useState(() => {
    // Reset any previously discovered cards
    try {
      localStorage.removeItem('biquette_opened_days');
      const saved = localStorage.getItem('biquette_opened_days_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeDayData, setActiveDayData] = useState(null);
  const [cheatDay, setCheatDay] = useState(null);
  const [isSexyMode, setIsSexyMode] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [lockedNotice, setLockedNotice] = useState(null);

  // Attempt dynamic load from public/calendar.json to allow runtime customization
  useEffect(() => {
    fetch('./calendar.json')
      .then((res) => {
        if (!res.ok) throw new Error('Network error');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCalendarData(data);
        }
      })
      .catch(() => {
        // Fallback to imported defaultCalendarData already set
      });
  }, []);

  const handleUnlock = () => {
    setIsAuthenticated(true);
    localStorage.setItem('biquette_auth', 'true');
  };

  const handleLock = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('biquette_auth');
    setActiveDayData(null);
  };

  // Start ambient music loop on first user interaction (browser autoplay policy compliant)
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!soundMuted) {
        soundManager.init();
        soundManager.startAmbiance(isSexyMode ? 'sexy' : 'classic');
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
  }, [soundMuted, isSexyMode]);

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
    if (isDayLocked(dayItem.day)) {
      setLockedNotice(
        isSexyMode
          ? `Patience Biquette ! Le Père Noël peaufine encore ses biceps pour le ${dayItem.day} Décembre 💪🔥`
          : `Patience Biquette ! Le Père Noël prépare encore cette surprise pour le ${dayItem.day} Décembre 🎅🎁`
      );
      soundManager.playBell(300);
      setTimeout(() => setLockedNotice(null), 3500);
      return;
    }

    // Mark as opened
    if (!openedDays.includes(dayItem.day)) {
      const nextOpened = [...openedDays, dayItem.day];
      setOpenedDays(nextOpened);
      localStorage.setItem('biquette_opened_days_v2', JSON.stringify(nextOpened));
    }

    setActiveDayData(dayItem);
  };

  const handleSelectDay = (dayNumber) => {
    const targetItem = calendarData.find((item) => item.day === dayNumber);
    if (targetItem) {
      handleDoorClick(targetItem);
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
              </div>
            </div>

            <div className="calendar-grid">
              {calendarData.map((item) => (
                 <AdventDoor
                   key={item.day}
                   dayData={item}
                   isOpened={openedDays.includes(item.day)}
                   isLocked={isDayLocked(item.day)}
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
    </div>
  );
}
