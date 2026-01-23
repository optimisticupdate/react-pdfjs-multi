import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './main.css';
import 'react-pdfjs-multi/dist/react-pdfjs-multi.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
