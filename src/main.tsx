import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/ui.css';
import './styles/app.css';
// Screen styles owned by the other screen files (player.css, tabs.css); loaded after the shared styles.
import.meta.glob('./styles/*.css', { eager: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
