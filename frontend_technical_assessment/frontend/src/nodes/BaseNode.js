// src/nodes/BaseNode.js
import { Handle } from 'reactflow';
import { useStore } from '../store';
import { nodeConfig } from './nodeConfig';

// Per-type icons and badge labels
const nodeIcons = {
  customInput: '⬇️', llm: '🤖', customOutput: '⬆️', text: '📝',
  note: '🗒️', fileUpload: '📁', condition: '⚡', integration: '🔗', delay: '⏱️',
};
const nodeBadges = {
  customInput: 'input', llm: 'llm', customOutput: 'output', text: 'text',
  note: 'note', fileUpload: 'file', condition: 'condition', integration: 'api', delay: 'delay',
};

export const BaseNode = ({ id, data, type }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const removeNode      = useStore((state) => state.removeNode);
  const config = nodeConfig[type];

  if (!config) {
    return <div className="base-node"><div className="base-node-body">Unknown node type</div></div>;
  }

  const handleDoubleClick = (e) => {
    // Only trigger on the header bar itself, not its children
    e.stopPropagation();
    removeNode(id);
  };

  return (
    <div className="base-node" data-type={type}>
      {/* Handles */}
      {config.handles?.map((handle, index) => (
        <Handle
          key={index}
          type={handle.type}
          position={handle.position}
          id={`${id}-${handle.id}`}
          style={handle.style}
        />
      ))}

      {/* Header — double-click to remove */}
      <div
        className="base-node-header node-header-closeable"
        onDoubleClick={handleDoubleClick}
        title="Double-click to remove from canvas"
      >
        <div className="base-node-icon">{nodeIcons[type] || '◆'}</div>
        <span className="base-node-title">{config.label}</span>
        <span className="base-node-type-badge">{nodeBadges[type] || type}</span>
        {/* Close hint — visible on hover */}
        <span
          className="node-close-hint"
          onClick={(e) => { e.stopPropagation(); removeNode(id); }}
          title="Remove node"
          aria-label="Remove node"
        >
          ×
        </span>
      </div>

      {/* Body — renders config-defined controls */}
      <div className="base-node-body">
        {config.render ? config.render({ id, data, updateNodeField }) : null}
      </div>
    </div>
  );
};
