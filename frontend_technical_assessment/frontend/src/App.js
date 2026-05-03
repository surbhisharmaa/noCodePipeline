// App.js
import { useEffect, useState } from 'react';
import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { SubmitButton } from './submit';

const BACKEND = 'http://localhost:8000';
const POLL_INTERVAL_MS = 5000; // check every 5 s

/**
 * Polls the backend's GET / endpoint.
 * Returns 'connected' | 'disconnected' | 'checking'
 */
function useBackendStatus() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const res = await fetch(`${BACKEND}/`, {
          method: 'GET',
          // short timeout so UI doesn't freeze waiting
          signal: AbortSignal.timeout(3000),
        });
        if (!cancelled) setStatus(res.ok ? 'connected' : 'disconnected');
      } catch {
        if (!cancelled) setStatus('disconnected');
      }
    };

    // Run immediately, then on interval
    check();
    const id = setInterval(check, POLL_INTERVAL_MS);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  return status;
}

function App() {
  const backendStatus = useBackendStatus();

  const statusLabel = backendStatus === 'connected'
    ? 'Connected'
    : backendStatus === 'checking'
    ? 'Checking…'
    : 'Disconnected';

  return (
    <div className="app-layout">
      {/* Top header bar */}
      <header className="app-header">
        <div className="app-header-brand">
          <div className="app-header-logo">VS</div>
          <div>
            <div className="app-header-title">Pipeline Builder</div>
            <div className="app-header-subtitle">VectorShift</div>
          </div>
        </div>

        {/* Dynamic backend status indicator */}
        <div className={`app-header-status status-${backendStatus}`}>
          <span className={`status-dot status-dot-${backendStatus}`} />
          <span>{statusLabel}</span>
        </div>
      </header>

      {/* Canvas area — toolbar floats over it */}
      <div className="canvas-wrapper">
        <PipelineUI />
        <PipelineToolbar />
        <SubmitButton />
      </div>
    </div>
  );
}

export default App;
