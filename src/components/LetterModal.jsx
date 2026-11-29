import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import sexySantaImg from '../assets/images/cheat_sexy_1.webp';
import { soundManager } from '../utils/audio';
import { useModalFocus } from '../utils/useModalFocus';

const SEXY_PS_MESSAGES = [
  '« Je viendrai déposer tes surprises à la lueur de ma lanterne… Si le conduit de cheminée est un peu étroit pour mes épaules, prépare-moi simplement une place douillette au coin du feu ! 😉🕯️🔥 »',
  '« Ne t’inquiète pas si le lait et les biscuits disparaissent vite : il faut bien entretenir mes 6 tablettes de chocolat… et je ne parle pas de celles dans la hotte ! 💪🍫😏 »',
  '« Les rennes râlent déjà parce que je passe plus de temps à huiler mes biceps qu’à lustrer le traîneau… Mais pour toi, Biquette, je veux être au top de ma forme le 24 ! 🦌💪🔥 »',
  '« Petit conseil du Pôle Nord : baisse le chauffage avant d’ouvrir la prochaine lettre. Entre ma veste en velours entrouverte et mon sourire ravageur, la température risque de grimper ! 🌡️😉🔥 »',
  '« J’ai accroché une branche de gui au-dessus de la cheminée… Juste au cas où tu viendrais vérifier si je livre vraiment les cadeaux en slip de bain rouge ! 💋🌿🩲 »',
  '« Officiellement, je viens pour le réveillon. Officieusement, j’ai déjà réservé le jacuzzi fumant dans la neige avec deux coupes de champagne au frais… ♨️🥂😏 »',
  '« Les lutins m’ont interdit de boutonner mon manteau jusqu’au 25 décembre pour « préserver l’esprit chaleureux des fêtes ». Franchement, qui suis-je pour les contredire ? 🎅🔥✨ »',
  '« Si tu entends des bruits sur le toit ce soir, ce n’est pas le vent : c’est juste moi qui fais une série de pompes à une main avant de glisser ta surprise sous le sapin ! 💪🎄😉 »',
  '« On dit souvent que la barbe fait le charme du Père Noël… mais attends de voir ce qui se cache sous mon pull en laine de renne quand je me mets à l’aise près du sapin ! 😏🔥🎁 »',
  '« Oublie le traîneau classique : cette année j’arrive en mode décapotable, lunettes de soleil sur le nez et chocolat chaud bien corsé à la main. Prépare l’éventail, Biquette ! 😎☕🔥 »',
];

let lastSexyPsIdx = -1;

function pickRandomSexyPs() {
  let nextIdx;
  do {
    nextIdx = Math.floor(Math.random() * SEXY_PS_MESSAGES.length);
  } while (nextIdx === lastSexyPsIdx && SEXY_PS_MESSAGES.length > 1);
  lastSexyPsIdx = nextIdx;
  return SEXY_PS_MESSAGES[nextIdx];
}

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
  const [sexyPs, setSexyPs] = useState(() => pickRandomSexyPs());
  const modalContentRef = useRef(null);
  const isSexyModeRef = useRef(isSexyMode);
  const day = dayData?.day ?? null;

  useEffect(() => {
    isSexyModeRef.current = isSexyMode;
  }, [isSexyMode]);

  useModalFocus(modalContentRef);

  // Reset stage and pick a fresh random P.S. when the selected day changes
  if (day !== null && day !== prevDay) {
    setPrevDay(day);
    setStage('sealed');
    setSexyPs(pickRandomSexyPs());
  }

  // Run the 3D envelope unfolding animation strictly once per opened day
  useEffect(() => {
    if (day === null) return;

    const timer1 = setTimeout(() => {
      setStage('unsealing');
      if (isSexyModeRef.current) {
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
        colors: isSexyModeRef.current
          ? ['#ff0055', '#ff5400', '#ffd166', '#ffffff']
          : ['#e6c875', '#d4af37', '#ffffff', '#c92a2a'],
        gravity: 0.8,
      });
    }, 900);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [day]);

  // Separate keyboard listener so parent re-renders never replay the opening animation
  useEffect(() => {
    if (day === null) return;

    const hasNextAvailable =
      typeof canGoNext === 'boolean' ? canGoNext : day < totalDays;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && day > 1) onSelectDay(day - 1);
      if (e.key === 'ArrowRight' && hasNextAvailable) onSelectDay(day + 1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [day, onClose, onSelectDay, totalDays, canGoNext]);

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
                    <p>{sexyPs}</p>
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
