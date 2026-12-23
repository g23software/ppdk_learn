import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AccessibilityProvider from './AccessibilityProvider.jsx';
import AccessibilityPreview from './AccessibilityPreview.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AccessibilityProvider>
      <AccessibilityPreview />
    </AccessibilityProvider>
  </StrictMode>,
);
