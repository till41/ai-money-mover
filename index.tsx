
import React from 'react';
import ReactDOM from 'react-dom/client';

// Fehler sofort abfangen
window.onerror = (msg) => {
  const root = document.getElementById('root');
  if (root) root.innerHTML = `<div style="color:red; padding:20px; font-family:mono; background:#000;">CRITICAL BOOT ERROR: ${msg}</div>`;
  return false;
};

import App from './App';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
