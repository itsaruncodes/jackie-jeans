import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HEIGHTS, WAISTS, HIPS, WAIST_FIT, RISE, THIGH_FIT, BRANDS, SIZES, FRUSTRATIONS } from '../utils/quizData.js';

// ─── Voice utilities ──────────────────────────────────────────────────────────
const speak = (text, onEnd) => {
  window.speechSynthesis?.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.92;
  utter.pitch = 1.0;
  utter.volume = 1;
  // Try to find a good natural voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.name.includes('Samantha') || v.name.includes('Karen') || v.name.includes('Google UK English Female') || v.name.includes('Female'));
  if (preferred) utter.voice = preferred;
  utter.onend = onEnd || null;
  window.speechSynthesis.speak(utter);
  return utter;
};

// ─── Claude API call ──────────────────────────────────────────────────────────
async function parseAnswerWithClaude(question, userSaid, context) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 300,
        system: `You are a fit quiz assistant for Jackie Jeans. Extract structured answers from spoken user responses.
Context about valid options: ${JSON.stringify(context)}
Return ONLY valid JSON with shape: { "understood": true/false, "value": <extracted value or array>, "confirmation": "<short natural confirmation like 'Got it, 5 foot 6.' or 'Perfect, waist 28 inches.'>", "retry": "<polite re-ask if not understood>" }
Never include markdown, never include extra text outside JSON.`,
        messages: [{ role: 'user', content: `Question asked: "${question}"\nUser said: "${userSaid}"\nExtract the answer.` }],
      }),
    });
    const data = await res.json();
    const text = data.content?.[0]?.text || '';
    return JSON.parse(text.replace(/```json|```/g, '').trim());
  } catch {
    return { understood: false, retry: "I didn't quite catch that. Could you say that again?" };
  }
}

// ─── Quiz steps definition ────────────────────────────────────────────────────
const buildSteps = (answers) => [
  {
    key: 'height', prompt: "Let's start with your height. What is it?",
    context: { options: HEIGHTS, example: "say something like 'five foot six' or 'five six'" },
  },
  {
    key: 'weight', prompt: "What's your weight? This is optional — you can just say 'skip' if you'd prefer.",
    optional: true, context: { example: "a number in pounds, or say skip" },
  },
  {
    key: 'waist', prompt: "What's your waist measurement in inches, at the narrowest point?",
    context: { options: WAISTS.map(w => w.replace('"', '')), example: "say a number like 'twenty eight'" },
  },
  {
    key: 'hips', prompt: "And your hip measurement — the fullest point — in inches?",
    context: { options: HIPS.map(h => h.replace('"', '')), example: "say a number like 'thirty eight'" },
  },
  {
    key: 'waistFit', prompt: "How do you like jeans to fit at the waist? Snug, slightly relaxed, or relaxed?",
    context: { options: WAIST_FIT },
  },
  {
    key: 'rise', prompt: "Where should the waistband sit? High rise, mid rise, or low rise?",
    context: { options: RISE },
  },
  {
    key: 'thighFit', prompt: "How should jeans fit through the thighs — fitted, relaxed, or loose?",
    context: { options: THIGH_FIT },
  },
  {
    key: 'brands', prompt: "Which denim brands have you bought before? You can name a few — like Levi's, Zara, Madewell — or say 'none'.",
    multi: true, optional: true,
    context: { options: BRANDS, example: "name one or more brands, or say none" },
  },
  ...(answers.brands && answers.brands.length > 0
    ? (answers.brands).map(brand => ({
        key: `brandSize_${brand}`,
        prompt: `What size did you buy in ${brand}?`,
        context: { options: SIZES, brand },
      }))
    : []),
  {
    key: 'frustration', prompt: "Last one — what's your biggest fit frustration when buying jeans? For example: waist gap, hip tightness, wrong length, thigh fit, rise, or other?",
    context: { options: FRUSTRATIONS },
  },
];

// ─── Waveform visual ──────────────────────────────────────────────────────────
function Waveform({ active }) {
  return (
    <div style={wf.wrap}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{
          ...wf.bar,
          animationDelay: `${i * 0.1}s`,
          animationPlayState: active ? 'running' : 'paused',
          height: active ? undefined : 4,
          opacity: active ? 1 : 0.3,
        }} />
      ))}
    </div>
  );
}
const wf = {
  wrap: { display: 'flex', alignItems: 'center', gap: 5, height: 32 },
  bar: {
    width: 4, borderRadius: 2, background: 'var(--denim)',
    animation: 'waveform 0.7s ease-in-out infinite alternate',
    height: 4,
  },
};

// ─── Main Voice Quiz component ────────────────────────────────────────────────
export default function VoiceQuiz({ onComplete, onBack }) {
  const [phase, setPhase] = useState('intro'); // intro | asking | listening | thinking | confirming | done
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [transcript, setTranscript] = useState('');
  const [caption, setCaption] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const recognitionRef = useRef(null);
  const stepsRef = useRef([]);
  const answersRef = useRef({});

  // Keep answersRef in sync
  useEffect(() => { answersRef.current = answers; }, [answers]);

  // Build steps whenever brands answers change
  useEffect(() => {
    stepsRef.current = buildSteps(answersRef.current);
  }, [answers.brands]);

  // Init recognition
  const initRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-US';
    return rec;
  }, []);

  const startListening = useCallback((onResult) => {
    const rec = initRecognition();
    if (!rec) {
      setCaption("Voice not supported — please type below.");
      return;
    }
    recognitionRef.current = rec;
    let final = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setTranscript(final || interim);
    };
    rec.onend = () => {
      if (final.trim()) onResult(final.trim());
      else onResult('');
    };
    rec.onerror = () => onResult('');
    rec.start();
    setPhase('listening');
  }, [initRecognition]);

  const askQuestion = useCallback(async (idx, currentAnswers) => {
    stepsRef.current = buildSteps(currentAnswers);
    const steps = stepsRef.current;
    if (idx >= steps.length) {
      // Done
      const finalAnswers = assembleFinalAnswers(currentAnswers, steps);
      setPhase('done');
      speak("Perfect! I've got everything I need. Let me take you to your fit recommendations now.", () => {
        setTimeout(() => onComplete(finalAnswers), 800);
      });
      setCaption("Building your fit profile...");
      return;
    }

    const step = steps[idx];
    setPhase('asking');
    setTranscript('');
    setCaption(step.prompt);
    setRetryCount(0);

    speak(step.prompt, () => {
      startListening(async (userSaid) => {
        if (!userSaid && step.optional) {
          // skip
          const newAnswers = { ...currentAnswers };
          if (step.key === 'brands') newAnswers.brands = [];
          speak("No problem, I'll skip that.", () => askQuestion(idx + 1, newAnswers));
          setCaption("Skipping...");
          return;
        }
        if (!userSaid) {
          speak("I didn't catch that — could you try again?", () => startListening(async (u2) => handleUserSaid(u2, idx, currentAnswers, step)));
          return;
        }
        await handleUserSaid(userSaid, idx, currentAnswers, step);
      });
    });
  }, [startListening, onComplete]);

  const handleUserSaid = async (userSaid, idx, currentAnswers, step) => {
    setPhase('thinking');
    setCaption(`I heard: "${userSaid}"`);

    // Handle optional skip
    if (step.optional && /skip|pass|no|none|prefer not/i.test(userSaid)) {
      const newAnswers = { ...currentAnswers };
      if (step.key === 'brands') newAnswers.brands = [];
      speak("Got it, no problem.", () => askQuestion(idx + 1, newAnswers));
      return;
    }

    const result = await parseAnswerWithClaude(step.prompt, userSaid, step.context);
    if (!result.understood) {
      if (retryCount < 2) {
        setRetryCount(r => r + 1);
        speak(result.retry || "I didn't quite get that. Could you say it again?", () => {
          startListening(async (u) => handleUserSaid(u, idx, currentAnswers, step));
        });
      } else {
        // After 3 tries, skip or move on
        speak("Let me move on — you can update this later.", () => askQuestion(idx + 1, currentAnswers));
      }
      return;
    }

    // Store answer
    const newAnswers = { ...currentAnswers };
    if (step.key.startsWith('brandSize_')) {
      const brand = step.key.replace('brandSize_', '');
      newAnswers.brandSizes = { ...(newAnswers.brandSizes || {}), [brand]: result.value };
    } else if (step.key === 'brands') {
      // Parse multi-select brands
      const mentioned = BRANDS.filter(b => {
        const bl = b.toLowerCase();
        const rl = (Array.isArray(result.value) ? result.value.join(' ') : (result.value || '')).toLowerCase();
        return rl.includes(bl) || bl.split(' ').some(w => rl.includes(w));
      });
      newAnswers.brands = mentioned;
    } else {
      newAnswers[step.key] = result.value;
    }

    setAnswers(newAnswers);
    setPhase('confirming');
    const conf = result.confirmation || `Got it.`;
    setCaption(conf);
    speak(conf, () => askQuestion(idx + 1, newAnswers));
  };

  const assembleFinalAnswers = (ans, steps) => {
    // Merge brand sizes into top-level brandSizes
    return ans;
  };

  const handleStart = () => {
    setPhase('asking');
    setStepIndex(0);
    stepsRef.current = buildSteps({});
    speak("Hi! I'm your Jackie Jeans fit stylist. I'll ask you a few quick questions to find your perfect fit. Let's start.", () => {
      askQuestion(0, {});
    });
    setCaption("Starting your fit session...");
  };

  // Text fallback input
  const [textInput, setTextInput] = useState('');
  const handleTextSubmit = async () => {
    if (!textInput.trim()) return;
    recognitionRef.current?.stop();
    const steps = stepsRef.current;
    const step = steps[stepIndex];
    setTextInput('');
    await handleUserSaid(textInput, stepIndex, answers, step);
    setStepIndex(i => i + 1);
  };

  const progress = stepsRef.current.length > 0 ? Math.round((stepIndex / stepsRef.current.length) * 100) : 0;

  return (
    <div style={sty.page}>
      <div style={sty.container}>
        {/* Header */}
        <div style={sty.header}>
          <button style={sty.backBtn} onClick={() => { window.speechSynthesis?.cancel(); recognitionRef.current?.stop(); onBack(); }}>← Back</button>
          <span style={sty.modeTag}>🎙️ AI Voice</span>
        </div>

        {phase !== 'intro' && (
          <div style={sty.progressBar}>
            <div style={{ ...sty.progressFill, width: `${progress}%` }} />
          </div>
        )}

        {/* Orb / Status */}
        <div style={sty.center} className="animate-fadeIn">
          {phase === 'intro' && (
            <>
              <div style={sty.orbIntro}>
                <div style={sty.orbInner}>✦</div>
              </div>
              <h2 style={sty.titleLarge}>Your fit stylist is ready.</h2>
              <p style={sty.subText}>I'll ask a few questions by voice. Just speak naturally — I'll guide you through.</p>
              <button style={sty.startBtn} onClick={handleStart}>Start voice quiz →</button>
              <p style={sty.disclaimer}>Make sure your microphone is enabled.</p>
            </>
          )}

          {phase !== 'intro' && phase !== 'done' && (
            <>
              <div style={{
                ...sty.orbActive,
                ...(phase === 'listening' ? sty.orbListening : {}),
                ...(phase === 'thinking' ? sty.orbThinking : {}),
              }}>
                {phase === 'listening' ? <Waveform active /> : phase === 'thinking'
                  ? <div style={sty.spinner} /> : <span style={{ fontSize: 24 }}>🎙️</span>}
              </div>

              <div style={sty.phaseTag}>
                {phase === 'asking' && 'Speaking...'}
                {phase === 'listening' && 'Listening...'}
                {phase === 'thinking' && 'Processing...'}
                {phase === 'confirming' && 'Got it ✓'}
              </div>

              <div style={sty.captionBox}>
                <p style={sty.caption}>{caption}</p>
                {transcript && <p style={sty.transcript}>You said: "{transcript}"</p>}
              </div>

              {/* Text fallback */}
              {phase === 'listening' && (
                <div style={sty.fallback}>
                  <p style={sty.fallbackLabel}>Or type your answer:</p>
                  <div style={sty.fallbackRow}>
                    <input
                      style={sty.fallbackInput}
                      value={textInput}
                      onChange={e => setTextInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleTextSubmit()}
                      placeholder="Type here..."
                    />
                    <button style={sty.fallbackBtn} onClick={handleTextSubmit}>→</button>
                  </div>
                </div>
              )}
            </>
          )}

          {phase === 'done' && (
            <>
              <div style={sty.orbDone}>✓</div>
              <h2 style={sty.titleLarge}>All done!</h2>
              <p style={sty.subText}>Your fit profile is ready. Taking you to your recommendations...</p>
              <div style={sty.spinner2} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const sty = {
  page: { minHeight: '100dvh', background: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0' },
  container: { width: '100%', maxWidth: 480, minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: '24px 24px 48px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  backBtn: { fontSize: 14, color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-body)', cursor: 'pointer' },
  modeTag: { fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: 500 },
  progressBar: { height: 2, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 16 },
  progressFill: { height: '100%', background: 'var(--denim-light)', borderRadius: 2, transition: 'width 0.4s ease' },
  center: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center', padding: '20px 0' },
  orbIntro: { width: 100, height: 100, borderRadius: '50%', background: 'radial-gradient(circle, #2B4C7E, #1A1614)', border: '1.5px solid rgba(74,111,165,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 60px rgba(43,76,126,0.4)' },
  orbInner: { fontSize: 32, color: 'var(--gold)' },
  orbActive: { width: 90, height: 90, borderRadius: '50%', background: 'rgba(43,76,126,0.15)', border: '1.5px solid rgba(74,111,165,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease' },
  orbListening: { border: '1.5px solid var(--denim-light)', background: 'rgba(43,76,126,0.25)', boxShadow: '0 0 0 8px rgba(43,76,126,0.1), 0 0 0 16px rgba(43,76,126,0.05)' },
  orbThinking: { border: '1.5px solid var(--gold)', background: 'rgba(201,168,76,0.1)' },
  orbDone: { width: 90, height: 90, borderRadius: '50%', background: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, color: '#fff', boxShadow: '0 0 40px rgba(45,122,79,0.4)' },
  phaseTag: { fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.5)' },
  captionBox: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius)', padding: '16px 20px', maxWidth: 360, width: '100%' },
  caption: { fontSize: 16, color: '#fff', lineHeight: 1.55, fontFamily: 'var(--font-display)' },
  transcript: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 8, fontStyle: 'italic' },
  titleLarge: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: '#fff', lineHeight: 1.25 },
  subText: { fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, maxWidth: 300 },
  startBtn: { padding: '16px 36px', borderRadius: 50, background: 'var(--denim)', color: '#fff', fontSize: 16, fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 24px rgba(43,76,126,0.4)', border: 'none', fontFamily: 'inherit', marginTop: 8 },
  disclaimer: { fontSize: 12, color: 'rgba(255,255,255,0.3)' },
  fallback: { width: '100%', maxWidth: 360, marginTop: 8 },
  fallbackLabel: { fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 8, textAlign: 'left' },
  fallbackRow: { display: 'flex', gap: 8 },
  fallbackInput: { flex: 1, padding: '12px 16px', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: 15, fontFamily: 'inherit' },
  fallbackBtn: { padding: '12px 18px', borderRadius: 'var(--radius-sm)', background: 'var(--denim)', color: '#fff', fontSize: 18, cursor: 'pointer', border: 'none', fontFamily: 'inherit' },
  spinner: { width: 28, height: 28, border: '2px solid rgba(201,168,76,0.2)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.9s linear infinite' },
  spinner2: { width: 32, height: 32, border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.9s linear infinite', marginTop: 8 },
};
