import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n';
import './index.css';
import App from './App';
import { startSync } from './simulation/sync';
import { initVoiceDetection } from './lib/tts';
import { startEngine } from './simulation/engine';

startSync();
startEngine();
initVoiceDetection();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
