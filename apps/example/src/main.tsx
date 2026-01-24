import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './main.css';
import 'react-pdfjs-multi/dist/react-pdfjs-multi.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Missing root element.');
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
