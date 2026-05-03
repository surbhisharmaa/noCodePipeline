// src/nodes/nodeConfig.js
import { Position } from 'reactflow';

export const nodeConfig = {
  customInput: {
    label: 'Input',
    handles: [{ type: 'source', position: Position.Right, id: 'value' }],
    render: ({ id, data, updateNodeField }) => (
      <>
        <div className="node-field">
          <span className="node-field-label">Name</span>
          <input
            className="node-input"
            type="text"
            value={data.inputName || id.replace('customInput-', 'input_')}
            onChange={(e) => updateNodeField(id, 'inputName', e.target.value)}
          />
        </div>
        <div className="node-field">
          <span className="node-field-label">Type</span>
          <select
            className="node-select"
            value={data.inputType || 'Text'}
            onChange={(e) => updateNodeField(id, 'inputType', e.target.value)}
          >
            <option value="Text">Text</option>
            <option value="File">File</option>
          </select>
        </div>
      </>
    )
  },

  llm: {
    label: 'LLM',
    handles: [
      { type: 'target', position: Position.Left, id: 'system', style: { top: '33%' } },
      { type: 'target', position: Position.Left, id: 'prompt', style: { top: '66%' } },
      { type: 'source', position: Position.Right, id: 'response' }
    ],
    render: () => (
      <>
        <p className="llm-description">
          Large language model node. Connect a system prompt and user prompt to generate a response.
        </p>
        <div className="llm-handle-labels">
          <span className="llm-handle-label">system</span>
          <span className="llm-handle-label">prompt</span>
        </div>
      </>
    )
  },

  customOutput: {
    label: 'Output',
    handles: [{ type: 'target', position: Position.Left, id: 'value' }],
    render: ({ id, data, updateNodeField }) => (
      <>
        <div className="node-field">
          <span className="node-field-label">Name</span>
          <input
            className="node-input"
            type="text"
            value={data.outputName || id.replace('customOutput-', 'output_')}
            onChange={(e) => updateNodeField(id, 'outputName', e.target.value)}
          />
        </div>
        <div className="node-field">
          <span className="node-field-label">Type</span>
          <select
            className="node-select"
            value={data.outputType || 'Text'}
            onChange={(e) => updateNodeField(id, 'outputType', e.target.value)}
          >
            <option value="Text">Text</option>
            <option value="Image">Image</option>
          </select>
        </div>
      </>
    )
  },

  text: {
    label: 'Text',
    handles: [{ type: 'source', position: Position.Right, id: 'output' }],
    render: ({ id, data, updateNodeField }) => (
      <div className="node-field">
        <span className="node-field-label">Content</span>
        <input
          className="node-input"
          type="text"
          placeholder="{{input}}"
          value={data.text || ''}
          onChange={(e) => updateNodeField(id, 'text', e.target.value)}
        />
      </div>
    )
  },

  note: {
    label: 'Note',
    handles: [],
    render: ({ id, data, updateNodeField }) => (
      <div className="node-field">
        <span className="node-field-label">Annotation</span>
        <textarea
          className="node-textarea"
          placeholder="Enter your notes here…"
          value={data.noteText || ''}
          onChange={(e) => updateNodeField(id, 'noteText', e.target.value)}
        />
      </div>
    )
  },

  fileUpload: {
    label: 'File Upload',
    handles: [{ type: 'source', position: Position.Right, id: 'file' }],
    render: ({ id, data, updateNodeField }) => (
      <div className="node-file-upload">
        <span className="node-field-label">Select File</span>
        <label className="node-file-btn">
          <span>📎 Choose file…</span>
          <input
            type="file"
            onChange={(e) => updateNodeField(id, 'fileName', e.target.files[0]?.name || '')}
          />
        </label>
        {data.fileName && (
          <div className="node-file-name">{data.fileName}</div>
        )}
      </div>
    )
  },

  condition: {
    label: 'Condition (If/Else)',
    handles: [
      { type: 'target', position: Position.Left, id: 'input' },
      { type: 'source', position: Position.Right, id: 'true',  style: { top: '30%' } },
      { type: 'source', position: Position.Right, id: 'false', style: { top: '70%' } }
    ],
    render: ({ id, data, updateNodeField }) => (
      <>
        <div className="node-field">
          <span className="node-field-label">Condition</span>
          <input
            className="node-input"
            type="text"
            placeholder="e.g. x > 10"
            value={data.condition || ''}
            onChange={(e) => updateNodeField(id, 'condition', e.target.value)}
          />
        </div>
        <div className="condition-outputs">
          <span className="condition-tag true">✓ True</span>
          <span className="condition-tag false">✗ False</span>
        </div>
      </>
    )
  },

  integration: {
    label: 'Integration',
    handles: [
      { type: 'target', position: Position.Left,  id: 'input'  },
      { type: 'source', position: Position.Right, id: 'output' }
    ],
    render: ({ id, data, updateNodeField }) => (
      <div className="node-field">
        <span className="node-field-label">Service</span>
        <select
          className="node-select"
          value={data.service || 'GitHub'}
          onChange={(e) => updateNodeField(id, 'service', e.target.value)}
        >
          <option value="GitHub">GitHub</option>
          <option value="Slack">Slack</option>
          <option value="Jira">Jira</option>
          <option value="Notion">Notion</option>
          <option value="Stripe">Stripe</option>
        </select>
      </div>
    )
  },

  delay: {
    label: 'Delay',
    handles: [
      { type: 'target', position: Position.Left,  id: 'input'  },
      { type: 'source', position: Position.Right, id: 'output' }
    ],
    render: ({ id, data, updateNodeField }) => (
      <div className="node-field">
        <span className="node-field-label">Wait Time (ms)</span>
        <input
          className="node-input"
          type="number"
          min="0"
          step="100"
          value={data.delayTime ?? 1000}
          onChange={(e) => updateNodeField(id, 'delayTime', parseInt(e.target.value))}
        />
      </div>
    )
  }
};
