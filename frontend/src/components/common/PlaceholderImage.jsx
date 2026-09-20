import React from 'react';
import { Package } from 'lucide-react';

export function PlaceholderImage({ name, label, categoryId, height = '180px' }) {
  const displayName = name || label || 'Product';
  // Deterministic subtle pastel gradient based on product name or categoryId
  const hues = [215, 225, 195, 240, 205, 260];
  const charCodeSum = displayName.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) + (categoryId || 0);
  const hue = hues[charCodeSum % hues.length];

  const background = `linear-gradient(145deg, hsl(${hue}, 60%, 97%) 0%, hsl(${hue}, 50%, 91%) 100%)`;
  const iconColor = `hsl(${hue}, 65%, 45%)`;

  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div
      style={{
        height,
        background,
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        userSelect: 'none',
      }}
      aria-label={`Product placeholder for ${displayName}`}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '8px',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
        }}
      >
        <Package size={26} color={iconColor} strokeWidth={1.75} />
      </div>

      <span
        style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          color: iconColor,
          letterSpacing: '1.5px',
        }}
      >
        {initials}
      </span>
    </div>
  );
}

export default PlaceholderImage;
