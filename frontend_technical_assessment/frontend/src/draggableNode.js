// draggableNode.js

export const DraggableNode = ({ type, label, icon }) => {
  const onDragStart = (event, nodeType) => {
    const appData = { nodeType };
    event.dataTransfer.setData('application/reactflow', JSON.stringify(appData));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className="node-chip"
      data-type={type}
      onDragStart={(event) => onDragStart(event, type)}
      draggable
      title={`Drag to add ${label} node`}
    >
      <div className="node-chip-icon">{icon || label[0]}</div>
      <span className="node-chip-label">{label}</span>
    </div>
  );
};