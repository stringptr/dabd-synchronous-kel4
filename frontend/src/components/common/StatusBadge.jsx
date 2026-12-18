import React from 'react';

export function StatusBadge({ status, type = 'order' }) {
  if (!status) return null;

  const getNormalizedStyle = (s) => {
    const val = s.toLowerCase();
    if (val === 'paid' || val === 'succeeded' || val === 'confirmed') {
      return {
        className: 'badge badge-paid',
        label: s,
      };
    }
    if (val === 'cancelled' || val === 'failed' || val === 'declined') {
      return {
        className: 'badge badge-cancelled',
        label: s,
      };
    }
    if (val === 'pending' || val === 'processing' || val === 'unknown') {
      return {
        className: 'badge badge-pending',
        label: s,
      };
    }
    if (val === 'delivered') {
      return {
        className: 'badge badge-delivered',
        label: s,
      };
    }
    if (val === 'shipped') {
      return {
        className: 'badge badge-shipped',
        label: s,
      };
    }
    return {
      className: 'badge badge-stock',
      label: s,
    };
  };

  const { className, label } = getNormalizedStyle(status);

  return (
    <span className={className} role="status">
      {label}
    </span>
  );
}

export default StatusBadge;
