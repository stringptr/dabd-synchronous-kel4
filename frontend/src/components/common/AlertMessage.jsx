import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export function AlertMessage({ type = 'error', message, onClose, style }) {
  if (!message) return null;

  const config = {
    error: {
      className: 'alert alert-error',
      Icon: AlertCircle,
    },
    success: {
      className: 'alert alert-success',
      Icon: CheckCircle2,
    },
    warning: {
      className: 'alert alert-warning',
      Icon: AlertTriangle,
    },
    info: {
      className: 'alert alert-info',
      Icon: Info,
    },
  }[type] || {
    className: 'alert alert-info',
    Icon: Info,
  };

  const { className, Icon } = config;

  return (
    <div className={className} role="alert" style={style}>
      <Icon size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
      <div style={{ flex: 1 }}>{message}</div>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            color: 'inherit',
            display: 'flex',
          }}
          aria-label="Dismiss alert"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default AlertMessage;
