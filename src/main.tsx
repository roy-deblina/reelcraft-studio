import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuthProvider, LoginGate } from './auth';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <LoginGate>
        <App />
      </LoginGate>
    </AuthProvider>
  </React.StrictMode>,
);
