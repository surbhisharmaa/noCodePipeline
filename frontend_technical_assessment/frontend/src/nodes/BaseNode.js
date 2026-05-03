// src/nodes/BaseNode.js
import { useCallback } from 'react';
import { Handle } from 'reactflow';
import { useStore } from '../store';
import { nodeConfig } from './nodeConfig';

// Per-type icons and badge labels — static maps, defined once at module level
const NODE_ICONS = {
  customInput: '⬇️', llm: '🤖', customOutput: '⬆️', text: '📝',
  note: '🗒️', fileUpload: '📁', condition: '⚡', integration: '🔗', delay: '⏱️',
};

const NODE_BADGES = {
  customInput: 'input', llm: 'llm', customOutput: 'output', text: 'text',
  note: 'note', fileUpload: 'file', condition: 'condition', integration: 'api', delay: 'delay',
};

export const BaseNode = ({ id, data, type }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const removeNode      = useStore((state) => state.removeNode);

  const config = nodeConfig[type];

  const handleDoubleClick = useCallback(
    (e) => {
      e.stopPropagation();
      removeNode(id);
    },
    [id, removeNode]
  );

  const handleCloseClick = useCallback(
    (e) => {
      e.stopPropagation();
      removeNode(id);
    },
    [id, removeNode]
  );

  const handleCloseKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') handleCloseClick(e);
    },
    [handleCloseClick]
  );

  if (!config) {
    return (
      <div className="base-node">
        <div className="base-node-body">Unknown node type: {type}</div>
      </div>
    );
  }

  return (
    <div className="base-node" data-type={type}>
      {/* Handles */}
      {config.handles?.map((handle, index) => (
        <Handle
          // index is stable here — handles don't reorder at runtime
          // eslint-disable-next-line react/no-array-index-key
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
        <div className="base-node-icon">{NODE_ICONS[type] || '◆'}</div>
        <span className="base-node-title">{config.label}</span>
        <span className="base-node-type-badge">{NODE_BADGES[type] || type}</span>
        <span
          className="node-close-hint"
          onClick={handleCloseClick}
          onKeyDown={handleCloseKeyDown}
          role="button"
          tabIndex={0}
          aria-label="Remove node"
          title="Remove node"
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
