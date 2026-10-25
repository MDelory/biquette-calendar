export default function AdventDoor({
  dayData,
  isOpened,
  isLocked,
  isSexyMode,
  onClick,
  onCheat,
}) {
  const { day, title, icon } = dayData;

  const handleMainClick = () => {
    onClick(dayData);
  };

  const handleCheatClick = (e) => {
    e.stopPropagation();
    onCheat(dayData);
  };

  // Replace Santa emoji with buff/spicy icons in Sexy Mode
  const displayIcon = isSexyMode
    ? icon === '🎅'
      ? '💪'
      : day === 24
      ? '🩲'
      : icon
    : icon || '🎁';

  return (
    <div
      className={`advent-door-item ${isOpened ? 'door-opened' : ''} ${
        isLocked ? 'door-locked' : 'door-available'
      } ${isSexyMode ? 'door-sexy-theme' : ''}`}
    >
      <div
        className="door-inner"
        onClick={handleMainClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleMainClick();
          }
        }}
        aria-label={`Jour ${day}: ${title}. ${
          isOpened
            ? 'Déjà ouvert'
            : isLocked
            ? 'Verrouillé jusqu’au ' + day + ' décembre'
            : 'Prêt à ouvrir'
        }`}
      >
        {/* Snow topping on the card */}
        <div className="door-snow-cap" aria-hidden="true"></div>

        {/* Top Header with Ribbon & Cheat Button */}
        <div className="door-top-bar">
          <div className="door-number-box">
            <span className="door-day-label">{isSexyMode ? 'HOT' : 'JOUR'}</span>
            <span className="door-number">{day}</span>
          </div>

          <div className="door-top-actions">
            <button
              type="button"
              className={`door-cheat-btn ${isSexyMode ? 'cheat-btn-sexy' : ''}`}
              onClick={handleCheatClick}
              title={
                isSexyMode
                  ? 'Tenter de tricher pour mater les tablettes en avance...'
                  : 'Tenter de tricher pour ouvrir cette case en avance...'
              }
              aria-label={`Tenter de tricher sur le jour ${day}`}
            >
              <span>{isSexyMode ? '🔞' : '🤫'}</span>
              <span>Tricher</span>
              {isSexyMode && <span className="cheat-fire-emoji">🔥</span>}
            </button>
            <span className="ribbon-knot" aria-hidden="true">
              {isSexyMode ? '🔥' : '🎀'}
            </span>
          </div>
        </div>

        {/* Central Motif / Icon */}
        <div className="door-icon-circle" aria-hidden="true">
          <span className="door-emoji">{displayIcon}</span>
        </div>

        {/* Card Title Snippet */}
        <div className="door-title-box">
          <span className="door-title-text">{title}</span>
        </div>

        {/* Status Badge */}
        <div className="door-status-pill">
          {isOpened ? (
            <span className="status-opened">✨ Découvert</span>
          ) : isLocked ? (
            <span className="status-locked">🔒 {day} Décembre</span>
          ) : (
            <span className="status-open-prompt">
              {isSexyMode ? 'Ouvrir la lettre 🔥' : 'Ouvrir la lettre ✉️'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
