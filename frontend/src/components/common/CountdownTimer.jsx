import React, { useState, useEffect } from 'react';
import { Clock, AlertOctagon } from 'lucide-react';

export function CountdownTimer({ expiresAt, initialSeconds, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(() => {
    if (initialSeconds !== undefined && initialSeconds !== null) return initialSeconds;
    if (expiresAt) {
      const exp = new Date(expiresAt).getTime();
      return Math.max(0, Math.floor((exp - Date.now()) / 1000));
    }
    return null;
  });

  useEffect(() => {
    if (!expiresAt && (initialSeconds === undefined || initialSeconds === null)) {
      setTimeLeft(null);
      return;
    }

    const calcTime = () => {
      if (expiresAt) {
        const exp = new Date(expiresAt).getTime();
        return Math.max(0, Math.floor((exp - Date.now()) / 1000));
      }
      return null;
    };

    if (expiresAt) {
      const initial = calcTime();
      setTimeLeft(initial);
      if (initial <= 0 && onExpire) {
        onExpire();
      }

      const interval = setInterval(() => {
        const rem = calcTime();
        setTimeLeft(rem);
        if (rem <= 0) {
          clearInterval(interval);
          if (onExpire) onExpire();
        }
      }, 1000);

      return () => clearInterval(interval);
    } else if (initialSeconds !== undefined && initialSeconds !== null) {
      setTimeLeft(initialSeconds);
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(interval);
            if (onExpire) onExpire();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [expiresAt, initialSeconds, onExpire]);

  if (timeLeft === null) return null;

  const isExpired = timeLeft <= 0;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formatted = `${minutes}m ${seconds < 10 ? '0' : ''}${seconds}s`;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--font-size-xs)',
        fontWeight: 600,
        backgroundColor: isExpired ? 'var(--color-error-light)' : 'var(--color-warning-light)',
        color: isExpired ? 'var(--color-error)' : 'var(--color-warning)',
        border: `1px solid ${isExpired ? 'var(--color-error-border)' : 'var(--color-warning-border)'}`,
      }}
      role="timer"
      aria-live="polite"
    >
      {isExpired ? (
        <>
          <AlertOctagon size={14} />
          <span>Reservation Expired (Backend authoritative)</span>
        </>
      ) : (
        <>
          <Clock size={14} />
          <span>Inventory Hold: {formatted}</span>
        </>
      )}
    </div>
  );
}

export default CountdownTimer;
