import React, { useState, useRef } from 'react';
import { HEIGHTS, WAISTS, HIPS, WAIST_FIT, RISE, THIGH_FIT, BRANDS, SIZES, FRUSTRATIONS } from '../utils/quizData.js';

const TOTAL_STEPS = 10;

function ProgressBar({ step }) {
  return (
    <div style={pb.bar}>
      <div style={{ ...pb.fill, width: `${(step / TOTAL_STEPS) * 100}%` }} />
    </div>
  );
}
const pb = {
  bar: { height: 3, background: 'rgba(26,22,20,0.1)', borderRadius: 2, overflow: 'hidden', flexShrink: 0 },
  fill: { height: '100%', background: 'var(--denim)', borderRadius: 2, transition: 'width 0.4s ease' },
};

function StepHeader({ step, question }) {
  return (
    <div style={sh.wrap}>
      <span style={sh.num}>{step} of {TOTAL_STEPS}</span>
      <h2 style={sh.q}>{question}</h2>
    </div>
  );
}
const sh = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 10 },
  num: { fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--stone)' },
  q: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.25 },
};

function SelectInput({ options, value, onChange, placeholder }) {
  return (
    <div style={si.wrap}>
      <select style={si.select} value={value} onChange={e => onChange(e.target.value)}>
        <option value="">{placeholder || 'Choose one'}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={si.arrow}>▾</span>
    </div>
  );
}
const si = {
  wrap: { position: 'relative' },
  select: {
    width: '100%', padding: '16px 44px 16px 18px', fontSize: 16,
    border: '1.5px solid rgba(26,22,20,0.15)', borderRadius: 'var(--radius)',
    background: 'var(--warm-white)', color: 'var(--ink)', appearance: 'none',
    cursor: 'pointer', fontFamily: 'inherit',
  },
  arrow: { position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--stone)' },
};

function PillChoice({ options, value, onChange, multi }) {
  const isSelected = (o) => multi ? (value || []).includes(o) : value === o;
  const toggle = (o) => {
    if (multi) {
      const cur = value || [];
      onChange(cur.includes(o) ? cur.filter(x => x !== o) : [...cur, o]);
    } else {
      onChange(o);
    }
  };
  return (
    <div style={pc.wrap}>
      {options.map(o => (
        <button key={o} onClick={() => toggle(o)} style={{
          ...pc.pill,
          ...(isSelected(o) ? pc.selected : {}),
        }}>
          {isSelected(o) && <span style={{ marginRight: 4 }}>✓</span>}
          {o}
        </button>
      ))}
    </div>
  );
}
const pc = {
  wrap: { display: 'flex', flexWrap: 'wrap', gap: 10 },
  pill: {
    padding: '12px 18px', borderRadius: 50, border: '1.5px solid rgba(26,22,20,0.15)',
    background: 'var(--warm-white)', fontSize: 14, fontWeight: 500, color: 'var(--ink)',
    cursor: 'pointer', transition: 'var(--transition)',
  },
  selected: {
    background: 'var(--denim)', color: '#fff', border: '1.5px solid var(--denim)',
  },
};

function NavButtons({ onBack, onNext, nextLabel = 'Continue', nextDisabled, showBack = true }) {
  return (
    <div style={nb.wrap}>
      {showBack && (
        <button style={nb.back} onClick={onBack}>← Back</button>
      )}
      <button style={{ ...nb.next, ...(nextDisabled ? nb.disabled : {}) }} onClick={onNext} disabled={nextDisabled}>
        {nextLabel}
      </button>
    </div>
  );
}
const nb = {
  wrap: { display: 'flex', gap: 10, marginTop: 'auto', paddingTop: 24 },
  back: { padding: '14px 20px', borderRadius: 'var(--radius)', border: '1.5px solid rgba(26,22,20,0.15)', background: 'transparent', fontSize: 15, color: 'var(--stone)', fontWeight: 500 },
  next: { flex: 1, padding: '16px', borderRadius: 'var(--radius)', background: 'var(--denim)', color: '#fff', fontSize: 16, fontWeight: 600, boxShadow: '0 4px 20px rgba(43,76,126,0.25)' },
  disabled: { opacity: 0.4, cursor: 'not-allowed' },
};

export default function ManualQuiz({ onComplete, onBack: onBackToHome }) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({});
  const topRef = useRef(null);

  const set = (key, val) => setAnswers(a => ({ ...a, [key]: val }));

  const goNext = () => {
    topRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    if (step === 8 && (!answers.brands || answers.brands.length === 0)) {
      // skip Q9 if no brands selected
      setStep(10);
    } else if (step < TOTAL_STEPS) {
      setStep(s => s + 1);
    } else {
      onComplete(answers);
    }
  };
  const goPrev = () => {
    if (step === 1) { onBackToHome(); return; }
    if (step === 10 && (!answers.brands || answers.brands.length === 0)) {
      setStep(8);
    } else {
      setStep(s => s - 1);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <>
          <StepHeader step={1} question="What is your height?" />
          <SelectInput options={HEIGHTS} value={answers.height || ''} onChange={v => set('height', v)} placeholder="Select height" />
          <NavButtons onBack={goPrev} onNext={goNext} nextDisabled={!answers.height} />
        </>;
      case 2:
        return <>
          <StepHeader step={2} question="What is your weight?" />
          <p style={hint}>Optional — feel free to skip this one.</p>
          <div style={wi.wrap}>
            <input
              type="number" inputMode="numeric" placeholder="e.g. 140"
              style={wi.input} value={answers.weight || ''}
              onChange={e => set('weight', e.target.value)}
            />
            <span style={wi.unit}>lbs</span>
          </div>
          <NavButtons onBack={goPrev} onNext={goNext} nextLabel={answers.weight ? 'Continue' : 'Skip'} />
        </>;
      case 3:
        return <>
          <StepHeader step={3} question="Waist measurement — at the narrowest point?" />
          <p style={hint}>Measure in inches around your natural waist.</p>
          <SelectInput options={WAISTS} value={answers.waist || ''} onChange={v => set('waist', v)} placeholder="Select waist size" />
          <NavButtons onBack={goPrev} onNext={goNext} nextDisabled={!answers.waist} />
        </>;
      case 4:
        return <>
          <StepHeader step={4} question="Hip measurement — at the fullest point?" />
          <p style={hint}>Measure around the widest part of your hips.</p>
          <SelectInput options={HIPS} value={answers.hips || ''} onChange={v => set('hips', v)} placeholder="Select hip size" />
          <NavButtons onBack={goPrev} onNext={goNext} nextDisabled={!answers.hips} />
        </>;
      case 5:
        return <>
          <StepHeader step={5} question="How do you like jeans to fit at the waist?" />
          <PillChoice options={WAIST_FIT} value={answers.waistFit} onChange={v => set('waistFit', v)} />
          <NavButtons onBack={goPrev} onNext={goNext} nextDisabled={!answers.waistFit} />
        </>;
      case 6:
        return <>
          <StepHeader step={6} question="Where should the waistband sit?" />
          <PillChoice options={RISE} value={answers.rise} onChange={v => set('rise', v)} />
          <NavButtons onBack={goPrev} onNext={goNext} nextDisabled={!answers.rise} />
        </>;
      case 7:
        return <>
          <StepHeader step={7} question="How should jeans fit through the thighs?" />
          <PillChoice options={THIGH_FIT} value={answers.thighFit} onChange={v => set('thighFit', v)} />
          <NavButtons onBack={goPrev} onNext={goNext} nextDisabled={!answers.thighFit} />
        </>;
      case 8:
        return <>
          <StepHeader step={8} question="Which denim brands have you bought before?" />
          <p style={hint}>Select all that apply.</p>
          <PillChoice options={BRANDS} value={answers.brands} onChange={v => set('brands', v)} multi />
          <NavButtons onBack={goPrev} onNext={goNext} nextLabel={answers.brands?.length ? 'Continue' : 'None / Skip'} />
        </>;
      case 9:
        return <>
          <StepHeader step={9} question="What size did you buy in each brand?" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {(answers.brands || []).map(brand => (
              <div key={brand} style={brs.row}>
                <label style={brs.label}>{brand}</label>
                <SelectInput
                  options={SIZES}
                  value={(answers.brandSizes || {})[brand] || ''}
                  onChange={v => set('brandSizes', { ...(answers.brandSizes || {}), [brand]: v })}
                  placeholder="Size"
                />
              </div>
            ))}
          </div>
          <NavButtons onBack={goPrev} onNext={goNext}
            nextDisabled={(answers.brands || []).some(b => !(answers.brandSizes || {})[b])}
          />
        </>;
      case 10:
        return <>
          <StepHeader step={10} question="What's your biggest fit frustration with jeans?" />
          <PillChoice options={FRUSTRATIONS} value={answers.frustration} onChange={v => set('frustration', v)} />
          <NavButtons onBack={goPrev} onNext={goNext} nextLabel="See my fit →" nextDisabled={!answers.frustration} />
        </>;
      default:
        return null;
    }
  };

  return (
    <div style={styles.page} ref={topRef}>
      <div style={styles.container} className="animate-fadeUp" key={step}>
        <ProgressBar step={step} />
        <div style={styles.content}>
          {renderStep()}
        </div>
      </div>
    </div>
  );
}

const hint = { fontSize: 13, color: 'var(--stone)', marginBottom: 4, lineHeight: 1.4 };
const wi = {
  wrap: { display: 'flex', alignItems: 'center', gap: 10 },
  input: {
    flex: 1, padding: '16px 18px', fontSize: 20, border: '1.5px solid rgba(26,22,20,0.15)',
    borderRadius: 'var(--radius)', background: 'var(--warm-white)', color: 'var(--ink)',
    fontFamily: 'inherit',
  },
  unit: { fontSize: 15, color: 'var(--stone)', fontWeight: 500 },
};
const brs = {
  row: { display: 'flex', alignItems: 'center', gap: 12 },
  label: { minWidth: 110, fontSize: 14, fontWeight: 500, color: 'var(--ink)', flexShrink: 0 },
};
const styles = {
  page: {
    minHeight: '100dvh', display: 'flex', alignItems: 'flex-start',
    justifyContent: 'center', padding: '0', overflowY: 'auto',
    background: 'var(--cream)',
  },
  container: {
    width: '100%', maxWidth: 480, padding: '28px 24px 40px',
    display: 'flex', flexDirection: 'column', gap: 20, minHeight: '100dvh',
  },
  content: {
    display: 'flex', flexDirection: 'column', gap: 20, flex: 1,
  },
};
