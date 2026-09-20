import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ text, message, size = 24 }) {
  const displayText = text || message || 'Loading...';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-8)',
        color: 'var(--color-text-muted)',
        gap: 'var(--space-3)',
      }}
      role="status"
      aria-live="polite"
    >
      <Loader2
        size={size}
        style={{
          animation: 'spin 1s linear infinite',
          color: 'var(--color-primary)',
        }}
      />
      {displayText && <span style={{ fontSize: 'var(--font-size-sm)' }}>{displayText}</span>}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default LoadingSpinner;
