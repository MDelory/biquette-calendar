export default function Header({
  openedCount,
  totalDays,
  soundMuted,
  onToggleSound,
  isSexyMode,
  onToggleSexyMode,
  onLock,
}) {
  const progressPercent = Math.round((openedCount / totalDays) * 100);

  return (
    <div className="sticky-header-container">
      <header className={`calendar-header ${isSexyMode ? 'header-sexy' : ''}`}>
        <div className="header-content">
          <div className="header-left">
            <div className={`holiday-badge ${isSexyMode ? 'badge-sexy' : ''}`}>
              {isSexyMode ? '🔥 Édition Caliente -18' : '🎅 Décembre 2026'}
            </div>
            <h1 className="main-title">
              {isSexyMode
                ? "Calendrier de l'Avent Caliente de Biquette 🔥"
                : "Calendrier de l'Avent de Biquette"}
            </h1>
            <p className="main-subtitle">
              {isSexyMode
                ? '24 jours très très chauds avec le Père Noël le plus musclé du Pôle Nord 💪🩲'
                : '24 jours de féerie, de douces pensées et de lettres du Père Noël'}
            </p>
          </div>

          <div className="header-right">
            {/* Progress Tracker */}
            <div className="progress-box">
              <div className="progress-labels">
                <span>Lettres découvertes :</span>
                <strong>
                  {openedCount} / {totalDays}
                </strong>
              </div>
              <div
                className="progress-bar-bg"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  className={`progress-bar-fill ${isSexyMode ? 'progress-sexy' : ''}`}
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Controls */}
            <div className="header-actions">
              <button
                type="button"
                className={`action-pill-btn sound-pill ${soundMuted ? 'muted' : 'active'}`}
                onClick={onToggleSound}
                title={soundMuted ? "Activer la musique d'ambiance de Noël" : "Couper la musique d'ambiance"}
                aria-label={soundMuted ? "Activer la musique" : "Couper la musique"}
              >
                <span className="sound-pill-icon">{soundMuted ? '🔇' : '🔊'}</span>
                <span className="sound-pill-text">
                  <span className="sound-pill-prefix">Musique : </span>
                  {soundMuted ? 'OFF' : 'ON'}
                </span>
              </button>

              {/* Interdit -18 ans / Sexy Mode Toggle Button (Icon only for discretion) */}
              <button
                type="button"
                className={`action-pill-btn sexy-pill sexy-icon-only ${isSexyMode ? 'sexy-active' : ''}`}
                onClick={onToggleSexyMode}
                title={
                  isSexyMode
                    ? 'Désactiver le Sexy Mod (Retour au Père Noël classique)'
                    : 'Activer le Sexy Mod (-18 ans)'
                }
                aria-label="Basculer le mode -18 ans"
                aria-pressed={isSexyMode}
              >
                <span className="sexy-icon">🔞</span>
              </button>

              <button
                type="button"
                className="btn-secondary lock-btn"
                onClick={onLock}
                title="Verrouiller à nouveau avec le gardien email"
              >
                <span>🔒</span>
                <span className="lock-btn-text">Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Decorative garland hanging underneath */}
      <div className={`garland-strip ${isSexyMode ? 'garland-sexy' : ''}`} aria-hidden="true">
        <span className="ornament bulb-red"></span>
        <span className="ornament bulb-gold"></span>
        <span className="ornament bulb-green"></span>
        <span className="ornament bulb-gold"></span>
        <span className="ornament bulb-blue"></span>
        <span className="ornament bulb-red"></span>
        <span className="ornament bulb-gold"></span>
        <span className="ornament bulb-green"></span>
        <span className="ornament bulb-red"></span>
        <span className="ornament bulb-gold"></span>
      </div>
    </div>
  );
}
