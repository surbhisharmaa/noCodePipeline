// PipelineResultModal.js
// Self-contained modal for displaying pipeline analysis results.
// No external deps — pure React + CSS classes from the design system.

import { useEffect, useRef } from 'react';

/**
 * Props:
 *   result  : { num_nodes: number, num_edges: number, is_dag: boolean } | null
 *   error   : string | null
 *   onClose : () => void
 */
export const PipelineResultModal = ({ result, error, onClose }) => {
  const overlayRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Move focus into the modal when it opens (accessibility)
  useEffect(() => {
    overlayRef.current?.focus();
  }, []);

  const isOpen = result !== null || error !== null;
  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="modal-overlay"
      ref={overlayRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Pipeline analysis result"
      onClick={handleOverlayClick}
    >
      <div className="modal-card">

        {/* ── Header ── */}
        <div className={`modal-header ${error ? 'modal-header-error' : 'modal-header-success'}`}>
          <div className="modal-header-icon">
            {error ? '⚠️' : '📊'}
          </div>
          <div>
            <h2 className="modal-title">
              {error ? 'Connection Error' : 'Pipeline Analysis'}
            </h2>
            <p className="modal-subtitle">
              {error ? 'Could not reach the backend' : 'Results from /pipelines/parse'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* ── Error state ── */}
        {error && (
          <div className="modal-error-body">
            <p className="modal-error-msg">{error}</p>
            <p className="modal-error-hint">
              Make sure the backend is running:<br />
              <code>python -m uvicorn main:app --reload</code>
            </p>
          </div>
        )}

        {/* ── Success state ── */}
        {result && <ResultBody result={result} />}

        {/* ── Footer ── */}
        <div className="modal-footer">
          <button type="button" className="modal-action-btn" onClick={onClose}>
            Done
          </button>
        </div>

      </div>
    </div>
  );
};

// ── Sub-component: result body ────────────────────────────────────────────────
// Isolated so dag-derived variables are scoped only when result is present.
const ResultBody = ({ result }) => {
  const isDag    = result.is_dag;
  const dagLabel = isDag ? 'Valid DAG' : 'Contains Cycle';
  const dagClass = isDag ? 'modal-dag-yes' : 'modal-dag-no';
  const dagIcon  = isDag ? '✓' : '✗';

  return (
    <div className="modal-body">
      {/* Stat cards */}
      <div className="modal-stats">
        <StatCard value={result.num_nodes} label="Nodes" icon="◆" colorVar="--accent-primary" />
        <StatCard value={result.num_edges} label="Edges" icon="⇢" colorVar="--accent-secondary" />
      </div>

      {/* DAG verdict banner */}
      <div className={`modal-dag-banner ${dagClass}`}>
        <span className="modal-dag-icon">{dagIcon}</span>
        <div className="modal-dag-text">
          <span className="modal-dag-label">{dagLabel}</span>
          <span className="modal-dag-desc">
            {isDag
              ? 'All edges form a valid directed acyclic graph — no cycles detected.'
              : 'A cycle was detected. Execution order cannot be determined.'}
          </span>
        </div>
      </div>

      {/* Hint when no edges are present */}
      {result.num_edges === 0 && (
        <p className="modal-hint">
          💡 No edges found. Connect nodes on the canvas to form a pipeline.
        </p>
      )}
    </div>
  );
};

// ── Stat card sub-component ───────────────────────────────────────────────────
const StatCard = ({ value, label, icon, colorVar }) => (
  <div className="stat-card" style={{ '--stat-color': `var(${colorVar})` }}>
    <span className="stat-icon">{icon}</span>
    <span className="stat-value">{value}</span>
    <span className="stat-label">{label}</span>
  </div>
);
