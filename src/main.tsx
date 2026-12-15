import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';
import { PwaUpdateToast } from './components/PwaUpdateToast';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <PwaUpdateToast />
  </StrictMode>,
);
