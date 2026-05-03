// ui.js
// Displays the drag-and-drop UI
// --------------------------------------------------

import { useState, useRef, useCallback } from 'react';
import ReactFlow, { Controls, Background, MiniMap, BackgroundVariant } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { BaseNode } from './nodes/BaseNode';
import { TextNode } from './nodes/TextNode';
import { LLMNode } from './nodes/LLMNode';
import { nodeConfig } from './nodes/nodeConfig';

import 'reactflow/dist/style.css';

const proOptions = { hideAttribution: true };

// Dynamically generate nodeTypes from config
// 'text' and 'llm' use their own rich components
const nodeTypes = Object.keys(nodeConfig).reduce((acc, type) => {
  if (type === 'text') acc[type] = TextNode;
  else if (type === 'llm') acc[type] = LLMNode;
  else acc[type] = BaseNode;
  return acc;
}, {});

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
});

export const PipelineUI = () => {
    const reactFlowWrapper = useRef(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const {
      nodes,
      edges,
      getNodeID,
      addNode,
      onNodesChange,
      onEdgesChange,
      onConnect
    } = useStore(selector, shallow);

    const getInitNodeData = (nodeID, type) => {
      let nodeData = { id: nodeID, nodeType: `${type}` };
      return nodeData;
    }

    const onDrop = useCallback(
        (event) => {
          event.preventDefault();
    
          const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
          if (event?.dataTransfer?.getData('application/reactflow')) {
            const appData = JSON.parse(event.dataTransfer.getData('application/reactflow'));
            const type = appData?.nodeType;
      
            if (typeof type === 'undefined' || !type) return;
      
            const position = reactFlowInstance.project({
              x: event.clientX - reactFlowBounds.left,
              y: event.clientY - reactFlowBounds.top,
            });

            const nodeID = getNodeID(type);
            const newNode = {
              id: nodeID,
              type,
              position,
              data: getInitNodeData(nodeID, type),
            };
      
            addNode(newNode);
          }
        },
        [reactFlowInstance, getNodeID, addNode]
    );

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    return (
        <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onInit={setReactFlowInstance}
                nodeTypes={nodeTypes}
                proOptions={proOptions}
                snapGrid={[16, 16]}
                snapToGrid
                connectionLineType='smoothstep'
                defaultEdgeOptions={{
                  type: 'smoothstep',
                  animated: true,
                  style: { stroke: 'rgba(255,255,255,0.18)', strokeWidth: 1.5 }
                }}
                fitView
            >
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={24}
                  size={1.2}
                  color="rgba(255,255,255,0.08)"
                />
                <Controls />
                <MiniMap
                  nodeColor={(node) => {
                    const colors = {
                      customInput: '#6366f1', llm: '#a855f7', customOutput: '#22c55e',
                      text: '#38bdf8', note: '#f59e0b', fileUpload: '#14b8a6',
                      condition: '#f97316', integration: '#ec4899', delay: '#84cc16',
                    };
                    return colors[node.type] || '#94a3b8';
                  }}
                  maskColor="rgba(10,11,13,0.6)"
                />
            </ReactFlow>
        </div>
    )
}
