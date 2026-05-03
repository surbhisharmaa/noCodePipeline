// src/nodes/LLMNode.js
// Full LLM node:
//  - System prompt textarea (with {{ dropdown)
//  - Prompt textarea (with {{ dropdown)
//  - Model selector
//  - "Use Personal API Key" accessible toggle
//  Handles: system (left-top), prompt (left-bottom), response (right)
// -----------------------------------------------------------------------

import { useState, useCallback } from 'react';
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

  const [system,    setSystem]    = useState(data?.system    ?? '');
  const [prompt,    setPrompt]    = useState(data?.prompt    ?? '');
  const [model,     setModel]     = useState(data?.model     ?? 'GPT-4 Turbo');
  const [useApiKey, setUseApiKey] = useState(data?.useApiKey ?? false);
  const [apiKey,    setApiKey]    = useState(data?.apiKey    ?? '');

  /** Write a field value to both local state and the Zustand store. */
  const sync = useCallback(
    (field, val, setter) => {
      setter(val);
      updateNodeField(id, field, val);
    },
    [id, updateNodeField]
  );

  const handleSystemChange   = useCallback((v) => sync('system',   v, setSystem),   [sync]);
  const handlePromptChange   = useCallback((v) => sync('prompt',   v, setPrompt),   [sync]);
  const handleModelChange    = useCallback((e) => sync('model',    e.target.value, setModel), [sync]);
  const handleApiKeyChange   = useCallback((e) => sync('apiKey',   e.target.value, setApiKey), [sync]);

  const handleToggleApiKey = useCallback(() => {
    const next = !useApiKey;
    setUseApiKey(next);
    updateNodeField(id, 'useApiKey', next);
  }, [useApiKey, id, updateNodeField]);

  const handleDoubleClick = useCallback(
    (e) => { e.stopPropagation(); removeNode(id); },
    [id, removeNode]
  );

  const handleCloseClick = useCallback(
    (e) => { e.stopPropagation(); removeNode(id); },
    [id, removeNode]
  );

  const handleCloseKeyDown = useCallback(
    (e) => { if (e.key === 'Enter' || e.key === ' ') handleCloseClick(e); },
    [handleCloseClick]
  );

  return (
    <div className="base-node llm-node-root" data-type="llm">
      {/* ── Handles ── */}
      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-system`}
        style={{ top: '28%' }}
        title="system"
      />
      <Handle
        type="target"
        position={Position.Left}
        id={`${id}-prompt`}
        style={{ top: '62%' }}
        title="prompt"
      />
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-response`}
        style={{ top: '50%' }}
        title="response"
      />

      {/* ── Header — double-click to remove ── */}
      <div
        className="base-node-header node-header-closeable"
        onDoubleClick={handleDoubleClick}
        title="Double-click to remove from canvas"
      >
        <div className="base-node-icon">🤖</div>
        <span className="base-node-title">LLM</span>
        <span className="base-node-type-badge">llm</span>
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

      {/* ── Body ── */}
      <div className="base-node-body llm-node-body">

        {/* System prompt */}
        <div className="node-field">
          <div className="llm-field-header">
            <span className="node-field-label">System</span>
            <span className="llm-handle-dot system-dot" aria-hidden="true" />
          </div>
          <VarTextarea
            value={system}
            onChange={handleSystemChange}
            placeholder="Enter system prompt…"
            excludeId={id}
            minHeight={56}
          />
        </div>

        {/* User prompt */}
        <div className="node-field">
          <div className="llm-field-header">
            <span className="node-field-label">Prompt</span>
            <span className="llm-handle-dot prompt-dot" aria-hidden="true" />
          </div>
          <VarTextarea
            value={prompt}
            onChange={handlePromptChange}
            placeholder="Enter your prompt… type {{ to reference a node"
            excludeId={id}
            minHeight={72}
          />
        </div>

        {/* Model selector */}
        <div className="node-field">
          <label className="node-field-label" htmlFor={`${id}-model`}>
            Model
          </label>
          <select
            id={`${id}-model`}
            className="node-select"
            value={model}
            onChange={handleModelChange}
          >
            {MODELS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* ── "Use Personal API Key" toggle ── */}
        {/* Using a real <button> avoids the htmlFor-on-div a11y bug */}
        <div className="llm-api-row">
          <button
            id={`${id}-apikey-toggle`}
            type="button"
            className={`llm-toggle ${useApiKey ? 'llm-toggle-on' : ''}`}
            role="switch"
            aria-checked={useApiKey}
            onClick={handleToggleApiKey}
            aria-label="Use Personal API Key"
          >
            <span className="llm-toggle-thumb" />
          </button>
          <span className="llm-toggle-text">Use Personal API Key</span>
        </div>

        {/* API key input — shown only when toggle is on */}
        {useApiKey && (
          <div className="node-field">
            <label className="node-field-label" htmlFor={`${id}-apikey-input`}>
              API Key
            </label>
            <input
              id={`${id}-apikey-input`}
              className="node-input"
              type="password"
              placeholder="sk-…"
              value={apiKey}
              onChange={handleApiKeyChange}
              autoComplete="new-password"
            />
          </div>
        )}
      </div>
    </div>
  );
};
