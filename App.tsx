import React, { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import GitVisualizer from './components/GitVisualizer';
import { gitService } from './services/gitService';
import type { FlowData } from './types';

function App() {
  const [flowData, setFlowData] = useState<FlowData>({ nodes: [], edges: [] });
  const [fileContent, setFileContent] = useState('Hello, Git!');
  const [commitMessage, setCommitMessage] = useState('Initial commit');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [branches, setBranches] = useState(['main']);
  const [currentBranch, setCurrentBranch] = useState('main');
  const [newBranchName, setNewBranchName] = useState('');
  const [mergeSourceBranch, setMergeSourceBranch] = useState('');

  useEffect(() => {
    // Initialize state on first load
    handleReset();
  }, []);

  const updateState = (newFlowData: FlowData) => {
    setFlowData(newFlowData);
    const { branches: newBranches, currentBranch: newCurrentBranch } = gitService.getState();
    setBranches(newBranches);
    setCurrentBranch(newCurrentBranch);
    // Update merge source if it's no longer valid
    if (!newBranches.includes(mergeSourceBranch) && newBranches.length > 1) {
      setMergeSourceBranch(newBranches.find(b => b !== newCurrentBranch) || '');
    } else if (newBranches.length <= 1) {
      setMergeSourceBranch('');
    }
  }
  
  const handleReset = () => {
    const newFlowData = gitService.getInitialState();
    updateState(newFlowData);
    setFileContent('Hello, Git!');
    setCommitMessage('Initial commit');
    setNewBranchName('');
    setError(null);
  }

  const handleCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMessage.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      await new Promise(res => setTimeout(res, 300));
      const newFlowData = gitService.createCommit(fileContent, commitMessage);
      updateState(newFlowData);
      setCommitMessage('');
    } catch (err) {
      setError('Failed to create commit.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    setError(null);
    try {
        const newFlowData = gitService.createBranch(newBranchName);
        updateState(newFlowData);
        if(!mergeSourceBranch) {
            setMergeSourceBranch(currentBranch);
        }
        setNewBranchName('');
    } catch (err: any) {
        setError(err.message || 'Failed to create branch');
    }
  };

  const handleCheckout = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setError(null);
    try {
        const branchToCheckout = e.target.value;
        const newFlowData = gitService.checkout(branchToCheckout);
        updateState(newFlowData);
        // Sensible default for merge source
        if(mergeSourceBranch === branchToCheckout) {
            setMergeSourceBranch(branches.find(b => b !== branchToCheckout) || '');
        }
    } catch(err: any) {
        setError(err.message || 'Failed to checkout branch');
    }
  }
  
  const handleMerge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mergeSourceBranch || isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
        await new Promise(res => setTimeout(res, 300));
        const newFlowData = gitService.merge(mergeSourceBranch);
        updateState(newFlowData);
    } catch(err: any) {
        setError(err.message || 'Failed to merge branch');
    } finally {
        setIsLoading(false);
    }
  }

  const otherBranches = branches.filter(b => b !== currentBranch);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col p-4 lg:flex-row lg:space-x-4">
      <div className="lg:w-1/3 xl:w-1/4 flex-shrink-0 bg-gray-800 p-6 rounded-lg shadow-2xl mb-4 lg:mb-0 space-y-8 overflow-y-auto">
        <header>
          <h1 className="text-3xl font-bold text-white">Git Internals Visualizer</h1>
          <p className="text-gray-400 mt-2">
            See Git's Directed Acyclic Graph (DAG) change as you commit, branch, and merge.
          </p>
        </header>

        {/* Actions Section */}
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Actions</h2>
            <form onSubmit={handleMerge} className="space-y-4 p-4 bg-gray-900/50 rounded-lg">
                <div className="flex items-end space-x-2">
                    <div className="flex-grow">
                        <label htmlFor="merge-select" className="block text-sm font-medium text-gray-300 mb-2">
                           Merge branch
                        </label>
                        <select id="merge-select" value={mergeSourceBranch} onChange={(e) => setMergeSourceBranch(e.target.value)} disabled={otherBranches.length === 0} className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm p-3 text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition disabled:opacity-50">
                            {otherBranches.length > 0 ? (
                                otherBranches.map(branch => (
                                    <option key={branch} value={branch}>{branch}</option>
                                ))
                            ) : (
                                <option>No other branches</option>
                            )}
                        </select>
                    </div>
                     <div className="text-gray-400 pb-3">into</div>
                    <div className="flex-grow">
                         <label className="block text-sm font-medium text-gray-300 mb-2">
                            Current branch
                        </label>
                        <input type="text" readOnly value={currentBranch} className="w-full bg-gray-700/50 border border-gray-600 rounded-md p-3 text-gray-400" />
                    </div>
                </div>
                <button type="submit" className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white font-medium disabled:bg-gray-500 disabled:cursor-not-allowed" disabled={otherBranches.length === 0 || isLoading}>
                    Merge
                </button>
            </form>
            <button onClick={handleReset} className="w-full px-4 py-2 bg-red-800 hover:bg-red-700 rounded-md text-white font-medium">
                Reset Repository
            </button>
        </div>

        <hr className="border-gray-600" />

        {/* Branching Section */}
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Branches</h2>
            <div>
                <label htmlFor="branch-select" className="block text-sm font-medium text-gray-300 mb-2">
                    Current Branch (HEAD)
                </label>
                <select id="branch-select" value={currentBranch} onChange={handleCheckout} className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition">
                    {branches.map(branch => (
                        <option key={branch} value={branch}>{branch}</option>
                    ))}
                </select>
            </div>
             <form onSubmit={handleCreateBranch} className="flex space-x-2">
                <input 
                    type="text"
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    placeholder="New branch name"
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-md shadow-sm p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-medium disabled:bg-gray-500" disabled={!newBranchName.trim()}>
                    Create Branch
                </button>
            </form>
        </div>
        
        <hr className="border-gray-600" />
        
         {/* Commit Section */}
        <form onSubmit={handleCommit} className="space-y-6">
           <div>
              <label htmlFor="fileContent" className="block text-sm font-medium text-gray-300 mb-2">
                File Content (`file.txt`)
              </label>
              <textarea
                id="fileContent"
                rows={4}
                className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm p-3 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                value={fileContent}
                onChange={(e) => setFileContent(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="commitMessage" className="block text-sm font-medium text-gray-300 mb-2">
                Commit Message
              </label>
              <input
                type="text"
                id="commitMessage"
                className="w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm p-3 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="e.g., Add new feature"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !commitMessage.trim()}
              className="w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
            >
               {isLoading ? '...' : `Commit to ${currentBranch}`}
            </button>
        </form>

        {error && <p className="text-red-400 mt-4 text-center bg-red-900/50 p-3 rounded-md">{error}</p>}
      </div>

      <main className="flex-1 min-h-[60vh] lg:min-h-0">
        <GitVisualizer nodes={flowData.nodes} edges={flowData.edges} />
      </main>
    </div>
  );
}

export default App;
