import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import 'bootstrap/dist/css/bootstrap.min.css';
// bootstrap JS bundle (components like carousel, dropdowns)
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
// small carousel layout adjustments to prevent slide jank (height + object-fit)
import './styles/carousel.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
