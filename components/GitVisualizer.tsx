import React from 'react';
import ReactFlow, { Background, Controls, MiniMap, type Node, type Edge } from 'reactflow';
import CommitNode from './CustomNodes/CommitNode';
import TreeNode from './CustomNodes/TreeNode';
import BlobNode from './CustomNodes/BlobNode';
import RefNode from './CustomNodes/RefNode';


interface GitVisualizerProps {
  nodes: Node[];
  edges: Edge[];
}

const nodeTypes = {
  commitNode: CommitNode,
  treeNode: TreeNode,
  blobNode: BlobNode,
  refNode: RefNode,
};

const GitVisualizer: React.FC<GitVisualizerProps> = ({ nodes, edges }) => {
  return (
    <div className="h-full w-full bg-gray-800 rounded-lg shadow-inner">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        nodesDraggable={true}
        className="git-visualizer"
        minZoom={0.1}
      >
        <Background color="#4a5568" gap={16} />
        <Controls />
        <MiniMap nodeStrokeWidth={3} pannable zoomable />
      </ReactFlow>
    </div>
  );
};

export default GitVisualizer;
