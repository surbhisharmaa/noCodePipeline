// src/nodes/TextNode.js
// Enhanced Text node:
//  1. Auto-expanding via ghost div (inside VarTextarea)
//  2. {{ variable }} detection → dynamic target Handles (left)
//  3. {{ typing → dropdown showing all pipeline nodes
// -----------------------------------------------------------------------

import { useState, useEffect, useCallback } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';
import { VarTextarea } from './VarTextarea';

// Module-level regex — reset lastIndex before each use
const VAR_REGEX = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;

function extractVariables(text) {
  const seen = new Set();
  const vars = [];
  let match;
  VAR_REGEX.lastIndex = 0; // reset global regex state
  while ((match = VAR_REGEX.exec(text)) !== null) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      vars.push(name);
    }
  }
  return vars;
}

/** Returns a CSS `top` percentage to evenly space handles on the left side. */
const getHandleStyle = (index, total) => {
  if (total === 1) return { top: '50%' };
  const step = 100 / (total + 1);
  return { top: `${step * (index + 1)}%` };
};

export const TextNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const removeNode      = useStore((s) => s.removeNode);

  const [text, setText]      = useState(data?.text ?? '');
  const [variables, setVars] = useState(() => extractVariables(data?.text ?? ''));

  // Keep variable list in sync with text content
  useEffect(() => {
    setVars(extractVariables(text));
  }, [text]);

  // Stable handler — updateNodeField and id don't change after mount
  const handleChange = useCallback(
    (val) => {
      setText(val);
      updateNodeField(id, 'text', val);
    },
    [id, updateNodeField]
  );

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

  return (
    <div className="base-node text-node-root" data-type="text">
      {/* Source handle — right */}
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-output`}
        style={{ top: '50%' }}
      />

      {/* Dynamic target handles — left, one per {{variable}} */}
      {variables.map((varName, i) => (
        <Handle
          key={varName}
          type="target"
          position={Position.Left}
          id={`${id}-${varName}`}
          style={getHandleStyle(i, variables.length)}
          title={`{{${varName}}}`}
        />
      ))}

      {/* Header — double-click to remove */}
      <div
        className="base-node-header node-header-closeable"
        onDoubleClick={handleDoubleClick}
        title="Double-click to remove from canvas"
      >
        <div className="base-node-icon">📝</div>
        <span className="base-node-title">Text</span>
        <span className="base-node-type-badge">text</span>
        <span
          className="node-close-hint"
          onClick={handleCloseClick}
          role="button"
          tabIndex={0}
          aria-label="Remove node"
          title="Remove node"
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCloseClick(e); }}
        >
          ×
        </span>
      </div>

      {/* Body */}
      <div className="base-node-body">
        <div className="node-field">
          <span className="node-field-label">Content</span>
          <div className="text-node-sizer">
            <VarTextarea
              value={text}
              onChange={handleChange}
              placeholder="Type here… use {{ to insert a variable"
              excludeId={id}
            />
          </div>
        </div>

        {/* Variable pills */}
        {variables.length > 0 && (
          <div className="text-node-vars">
            {variables.map((v) => (
              <span key={v} className="text-node-var-pill">
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
