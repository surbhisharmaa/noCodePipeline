// toolbar.js

import { DraggableNode } from './draggableNode';
import { nodeConfig } from './nodes/nodeConfig';

// Map node types to emoji icons
const nodeIcons = {
  customInput: '⬇️',
  llm: '🤖',
  customOutput: '⬆️',
  text: '📝',
  note: '🗒️',
  fileUpload: '📁',
  condition: '⚡',
  integration: '🔗',
  delay: '⏱️',
};

export const PipelineToolbar = () => {
  const entries = Object.entries(nodeConfig);
  // Split into two groups: original 4 and new 5
  const coreNodes = entries.slice(0, 4);
  const extraNodes = entries.slice(4);

  return (
    <div className="toolbar-dock">
      <span className="toolbar-dock-label">Nodes</span>

      {coreNodes.map(([type, config]) => (
        <DraggableNode
          key={type}
          type={type}
          label={config.label}
          icon={nodeIcons[type]}
        />
      ))}

      <div className="toolbar-dock-divider" />

      {extraNodes.map(([type, config]) => (
        <DraggableNode
          key={type}
          type={type}
          label={config.label}
          icon={nodeIcons[type]}
        />
      ))}
    </div>
  );
};
