import { startBackup } from './db/autoBackup';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

async function launch() {
  if (window.Rutin?.readProgress) {
    try {
      await startBackup(window.Rutin);
    } catch {
      window.alert('Cadangan belum bisa dipulihkan. Salinan lama tetap disimpan. Buka ulang rutin. untuk mencoba lagi.');
    }
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void launch();
