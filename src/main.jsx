import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import App from './App.jsx';

/**
 * Entry Point
 *
 * The AppProvider and ToastProvider wrap the entire App, making global state
 * and toast notifications available to every component.
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ToastProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </ToastProvider>
  </React.StrictMode>
);
