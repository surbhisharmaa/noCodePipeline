import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { SubmitButton } from './submit';

function App() {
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
        <div className="app-header-status">
          <span className="status-dot" />
          <span>Connected</span>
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
