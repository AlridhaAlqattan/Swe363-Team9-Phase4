import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter, MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import '../reporter/styles/app.css';

// Set VITE_HASH_ROUTER=true when hosting on a static server without
// history fallback (e.g. GitHub Pages). VITE_MEMORY_ROUTER=true is for
// embedded previews where the URL can't change. Default: browser routing.
const Router =
  import.meta.env.VITE_MEMORY_ROUTER === 'true'
    ? MemoryRouter
    : import.meta.env.VITE_HASH_ROUTER === 'true'
      ? HashRouter
      : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </React.StrictMode>
);
