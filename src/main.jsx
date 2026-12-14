import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const AdminPortal = lazy(() => import('./components/AdminPortal.jsx'));

const isAdminRoute =
  typeof window !== 'undefined' &&
  (window.location.pathname.replace(/\/+$/, '') === '/admin' ||
    window.location.hash.startsWith('#/admin'));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isAdminRoute ? (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#0D0C0B] text-white flex items-center justify-center font-mono text-xs tracking-widest">
            LOADING STUDIO PORTAL...
          </div>
        }
      >
        <AdminPortal />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>
);
