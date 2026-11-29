import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import sexySantaImg from '../assets/images/cheat_sexy_1.webp';
import { soundManager } from '../utils/audio';
import { useModalFocus } from '../utils/useModalFocus';

export default function LetterModal({
  dayData,
  isSexyMode,
  onClose,
  onSelectDay,
  totalDays = 24,
  canGoNext,
}) {
  const [prevDay, setPrevDay] = useState(dayData?.day);
  const [stage, setStage] = useState('sealed'); // 'sealed' -> 'unsealing' -> 'opened'
  const modalContentRef = useRef(null);

  useModalFocus(modalContentRef);

  // Reset stage during render when dayData changes without cascading effects
  if (dayData && dayData.day !== prevDay) {
    setPrevDay(dayData.day);
    setStage('sealed');
  }

  useEffect(() => {
    if (!dayData) return;

    const timer1 = setTimeout(() => {
      setStage('unsealing');
      if (isSexyMode) {
        soundManager.playSexySlide();
      } else {
        soundManager.playPaperUnfold();
      }
    }, 200);

    const timer2 = setTimeout(() => {
      setStage('opened');
      soundManager.playChime();

      // Confetti sparkles (spicier colors in sexy mode)
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.5 },
        colors: isSexyMode
          ? ['#ff0055', '#ff5400', '#ffd166', '#ffffff']
          : ['#e6c875', '#d4af37', '#ffffff', '#c92a2a'],
        gravity: 0.8,
      });
    }, 900);

    const hasNextAvailable =
      typeof canGoNext === 'boolean' ? canGoNext : dayData.day < totalDays;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && dayData.day > 1) onSelectDay(dayData.day - 1);
      if (e.key === 'ArrowRight' && hasNextAvailable) onSelectDay(dayData.day + 1);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dayData, isSexyMode, onClose, onSelectDay, totalDays, canGoNext]);

  if (!dayData) return null;

  const hasPrev = dayData.day > 1;
  const hasNext =
    typeof canGoNext === 'boolean' ? canGoNext : dayData.day < totalDays;

  return (
    <div className={`letter-modal-overlay ${isSexyMode ? 'modal-sexy-glow' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-day-title">
      <div className="modal-backdrop" onClick={onClose} />

      <div
        ref={modalContentRef}
        className="letter-modal-content"
        tabIndex={-1}
      >
        <button
          className="modal-close-btn"
          onClick={onClose}
          title="Fermer la lettre (Échap)"
          aria-label="Fermer la lettre"
        >
          ✕
        </button>

        {/* 3D Envelope & Unfolding Letter Container */}
        <div className={`envelope-container stage-${stage} ${isSexyMode ? 'envelope-sexy' : ''}`}>
          
          {/* Envelope Pocket Base */}
          <div className="envelope-base">
            <div className="envelope-interior-pattern"></div>
          </div>

          {/* Unfolding Parchment Letter */}
          <article className="parchment-letter">
            <div className="parchment-texture"></div>

            <div className="letter-inner">
              {/* Postal Header */}
              <header className="letter-header">
                <div className="postal-mark">
                  <div className="postal-circle">
                    <span>{isSexyMode ? 'PÔLE NORD CALIENTE' : 'POSTE DU PÔLE NORD'}</span>
                    <strong>{dayData.day === 1 ? '1er DÉC' : `${dayData.day} DÉC`}</strong>
                    <span>{isSexyMode ? 'LIVRAISON HOT' : 'LIVRAISON SPÉCIALE'}</span>
                  </div>
                </div>

                <div className="letter-badge-wrapper">
                  <span className="letter-day-badge">
                    {isSexyMode ? `🔥 JOUR ${dayData.day}` : `JOUR ${dayData.day}`}
                  </span>
                </div>

                <div className={`christmas-stamp ${isSexyMode ? 'stamp-sexy' : ''}`}>
                  <div className="stamp-border">
                    {isSexyMode ? (
                      <img
                        src={sexySantaImg}
                        alt="Timbre Sexy Santa"
                        className="stamp-sexy-thumb"
                        decoding="async"
                      />
                    ) : (
                      <span className="stamp-emoji">{dayData.icon || '🎅'}</span>
                    )}
                    <span className="stamp-value">{isSexyMode ? 'HOT 2026' : '2026'}</span>
                  </div>
                </div>
              </header>

              {/* Letter Core Body */}
              <div className="letter-body">
                <p className="letter-greeting">
                  {isSexyMode
                    ? "Très chère Biquette (prépare l'éventail 🥵),"
                    : "Très chère Biquette,"}
                </p>

                <h2 id="modal-day-title" className="letter-title">
                  {dayData.title}
                </h2>

                <div className="letter-text">
                  <p>{dayData.description}</p>
                </div>

                {dayData.quote && (
                  <blockquote className="letter-quote-box">
                    <span className="quote-mark">“</span>
                    <p className="letter-quote">{dayData.quote}</p>
                  </blockquote>
                )}

                <footer className="letter-signature">
                  <div className="signature-line">
                    <span>
                      {isSexyMode
                        ? 'Avec toute ma chaleur et mes biscotos sculptés,'
                        : 'Avec toute ma tendresse,'}
                    </span>
                    <strong className={`santa-signature ${isSexyMode ? 'signature-sexy' : ''}`}>
                      {isSexyMode
                        ? 'Le Père Noël Caliente 🎅💪 & ses tablettes'
                        : 'Le Père Noël 🎅 & ses lutins'}
                    </strong>
                  </div>
                  <div className="signature-seal-small">
                    <span>{isSexyMode ? 'Sceau Caliente' : 'Sceau Magique'}</span>
                  </div>
                </footer>

                {isSexyMode && (
                  <div className="letter-sexy-ps">
                    <span className="ps-tag">P.S. CHARME DU PÈRE NOËL :</span>
                    <p>
                      « Je viendrai déposer tes surprises à la lueur de ma lanterne... Si le conduit de cheminée est un peu étroit pour mes épaules, prépare-moi simplement une place douillette au coin du feu ! 😉🕯️🔥 »
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Navigation Footer */}
              <nav className="letter-footer-nav" aria-label="Navigation des lettres">
                <button
                  type="button"
                  className="nav-arrow-btn"
                  onClick={() => onSelectDay(dayData.day - 1)}
                  disabled={!hasPrev}
                  title="Jour précédent"
                >
                  <span>←</span> Jour précédent
                </button>

                <button
                  type="button"
                  className="btn-festive btn-small"
                  onClick={onClose}
                >
                  Replier la lettre
                </button>

                <button
                  type="button"
                  className="nav-arrow-btn"
                  onClick={() => onSelectDay(dayData.day + 1)}
                  disabled={!hasNext}
                  title={
                    hasNext
                      ? 'Jour suivant'
                      : dayData.day < totalDays
                      ? 'Jour suivant pas encore déverrouillé'
                      : 'Dernier jour du calendrier'
                  }
                >
                  Jour suivant <span>→</span>
                </button>
              </nav>
            </div>
          </article>

          {/* Envelope Front Layer with Folded Flaps */}
          <div className="envelope-front">
            <div className="envelope-pocket-left"></div>
            <div className="envelope-pocket-right"></div>
            <div className="envelope-pocket-bottom"></div>
          </div>

          {/* Top Envelope Flap with Wax Seal */}
          <div className="envelope-flap-top">
            <div className="flap-wax-seal">
              <div className="wax-circle">
                <span className="seal-icon">{isSexyMode ? '💋' : '❄️'}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
