import React from 'react';

export default function PanelTitle({ children }) {
  return (
    <h2 className="panel-title">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m4 18 5-5 3 3 4-5 5 5" />
      </svg>
      {children}
    </h2>
  );
}
