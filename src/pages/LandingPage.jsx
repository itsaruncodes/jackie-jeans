import React from 'react';

export default function LandingPage({ onManual, onVoice }) {
  return (
    <div style={styles.page}>
      <div style={styles.container} className="animate-fadeUp">
        {/* Logo / Brand */}
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>✦</div>
          <h1 style={styles.brand}>Jackie Jeans</h1>
          <p style={styles.tagline}>Find jeans that actually fit.</p>
        </div>

        {/* Hero text */}
        <div style={styles.heroText}>
          <p style={styles.body}>
            No more guessing your size, no more returns. Answer a few questions and we'll tell you exactly which fit is yours.
          </p>
        </div>

        {/* Mode selection */}
        <div style={styles.modes}>
          <p style={styles.modeLabel}>How would you like to take the quiz?</p>

          <button style={styles.cardBtn} onClick={onVoice} className="voice-card">
            <span style={styles.cardIcon}>🎙️</span>
            <div>
              <div style={styles.cardTitle}>AI Voice Quiz</div>
              <div style={styles.cardDesc}>Speak your answers — our AI stylist guides you</div>
            </div>
            <span style={styles.cardArrow}>→</span>
          </button>

          <button style={{ ...styles.cardBtn, ...styles.cardBtnSecondary }} onClick={onManual}>
            <span style={styles.cardIcon}>✏️</span>
            <div>
              <div style={styles.cardTitle}>Fill it in yourself</div>
              <div style={styles.cardDesc}>A clean, quick form — takes about 2 minutes</div>
            </div>
            <span style={styles.cardArrow}>→</span>
          </button>
        </div>

        <p style={styles.footer}>Your data is used only to recommend your fit. Never shared or sold.</p>
      </div>

      <style>{`
        .voice-card { background: var(--denim) !important; color: #fff !important; }
        .voice-card .card-title, .voice-card .card-desc { color: rgba(255,255,255,0.85) !important; }
        .voice-card:hover { background: #213E6B !important; transform: translateY(-2px); box-shadow: 0 12px 40px rgba(43,76,126,0.35) !important; }
        button:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(26,22,20,0.12) !important; }
        button { transition: all 0.2s cubic-bezier(0.4,0,0.2,1) !important; }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100dvh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 20px',
    background: 'var(--cream)',
  },
  container: {
    width: '100%',
    maxWidth: 420,
    display: 'flex',
    flexDirection: 'column',
    gap: 28,
  },
  logoArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
  },
  logoIcon: {
    fontSize: 20,
    color: 'var(--gold)',
    lineHeight: 1,
  },
  brand: {
    fontFamily: 'var(--font-display)',
    fontSize: 36,
    fontWeight: 700,
    color: 'var(--ink)',
    letterSpacing: '-0.5px',
  },
  tagline: {
    fontFamily: 'var(--font-display)',
    fontStyle: 'italic',
    fontSize: 16,
    color: 'var(--stone)',
    letterSpacing: '0.2px',
  },
  heroText: {
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    color: 'var(--stone)',
    lineHeight: 1.65,
    fontWeight: 400,
  },
  modes: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  modeLabel: {
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: 'var(--stone)',
    textAlign: 'center',
    marginBottom: 4,
  },
  cardBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '18px 20px',
    background: 'var(--warm-white)',
    border: '1.5px solid rgba(26,22,20,0.1)',
    borderRadius: 'var(--radius)',
    cursor: 'pointer',
    textAlign: 'left',
    boxShadow: 'var(--shadow)',
    width: '100%',
  },
  cardBtnSecondary: {
    background: 'var(--warm-white)',
  },
  cardIcon: {
    fontSize: 22,
    flexShrink: 0,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--ink)',
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: 13,
    color: 'var(--stone)',
    lineHeight: 1.4,
  },
  cardArrow: {
    marginLeft: 'auto',
    flexShrink: 0,
    fontSize: 18,
    color: 'var(--stone)',
    opacity: 0.6,
  },
  footer: {
    fontSize: 11,
    color: 'var(--stone)',
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 1.5,
  },
};
