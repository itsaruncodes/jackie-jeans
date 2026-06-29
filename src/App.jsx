import React, { useState } from 'react';
import LandingPage from './pages/LandingPage.jsx';
import ManualQuiz from './pages/ManualQuiz.jsx';
import VoiceQuiz from './pages/VoiceQuiz.jsx';
import CompletionPage from './pages/CompletionPage.jsx';

export default function App() {
  const [screen, setScreen] = useState('landing'); // landing | manual | voice | complete
  const [answers, setAnswers] = useState({});

  const handleComplete = (data) => {
    setAnswers(data);
    setScreen('complete');
  };

  if (screen === 'landing') return <LandingPage onManual={() => setScreen('manual')} onVoice={() => setScreen('voice')} />;
  if (screen === 'manual') return <ManualQuiz onComplete={handleComplete} onBack={() => setScreen('landing')} />;
  if (screen === 'voice') return <VoiceQuiz onComplete={handleComplete} onBack={() => setScreen('landing')} />;
  if (screen === 'complete') return <CompletionPage answers={answers} />;

  return null;
}
