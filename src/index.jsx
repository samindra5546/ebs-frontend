import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import 'react-bootstrap/dist/react-bootstrap';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import ThemeContext from './context/ThemeContext';
import UserProvider from './context/UserProvider';
import flightQueryClient from './flight/helpers/flightQueryClient';
import './utilities/encryptionInterceptorInjection';
import './utilities/tokenInterceptorInjection';
import 'leaflet/dist/leaflet.css'; // <- Leaflet styles
import './scss/main.scss';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <QueryClientProvider client={flightQueryClient}>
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
