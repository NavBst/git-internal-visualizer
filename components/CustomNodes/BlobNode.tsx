import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

const BlobNode: React.FC<NodeProps<{ hash: string; content: string }>> = ({ data }) => {
  return (
    <div className="bg-amber-800 border-2 border-amber-600 rounded-lg shadow-lg text-white w-44 font-mono">
      <div className="bg-amber-900 px-3 py-1 rounded-t-md">
        <strong className="text-sm">BLOB</strong>
      </div>
      <div className="p-3 space-y-2">
        <div className="text-xs text-amber-300">
          {data.hash}
        </div>
        <div className="text-sm bg-gray-900/50 p-2 rounded whitespace-pre-wrap break-words">
          <p className="italic">"{data.content.substring(0, 50)}{data.content.length > 50 ? '...' : ''}"</p>
        </div>
      </div>
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
    </div>
  );
};

export default React.memo(BlobNode);