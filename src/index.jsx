import 'leaflet/dist/leaflet.css'; // <- Leaflet styles
import 'react-bootstrap/dist/react-bootstrap';
import './scss/main.scss';
import './utilities/blockConsole';
import './utilities/encryptionInterceptorInjection';
import './utilities/tokenInterceptorInjection';

import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import ThemeContext from './context/ThemeContext';
import UserProvider from './context/UserProvider';
import securityQueryClient from './security/helpers/securityQueryClient';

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
