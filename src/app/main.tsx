import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../styles/globals.css';
import '../styles/tavern.css';
import '../styles/portrait.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No root element found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
