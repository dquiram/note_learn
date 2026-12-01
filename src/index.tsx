import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './App.css';
import reportWebVitals from './reportWebVitals';
import PracticeSetup from './PracticeSetup';

// iPhone: play sound even when the ring/silent switch is on silent.
try {
  const audioSession = (navigator as any).audioSession;
  if (audioSession) audioSession.type = 'playback';
} catch {
  // not supported: ignore
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <PracticeSetup />
  </React.StrictMode>
);

// Offline support: lets the installed app start without a connection.
// (public/service-worker.js; production builds only.)
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${process.env.PUBLIC_URL}/service-worker.js`)
      .catch((err) => console.warn('Service worker registration failed:', err));
  });
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
