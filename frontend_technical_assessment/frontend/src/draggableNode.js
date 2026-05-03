// draggableNode.js
import { useCallback } from 'react';

export const DraggableNode = ({ type, label, icon }) => {
  // Stable reference — doesn't depend on any changing state
  const onDragStart = useCallback(
    (event) => {
      event.dataTransfer.setData(
        'application/reactflow',
        JSON.stringify({ nodeType: type })
      );
      event.dataTransfer.effectAllowed = 'move';
    },
    [type]
  );

  return (
    <div
      className="node-chip"
      data-type={type}
      onDragStart={onDragStart}
      draggable
      role="button"
      tabIndex={0}
      aria-label={`Drag to add ${label} node`}
      title={`Drag to add ${label} node`}
    >
      <div className="node-chip-icon">{icon || label[0]}</div>
      <span className="node-chip-label">{label}</span>
    </div>
  );
};