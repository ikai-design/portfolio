import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './theme/ThemeContext';
import './styles/site.css';
import { VIEW_TRANSITIONS } from './lib/viewTransitions';

if (VIEW_TRANSITIONS) document.documentElement.classList.add('vt');

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);

// Let the inline boot loader in index.html know the app has painted.
requestAnimationFrame(() => (window as Window & { __bootReady?: () => void }).__bootReady?.());
