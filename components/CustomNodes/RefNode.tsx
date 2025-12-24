import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

const RefNode: React.FC<NodeProps<{ label: string, isHead?: boolean }>> = ({ data }) => {
  const bgColor = data.isHead ? 'bg-rose-600' : 'bg-violet-600';
  const borderColor = data.isHead ? 'border-rose-400' : 'border-violet-400';

  return (
    <div className={`${bgColor} ${borderColor} border-2 rounded-md px-3 py-1 text-white text-sm font-bold shadow-md`}>
      {data.label}
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400" />
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
    </div>
  );
};

export default React.memo(RefNode);