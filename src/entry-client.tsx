import React, { startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './index.css';

const container = document.getElementById('root')!;

const appTree = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

const hasPreRenderedContent =
  container.hasChildNodes() && !container.innerHTML.includes('<!--app-html-->');

if (hasPreRenderedContent) {
  startTransition(() => {
    hydrateRoot(container, appTree);
  });
} else {
  createRoot(container).render(appTree);
}
