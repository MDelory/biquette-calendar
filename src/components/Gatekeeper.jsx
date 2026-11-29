import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/audio';
import {
  hashEmail,
  constantTimeEqual,
  AUTHORIZED_EMAIL_HASH,
} from '../utils/crypto';

const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 10;

export default function Gatekeeper({ onUnlock, soundMuted, onToggleSound }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const unlockTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = setTimeout(() => {
      setCooldownLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldownLeft]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSuccess || cooldownLeft > 0) return;
    setError('');

    const cleanInput = email.trim().toLowerCase();

    if (!cleanInput) {
      setError('Entre ton adresse email magique !');
      triggerShake();
      return;
    }

    try {
      const computedHash = await hashEmail(cleanInput);

      if (constantTimeEqual(computedHash, AUTHORIZED_EMAIL_HASH)) {
        setFailedAttempts(0);
        setIsSuccess(true);
        soundManager.playMagicFanfare();

        // Golden and red Christmas confetti
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#d4af37', '#e63946', '#ffffff', '#2a9d8f', '#f4a261'],
        });

        unlockTimerRef.current = setTimeout(() => {
          onUnlock();
        }, 1400);
      } else {
        triggerShake();
        soundManager.playBell(300);
        const nextAttempts = failedAttempts + 1;
        if (nextAttempts >= MAX_ATTEMPTS) {
          setFailedAttempts(0);
          setCooldownLeft(COOLDOWN_SECONDS);
          setError(
            `Trop de tentatives ! Les lutins te demandent de patienter ${COOLDOWN_SECONDS} secondes avant de réessayer. 🎄`
          );
        } else {
          setFailedAttempts(nextAttempts);
          setError("Oh oh oh ! Cette adresse n'est pas reconnue par les lutins du Père Noël. Vérifie bien ton email, Biquette ! 🎄");
        }
      }
    } catch {
      triggerShake();
      setError("Une erreur est survenue lors de la vérification enchantée. Réessaie !");
    }
  };

  const triggerShake = () => {
    setIsShaking(true);
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setIsShaking(false), 600);
  };

  return (
    <section className="gatekeeper-section">
      {/* Floating Speaker Control on Gatekeeper */}
      <button
        type="button"
        className={`gatekeeper-sound-btn ${soundMuted ? 'muted' : 'active'}`}
        onClick={onToggleSound}
        title={soundMuted ? "Activer la musique de Noël" : "Couper la musique de Noël"}
        aria-label={soundMuted ? "Activer la musique" : "Couper la musique"}
      >
        <span>{soundMuted ? '🔇' : '🔊'}</span>
      </button>

      <div className={`gatekeeper-card-wrapper ${isShaking ? 'shake-anim' : ''} ${isSuccess ? 'unlocked-anim' : ''}`}>
        <div className="gatekeeper-card">
          <div className="card-glow"></div>
          <div className="card-border-garland"></div>

          {/* Luxury Wax Seal */}
          <div className="wax-seal-badge">
            <svg viewBox="0 0 100 100" className="seal-svg" aria-hidden="true">
              <defs>
                <radialGradient id="sealGrad" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#e63946" />
                  <stop offset="40%" stopColor="#b7094c" />
                  <stop offset="85%" stopColor="#720026" />
                  <stop offset="100%" stopColor="#4f0019" />
                </radialGradient>
                <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff3b0" />
                  <stop offset="50%" stopColor="#e09f3e" />
                  <stop offset="100%" stopColor="#9e6616" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="46" fill="url(#sealGrad)" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.6))" />
              <circle cx="50" cy="50" r="41" fill="none" stroke="url(#goldGrad)" strokeWidth="2" strokeDasharray="3,3" />
              <path
                d="M50 16 L53 38 L68 23 L59 42 L80 38 L63 50 L80 62 L59 58 L68 77 L53 62 L50 84 L47 62 L32 77 L41 58 L20 62 L37 50 L20 38 L41 42 L32 23 L47 38 Z"
                fill="url(#goldGrad)"
                opacity="0.9"
              />
              <text x="50" y="56" textAnchor="middle" fill="#ffffff" fontFamily="'Cinzel Decorative', serif" fontSize="20" fontWeight="900">
                B
              </text>
            </svg>
          </div>

          <div className="gatekeeper-header">
            <div className="festive-pill">✨ Pôle Nord - Accès Privilège ✨</div>
            <h1 className="gatekeeper-title">Le Calendrier de l'Avent</h1>
            <p className="gatekeeper-subtitle">
              Spécialement préparé avec tendresse pour <strong>Biquette</strong>
            </p>
          </div>

          <div className="gatekeeper-body">
            <p className="gatekeeper-instructions">
              Les lutins ont scellé ce calendrier avec un enchantement secret. Entre ton adresse email pour briser le sceau et découvrir chaque jour une lettre du Père Noël.
            </p>

            <form onSubmit={handleSubmit} className="gatekeeper-form" noValidate>
              <div className="input-group">
                <span className="input-icon">✉️</span>
                <input
                  type="email"
                  id="gatekeeper-email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Entre ton adresse email..."
                  aria-label="Adresse email secrète"
                  autoComplete="email"
                  required
                  spellCheck="false"
                  disabled={isSuccess || cooldownLeft > 0}
                />
              </div>

              {error && (
                <div className="feedback-message error-message" role="alert">
                  <span className="feedback-icon">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {isSuccess && (
                <div className="feedback-message success-message">
                  <span className="feedback-icon">🎉</span>
                  <span>Sceau magique brisé ! Bienvenue Biquette...</span>
                </div>
              )}

              <button type="submit" className="btn-festive" disabled={isSuccess || cooldownLeft > 0}>
                <span className="btn-text">
                  {isSuccess
                    ? 'Ouverture magique...'
                    : cooldownLeft > 0
                    ? `Patiente ${cooldownLeft}s...`
                    : 'Ouvrir les Portes'}
                </span>
                <span className="btn-sparkle">✨</span>
              </button>
            </form>

            <div className="gatekeeper-hint">
              <span className="hint-icon">🎅</span>
              <span>Conseil du Père Noël : Seule l'adresse magique de Biquette possède la clé d'or !</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
