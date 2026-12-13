import React, { useEffect } from 'react';
import './Modal.css';

/**
 * Modal Component (Accessible Dialog)
 * Supports Escape key dismissal, backdrop click dismissal, and ARIA dialog roles.
 */
function Modal({
  isOpen,
  onClose,
  title,
  children,
  footer = null,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="sf-modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="sf-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sf-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sf-modal-header">
          <h2 id="sf-modal-title" className="sf-modal-title">
            {title}
          </h2>
          <button
            type="button"
            className="sf-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="sf-modal-body">{children}</div>

        {footer && <div className="sf-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export default React.memo(Modal);
