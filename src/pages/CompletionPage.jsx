import React, { useEffect, useState } from 'react';
import { REDIRECT_URL } from '../utils/quizData.js';

export default function CompletionPage({ answers }) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(t);
          // Carry fit profile to main site via query params
          const params = new URLSearchParams({
            height: answers.height || '',
            waist: answers.waist || '',
            hips: answers.hips || '',
            rise: answers.rise || '',
            thighFit: answers.thighFit || '',
            waistFit: answers.waistFit || '',
            frustration: answers.frustration || '',
            from: 'onboarding',
          });
          window.location.href = `${REDIRECT_URL}?${params.toString()}`;
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [answers]);

  const fitSummary = [
    answers.height && { label: 'Height', value: answers.height },
    answers.waist && { label: 'Waist', value: answers.waist },
    answers.hips && { label: 'Hips', value: answers.hips },
    answers.rise && { label: 'Rise', value: answers.rise },
    answers.waistFit && { label: 'Waist fit', value: answers.waistFit },
    answers.thighFit && { label: 'Thighs', value: answers.thighFit },
    answers.frustration && { label: 'Concern', value: answers.frustration },
  ].filter(Boolean);

  return (
    <div style={sty.page}>
      <div style={sty.container} className="animate-fadeUp">
        {/* Check mark */}
        <div style={sty.checkWrap}>
          <div style={sty.check}>✓</div>
        </div>

        <div style={sty.textBlock}>
          <h1 style={sty.heading}>Your fit profile is ready.</h1>
          <p style={sty.sub}>Here's what we've learned about you:</p>
        </div>

        {/* Summary card */}
        <div style={sty.card}>
          {fitSummary.map(({ label, value }) => (
            <div key={label} style={sty.row}>
              <span style={sty.rowLabel}>{label}</span>
              <span style={sty.rowValue}>{value}</span>
            </div>
          ))}
          {answers.brands?.length > 0 && (
            <div style={sty.row}>
              <span style={sty.rowLabel}>Brands</span>
              <span style={sty.rowValue}>{answers.brands.slice(0, 3).join(', ')}{answers.brands.length > 3 ? ' +more' : ''}</span>
            </div>
          )}
        </div>

        {/* Redirect notice */}
        <div style={sty.redirectBox}>
          <div style={sty.redirectInner}>
            <div style={sty.countdownCircle}>{countdown}</div>
            <div>
              <p style={sty.redirectTitle}>Taking you to your recommendations</p>
              <p style={sty.redirectSub}>Redirecting to Jackie Jeans in {countdown}s...</p>
            </div>
          </div>
          <div style={sty.progressBar}>
            <div style={{ ...sty.progressFill, width: `${((5 - countdown) / 5) * 100}%` }} />
          </div>
        </div>

        <a href={REDIRECT_URL} style={sty.manualLink}>Go now →</a>
      </div>
    </div>
  );
}

const sty = {
  page: { minHeight: '100dvh', background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px' },
  container: { width: '100%', maxWidth: 420, display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' },
  checkWrap: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  check: { width: 72, height: 72, borderRadius: '50%', background: 'var(--denim)', color: '#fff', fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(43,76,126,0.3)' },
  textBlock: { textAlign: 'center' },
  heading: { fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 },
  sub: { fontSize: 14, color: 'var(--stone)' },
  card: { width: '100%', background: 'var(--warm-white)', border: '1.5px solid rgba(26,22,20,0.08)', borderRadius: 'var(--radius)', padding: '4px 0', boxShadow: 'var(--shadow)' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '13px 20px', borderBottom: '1px solid rgba(26,22,20,0.05)' },
  rowLabel: { fontSize: 13, color: 'var(--stone)', fontWeight: 500 },
  rowValue: { fontSize: 14, color: 'var(--ink)', fontWeight: 600 },
  redirectBox: { width: '100%', background: 'var(--warm-white)', border: '1.5px solid rgba(26,22,20,0.08)', borderRadius: 'var(--radius)', padding: '18px 20px 0', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  redirectInner: { display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 },
  countdownCircle: { width: 44, height: 44, borderRadius: '50%', border: '2px solid var(--denim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700, color: 'var(--denim)', flexShrink: 0 },
  redirectTitle: { fontSize: 14, fontWeight: 600, color: 'var(--ink)' },
  redirectSub: { fontSize: 12, color: 'var(--stone)', marginTop: 2 },
  progressBar: { height: 3, background: 'rgba(26,22,20,0.08)', marginLeft: -20, marginRight: -20 },
  progressFill: { height: '100%', background: 'var(--denim)', transition: 'width 1s linear' },
  manualLink: { fontSize: 14, color: 'var(--denim)', fontWeight: 600, textDecoration: 'none', opacity: 0.8 },
};
