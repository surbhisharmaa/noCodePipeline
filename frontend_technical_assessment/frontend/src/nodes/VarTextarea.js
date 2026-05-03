// src/nodes/VarTextarea.js
// Reusable auto-sizing textarea that shows a {{ variable }} dropdown
// listing all nodes in the pipeline as pickable sources.
// ---------------------------------------------------------------
import { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '../store';

// Labels shown in the dropdown per node type
const TYPE_LABELS = {
  customInput: 'Input',
  customOutput: 'Output',
  llm: 'LLM',
  text: 'Text',
  note: 'Note',
  fileUpload: 'File',
  condition: 'Condition',
  integration: 'Integration',
  delay: 'Delay',
};

const TYPE_COLORS = {
  customInput: '#6366f1', llm: '#a855f7', customOutput: '#22c55e',
  text: '#38bdf8', note: '#f59e0b', fileUpload: '#14b8a6',
  condition: '#f97316', integration: '#ec4899', delay: '#84cc16',
};

// ── helpers ──────────────────────────────────────────────────────────────
// Returns the display name of a node
function nodeLabel(node) {
  const d = node.data || {};
  return d.inputName || d.outputName || node.id;
}

/**
 * Props
 *  value         string     current text
 *  onChange      (val) =>   called with new string
 *  placeholder   string
 *  excludeId     string     node id to exclude from dropdown (self)
 *  minHeight     number     px
 *  className     string     extra class on the wrapper
 */
export const VarTextarea = ({
  value,
  onChange,
  placeholder,
  excludeId,
  minHeight = 40,
  className = '',
}) => {
  const allNodes = useStore((s) => s.nodes);

  const textareaRef = useRef(null);
  const ghostRef    = useRef(null);
  const dropdownRef = useRef(null);

  // Dropdown state
  const [ddOpen,    setDdOpen]    = useState(false);
  const [ddFilter,  setDdFilter]  = useState('');   // chars after {{
  const [caretPos,  setCaretPos]  = useState(0);    // caret when {{ triggered

  // ── auto-size via ghost div ──────────────────────────────────────────
  useEffect(() => {
    const ghost = ghostRef.current;
    const ta    = textareaRef.current;
    if (!ghost || !ta) return;
    ghost.textContent = (value || '') + '\u200b';
  });

  // ── detect {{ on keyup ───────────────────────────────────────────────
  const handleKeyUp = useCallback((e) => {
    const ta  = e.target;
    const pos = ta.selectionStart;
    const before = ta.value.slice(0, pos);

    // Find the last {{ that hasn't been closed yet
    const lastOpen  = before.lastIndexOf('{{');
    const lastClose = before.lastIndexOf('}}');

    if (lastOpen !== -1 && lastOpen > lastClose) {
      const fragment = before.slice(lastOpen + 2); // text after {{
      setDdFilter(fragment.toLowerCase());
      setCaretPos(lastOpen);
      setDdOpen(true);
    } else {
      setDdOpen(false);
    }
  }, []);

  // ── pick a node from dropdown ────────────────────────────────────────
  const pickNode = useCallback((node) => {
    const ta    = textareaRef.current;
    const before = value.slice(0, caretPos);          // up to the {{
    const after  = value.slice(ta ? ta.selectionStart : caretPos); // rest
    const varName = nodeLabel(node);
    const newVal  = `${before}{{${varName}}}${after}`;
    onChange(newVal);
    setDdOpen(false);
    // Restore focus
    setTimeout(() => {
      if (ta) {
        const newCaret = before.length + varName.length + 4; // {{ }} = 4
        ta.focus();
        ta.setSelectionRange(newCaret, newCaret);
      }
    }, 0);
  }, [value, caretPos, onChange]);

  // ── close dropdown on outside click ─────────────────────────────────
  useEffect(() => {
    const onDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDdOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // ── filtered node list ───────────────────────────────────────────────
  const filteredNodes = allNodes.filter((n) => {
    if (n.id === excludeId) return false;
    const label = nodeLabel(n).toLowerCase();
    return label.includes(ddFilter) || (TYPE_LABELS[n.type] || '').toLowerCase().includes(ddFilter);
  });

  const sharedStyle = {
    fontFamily: 'var(--font-sans)',
    fontSize: '12px',
    lineHeight: '1.6',
    padding: '6px 8px',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    boxSizing: 'border-box',
    border: '1px solid transparent',
    minHeight: `${minHeight}px`,
  };

  return (
    <div className={`var-textarea-root ${className}`} style={{ position: 'relative' }}>
      {/* Ghost div drives sizing */}
      <div
        ref={ghostRef}
        className="text-node-ghost"
        aria-hidden="true"
        style={sharedStyle}
      />
      <textarea
        ref={textareaRef}
        className="node-textarea text-node-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyUp={handleKeyUp}
        placeholder={placeholder}
        spellCheck={false}
        style={sharedStyle}
      />

      {/* {{ Dropdown */}
      {ddOpen && (
        <div
          ref={dropdownRef}
          className="var-dropdown"
          onMouseDown={(e) => e.preventDefault()} // prevent textarea blur
        >
          {filteredNodes.length === 0 ? (
            <div className="var-dropdown-empty">No nodes found</div>
          ) : (
            filteredNodes.map((node) => (
              <button
                key={node.id}
                className="var-dropdown-item"
                onClick={() => pickNode(node)}
              >
                <span
                  className="var-dropdown-badge"
                  style={{ background: `${TYPE_COLORS[node.type] || '#6366f1'}22`,
                           color: TYPE_COLORS[node.type] || '#6366f1',
                           borderColor: `${TYPE_COLORS[node.type] || '#6366f1'}44` }}
                >
                  {TYPE_LABELS[node.type] || node.type}
                </span>
                <span className="var-dropdown-name">{nodeLabel(node)}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
