import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

const CommitNode: React.FC<NodeProps<{ hash: string; message: string; isMerge?: boolean }>> = ({ data }) => {
  const isMerge = data.isMerge || false;
  
  const baseBg = isMerge ? 'bg-purple-800' : 'bg-sky-800';
  const baseBorder = isMerge ? 'border-purple-600' : 'border-sky-600';
  const headerBg = isMerge ? 'bg-purple-900' : 'bg-sky-900';
  const hashText = isMerge ? 'text-purple-300' : 'text-sky-300';
  const title = isMerge ? 'MERGE COMMIT' : 'COMMIT';

  return (
    <div className={`${baseBg} border-2 ${baseBorder} rounded-lg shadow-lg text-white w-48 font-mono`}>
      <div className={`${headerBg} px-3 py-1 rounded-t-md`}>
        <strong className="text-sm">{title}</strong>
      </div>
      <div className="p-3 space-y-2">
        <div className={`text-xs ${hashText}`}>
          {data.hash}
        </div>
        <div className="text-sm bg-gray-900/50 p-2 rounded">
          <p className="italic">"{data.message}"</p>
        </div>
      </div>
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400" />
    </div>
  );
};

export default React.memo(CommitNode);
