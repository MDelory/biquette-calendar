// Development-only floating toolbar (completely tree-shaken out of production builds)
export default function DevToolbar({
  unlockAll,
  onToggleUnlockAll,
  onResetOpened,
  isAuthenticated,
  onToggleAuth,
}) {
  return (
    <aside
      aria-label="Outils de développement"
      style={{
        position: 'fixed',
        bottom: '12px',
        left: '12px',
        zIndex: 90,
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '6px',
        padding: '6px 10px',
        borderRadius: '12px',
        background: 'rgba(15, 23, 42, 0.92)',
        border: '1px solid rgba(250, 204, 21, 0.55)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        fontSize: '12px',
        color: '#f8fafc',
        maxWidth: 'calc(100vw - 24px)',
      }}
    >
      <span
        style={{
          fontWeight: 800,
          fontSize: '10px',
          letterSpacing: '0.08em',
          color: '#0f172a',
          background: '#facc15',
          padding: '2px 6px',
          borderRadius: '6px',
        }}
      >
        DEV
      </span>

      <button
        type="button"
        onClick={onToggleUnlockAll}
        style={{
          padding: '4px 9px',
          borderRadius: '8px',
          fontSize: '12px',
          fontWeight: 600,
          color: unlockAll ? '#0f172a' : '#f8fafc',
          background: unlockAll ? '#4ade80' : 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {unlockAll ? '🔒 Dates réelles' : '🔓 Tout déverrouiller'}
      </button>

      <button
        type="button"
        onClick={onResetOpened}
        style={{
          padding: '4px 9px',
          borderRadius: '8px',
          fontSize: '12px',
          fontWeight: 600,
          color: '#f8fafc',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        🔄 Reset cases
      </button>

      <button
        type="button"
        onClick={onToggleAuth}
        style={{
          padding: '4px 9px',
          borderRadius: '8px',
          fontSize: '12px',
          fontWeight: 600,
          color: '#f8fafc',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {isAuthenticated ? '🚪 Gatekeeper' : '🎄 Calendrier'}
      </button>
    </aside>
  );
}
