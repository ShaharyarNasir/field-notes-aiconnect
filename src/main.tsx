import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { App } from './App';
import './styles.css';

// The site key is public (tpk_…) and belongs in the page. It turns on free
// answers for visitors without a wallet, the TensorPass sign-in option, and
// Explore listing. See .env.example — the key also works on localhost.
const client = new AiConnect({
  siteKey: import.meta.env.VITE_TENSORPASS_SITE_KEY,
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AiConnectProvider client={client} locale="en">
      <App />
    </AiConnectProvider>
  </StrictMode>,
);
