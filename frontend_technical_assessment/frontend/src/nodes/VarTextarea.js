// src/nodes/VarTextarea.js
// Reusable auto-sizing textarea with a {{ variable }} dropdown that
// lists all pipeline nodes as pickable sources.
// ---------------------------------------------------------------
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useStore } from '../store';

// Labels shown in the dropdown per node type — static, defined at module level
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
  customInput: '#6366f1',
  llm: '#a855f7',
  customOutput: '#22c55e',
  text: '#38bdf8',
  note: '#f59e0b',
  fileUpload: '#14b8a6',
  condition: '#f97316',
  integration: '#ec4899',
  delay: '#84cc16',
};

// Helper — returns the human-readable name of a node
function nodeLabel(node) {
  const d = node.data || {};
  return d.inputName || d.outputName || node.id;
}

/**
 * Props:
 *   value       {string}   controlled text value
 *   onChange    {Function} called with new string value
 *   placeholder {string}
 *   excludeId   {string}   node id to exclude from dropdown (the host node)
 *   minHeight   {number}   minimum height in px  (default 40)
 *   className   {string}   extra class on the wrapper element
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

  const [ddOpen,   setDdOpen]   = useState(false);
  const [ddFilter, setDdFilter] = useState(''); // chars typed after {{
  const [caretPos, setCaretPos] = useState(0);  // caret offset when {{ opened

  // ── Auto-size: sync ghost div content with textarea value ──────────────
  // Only re-run when `value` changes, not on every render.
  useEffect(() => {
    const ghost = ghostRef.current;
    if (!ghost) return;
    // Zero-width space forces the last empty line to have height
    ghost.textContent = (value || '') + '\u200b';
  }, [value]);

  // ── Detect {{ trigger on keyup ─────────────────────────────────────────
  const handleKeyUp = useCallback((e) => {
    const ta     = e.target;
    const pos    = ta.selectionStart;
    const before = ta.value.slice(0, pos);

    const lastOpen  = before.lastIndexOf('{{');
    const lastClose = before.lastIndexOf('}}');

    if (lastOpen !== -1 && lastOpen > lastClose) {
      setDdFilter(before.slice(lastOpen + 2).toLowerCase());
      setCaretPos(lastOpen);
      setDdOpen(true);
    } else {
      setDdOpen(false);
    }
  }, []); // no deps — reads only from event target

  // ── Insert chosen node reference into text ─────────────────────────────
  const pickNode = useCallback(
    (node) => {
      const ta      = textareaRef.current;
      const before  = value.slice(0, caretPos);
      const after   = value.slice(ta ? ta.selectionStart : caretPos);
      const varName = nodeLabel(node);
      const newVal  = `${before}{{${varName}}}${after}`;

      onChange(newVal);
      setDdOpen(false);

      // Restore caret after the inserted variable
      setTimeout(() => {
        if (ta) {
          const newCaret = before.length + varName.length + 4; // {{ + }} = 4 chars
          ta.focus();
          ta.setSelectionRange(newCaret, newCaret);
        }
      }, 0);
    },
    [value, caretPos, onChange]
  );

  // ── Close dropdown on outside mousedown ───────────────────────────────
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDdOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // ── Memoize filtered node list — only recalculate when relevant inputs change
  const filteredNodes = useMemo(
    () =>
      allNodes.filter((n) => {
        if (n.id === excludeId) return false;
        const label = nodeLabel(n).toLowerCase();
        return (
          label.includes(ddFilter) ||
          (TYPE_LABELS[n.type] || '').toLowerCase().includes(ddFilter)
        );
      }),
    [allNodes, excludeId, ddFilter]
  );

  // ── Shared style applied to both ghost div and textarea ───────────────
  // Memoized — only changes when minHeight prop changes
  const sharedStyle = useMemo(
    () => ({
      fontFamily: 'var(--font-sans)',
      fontSize: '12px',
      lineHeight: '1.6',
      padding: '6px 8px',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      boxSizing: 'border-box',
      border: '1px solid transparent',
      minHeight: `${minHeight}px`,
    }),
    [minHeight]
  );

  const handleChange = useCallback(
    (e) => onChange(e.target.value),
    [onChange]
  );

  return (
    <div
      className={`var-textarea-root ${className}`.trim()}
      style={{ position: 'relative' }}
    >
      {/* Ghost div — invisible, drives the auto-size height */}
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
        onChange={handleChange}
        onKeyUp={handleKeyUp}
        placeholder={placeholder}
        spellCheck={false}
        style={sharedStyle}
      />

      {/* {{ Variable picker dropdown */}
      {ddOpen && (
        <div
          ref={dropdownRef}
          className="var-dropdown"
          onMouseDown={(e) => e.preventDefault()} // prevent textarea from losing focus
        >
          {filteredNodes.length === 0 ? (
            <div className="var-dropdown-empty">No nodes found</div>
          ) : (
            filteredNodes.map((node) => {
              const color = TYPE_COLORS[node.type] || '#6366f1';
              return (
                <button
                  key={node.id}
                  type="button"
                  className="var-dropdown-item"
                  onClick={() => pickNode(node)}
                >
                  <span
                    className="var-dropdown-badge"
                    style={{
                      background: `${color}22`,
                      color,
                      borderColor: `${color}44`,
                    }}
                  >
                    {TYPE_LABELS[node.type] || node.type}
                  </span>
                  <span className="var-dropdown-name">{nodeLabel(node)}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
