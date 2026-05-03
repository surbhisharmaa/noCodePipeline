// src/nodes/LLMNode.js
// Full LLM node matching VectorShift design:
//  - System prompt textarea (with {{ dropdown)
//  - Prompt textarea (with {{ dropdown)
//  - Model selector
//  - "Use Personal API Key" toggle
//  Handles: system (left-top), prompt (left-bottom), response (right)
// -----------------------------------------------------------------------

import { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';
import { VarTextarea } from './VarTextarea';

const MODELS = [
  'GPT-4 Turbo',
  'GPT-4o',
  'GPT-4o Mini',
  'GPT-3.5 Turbo',
  'Claude 3.5 Sonnet',
  'Claude 3 Haiku',
  'Gemini 1.5 Pro',
  'Gemini 1.5 Flash',
];

export const LLMNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const removeNode      = useStore((s) => s.removeNode);

  const [system,   setSystem]   = useState(data?.system   ?? '');
  const [prompt,   setPrompt]   = useState(data?.prompt   ?? '');
  const [model,    setModel]    = useState(data?.model    ?? 'GPT-4 Turbo');
  const [useApiKey,setUseApiKey]= useState(data?.useApiKey ?? false);
  const [apiKey,   setApiKey]   = useState(data?.apiKey   ?? '');

  const sync = (field, val, setter) => {
    setter(val);
    updateNodeField(id, field, val);
  };

  return (
    <div className="base-node llm-node-root" data-type="llm">
      {/* ── Handles ── */}
      {/* system → left top */}
      <Handle type="target" position={Position.Left} id={`${id}-system`} style={{ top: '28%' }} title="system" />
      {/* prompt → left bottom */}
      <Handle type="target" position={Position.Left} id={`${id}-prompt`} style={{ top: '62%' }} title="prompt" />
      {/* response → right */}
      <Handle type="source" position={Position.Right} id={`${id}-response`} style={{ top: '50%' }} title="response" />

      {/* ── Header ── */}
      <div
        className="base-node-header node-header-closeable"
        onDoubleClick={(e) => { e.stopPropagation(); removeNode(id); }}
        title="Double-click to remove from canvas"
      >
        <div className="base-node-icon">🤖</div>
        <span className="base-node-title">LLM</span>
        <span className="base-node-type-badge">llm</span>
        <span
          className="node-close-hint"
          onClick={(e) => { e.stopPropagation(); removeNode(id); }}
          title="Remove node"
        >×</span>
      </div>

      {/* ── Body ── */}
      <div className="base-node-body llm-node-body">

        {/* System */}
        <div className="node-field">
          <div className="llm-field-header">
            <span className="node-field-label">System</span>
            <span className="llm-handle-dot system-dot" title="system handle (left)" />
          </div>
          <VarTextarea
            value={system}
            onChange={(v) => sync('system', v, setSystem)}
            placeholder="Enter system prompt…"
            excludeId={id}
            minHeight={56}
          />
        </div>

        {/* Prompt */}
        <div className="node-field">
          <div className="llm-field-header">
            <span className="node-field-label">Prompt</span>
            <span className="llm-handle-dot prompt-dot" title="prompt handle (left)" />
          </div>
          <VarTextarea
            value={prompt}
            onChange={(v) => sync('prompt', v, setPrompt)}
            placeholder="Enter your prompt… type {{ to reference a node"
            excludeId={id}
            minHeight={72}
          />
        </div>

        {/* Model */}
        <div className="node-field">
          <span className="node-field-label">Model</span>
          <select
            className="node-select"
            value={model}
            onChange={(e) => sync('model', e.target.value, setModel)}
          >
            {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {/* Use Personal API Key toggle */}
        <div className="llm-api-row">
          <label className="llm-toggle-label" htmlFor={`${id}-apikey-toggle`}>
            <div
              id={`${id}-apikey-toggle`}
              className={`llm-toggle ${useApiKey ? 'llm-toggle-on' : ''}`}
              role="switch"
              aria-checked={useApiKey}
              tabIndex={0}
              onClick={() => {
                const next = !useApiKey;
                setUseApiKey(next);
                updateNodeField(id, 'useApiKey', next);
              }}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  const next = !useApiKey;
                  setUseApiKey(next);
                  updateNodeField(id, 'useApiKey', next);
                }
              }}
            >
              <span className="llm-toggle-thumb" />
            </div>
            <span className="llm-toggle-text">Use Personal API Key</span>
          </label>
        </div>

        {/* API Key input (shown when toggled on) */}
        {useApiKey && (
          <div className="node-field" style={{ marginTop: 0 }}>
            <input
              className="node-input"
              type="password"
              placeholder="sk-…"
              value={apiKey}
              onChange={(e) => sync('apiKey', e.target.value, setApiKey)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
