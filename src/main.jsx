import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import '../hospital-portal.css';
import '../doctor-portal.css';

createRoot(document.getElementById('app')).render(<App />);
