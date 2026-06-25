import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {inject} from '@vercel/analytics';
import App from './App.tsx';
import './index.css';

// Analítica de tráfico/uso (Vercel Web Analytics). Solo recolecta datos cuando
// la app está desplegada en Vercel; en local no hace nada visible.
inject();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
