import React from 'react';
import ReactDOM from 'react-dom/client';
// Global styles first, so component styles (e.g. Navbar.css) load after and can refine them
import './index.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
