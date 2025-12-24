import React from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import type { TreeEntry } from '../../types';

const TreeNode: React.FC<NodeProps<{ hash: string; entries: { [name: string]: TreeEntry } }>> = ({ data }) => {
  return (
    <div className="bg-teal-800 border-2 border-teal-600 rounded-lg shadow-lg text-white w-44 font-mono">
      <div className="bg-teal-900 px-3 py-1 rounded-t-md">
        <strong className="text-sm">TREE</strong>
      </div>
      <div className="p-3 space-y-2">
        <div className="text-xs text-teal-300">
          {data.hash}
        </div>
        <div className="text-sm bg-gray-900/50 p-2 rounded">
          {/* FIX: Explicitly type 'entry' as TreeEntry to fix type inference issue. */}
          {Object.values(data.entries).map((entry: TreeEntry) => (
            <div key={entry.hash} className="truncate">
                <span className="text-teal-400 font-semibold">{entry.type === 'blob' ? 'B' : 'T'}:</span> {entry.name}
            </div>
          ))}
        </div>
      </div>
      <Handle type="target" position={Position.Top} className="!bg-gray-400" />
      <Handle type="source" position={Position.Bottom} className="!bg-gray-400" />
    </div>
  );
};

export default React.memo(TreeNode);