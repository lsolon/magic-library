import { loadAnalytics } from './lib/analytics';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { APP_VERSION } from './components/VersionBadge';
import { APP_NAME } from './lib/brand';

document.title = APP_NAME;
console.info(`${APP_NAME} ${APP_VERSION}`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

loadAnalytics();
