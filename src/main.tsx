import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './platform-studio.css';
import './surface-composition.css';
import './human-interface.css';
import './editorial-surfaces.css';
import './premium-palettes.css';
import './precision-workspace.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
