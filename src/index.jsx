// --- third-party packages ---
import 'react-bootstrap';
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

// --- local ---
// Side-effect imports keep their original order: stylesheet first, then the
// axios interceptors, before anything that can issue a request.
import './scss/main.scss';
import './utilities/blockConsole';
import './utilities/encryptionInterceptorInjection';
import './utilities/tokenInterceptorInjection';
import App from './App';
import { applyTableConfig } from './constants/tableConfig';
import ThemeContext from './context/ThemeContext';
import UserProvider from './context/UserProvider';
import securityQueryClient from './security/helpers/securityQueryClient';

applyTableConfig();

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <QueryClientProvider client={securityQueryClient}>
      <HelmetProvider>
        <ThemeContext>
          <UserProvider>
            <App />
          </UserProvider>
        </ThemeContext>
      </HelmetProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
