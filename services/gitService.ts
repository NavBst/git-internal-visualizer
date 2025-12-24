import SHA1 from 'crypto-js/sha1';
import type { Node, Edge, MarkerType } from 'reactflow';
import type { GitObject, Blob, Tree, Commit, TreeEntry, FlowData } from '../types';
import { GitObjectType } from '../types';

// In-memory store for our Git objects and references
let gitObjects: { [hash: string]: GitObject } = {};
let refs: { [name: string]: string } = { 'main': '' };
let HEAD: string = 'main'; // HEAD now points to a branch name

// --- Git Object Classes ---
class BlobImpl implements Blob {
  public type = GitObjectType.Blob as const;
  public hash: string;

  constructor(public content: string) {
    this.hash = this.calculateHash();
  }

  private calculateHash(): string {
    const header = `blob ${this.content.length}\0`;
    return SHA1(header + this.content).toString();
  }
}

class TreeImpl implements Tree {
  public type = GitObjectType.Tree as const;
  public hash: string;

  constructor(public entries: { [name: string]: TreeEntry }) {
    this.hash = this.calculateHash();
  }

  private calculateHash(): string {
    const entryStrings = Object.keys(this.entries)
      .sort()
      .map(name => {
        const entry = this.entries[name];
        // Note: Real git stores binary SHA1, we use hex strings
        return `${entry.hash} ${name}`;
      })
      .join('\n');
    const header = `tree ${entryStrings.length}\0`;
    return SHA1(header + entryStrings).toString();
  }
}

class CommitImpl implements Commit {
  public type = GitObjectType.Commit as const;
  public hash: string;

  constructor(
    public tree: string,
    public parents: string[],
    public author: string,
    public message: string
  ) {
    this.hash = this.calculateHash();
  }

  private calculateHash(): string {
    let content = `tree ${this.tree}\n`;
    this.parents.forEach(parent => {
      content += `parent ${parent}\n`;
    });
    content += `author ${this.author}\n\n${this.message}`;
    const header = `commit ${content.length}\0`;
    return SHA1(header + content).toString();
  }
}


// --- New Graph Transformation Logic ---

const HORIZONTAL_BRANCH_SPACING = 400; 
const VERTICAL_COMMIT_SPACING = 180;
const OBJECT_X_OFFSET = 200;
// Vertical offsets for tree/blob relative to their parent commit's y position
const TREE_Y_OFFSET = 0;
const BLOB_Y_OFFSET = 130; 


function calculateAllCommitDepths(objects: { [hash: string]: GitObject }): Map<string, number> {
    const depths = new Map<string, number>();
    const memo = new Map<string, number>();

    function getDepth(commitHash: string): number {
        if (!commitHash || !objects[commitHash]) {
            return -1;
        }
        if (memo.has(commitHash)) {
            return memo.get(commitHash)!;
        }
        const commit = objects[commitHash] as Commit;
        if (commit.type !== GitObjectType.Commit) {
            return -1;
        }

        if (commit.parents.length === 0) {
            memo.set(commitHash, 0);
            return 0;
        }

        const parentDepths = commit.parents.map(pHash => getDepth(pHash));
        const maxParentDepth = Math.max(...parentDepths);
        const depth = maxParentDepth + 1;
        
        memo.set(commitHash, depth);
        return depth;
    }

    Object.values(objects).forEach(obj => {
        if (obj.type === GitObjectType.Commit) {
            depths.set(obj.hash, getDepth(obj.hash));
        }
    });

    return depths;
}


function transformToFlowData(): FlowData {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    if (Object.keys(gitObjects).length === 0) {
        return { nodes, edges };
    }
    
    const commitDepths = calculateAllCommitDepths(gitObjects);

    // Assign lanes (x-axis) to branches in a deterministic order
    const branchLanes = new Map<string, number>();
    const sortedBranchNames = Object.keys(refs).sort();
    sortedBranchNames.forEach((branchName, index) => {
        branchLanes.set(branchName, index);
    });

    // Assign a lane to each commit. A commit gets the lane of the first branch 
    const commitLanes = new Map<string, number>();
    
    // Breadth-first search from each branch head to assign lanes
    sortedBranchNames.forEach(branchName => {
        const queue: string[] = [];
        const branchHead = refs[branchName];
        if (branchHead) {
            queue.push(branchHead);
        }
        
        const visited = new Set<string>();

        while(queue.length > 0) {
            const currentHash = queue.shift()!;
            if (visited.has(currentHash)) continue;
            visited.add(currentHash);

            if (!commitLanes.has(currentHash)) {
                commitLanes.set(currentHash, branchLanes.get(branchName)!);
            }
            
            const commit = gitObjects[currentHash] as Commit;
            if (commit && commit.parents) {
                commit.parents.forEach(p => queue.push(p));
            }
        }
    });


    const commitPositions = new Map<string, {x: number, y: number}>();

    Object.values(gitObjects).forEach(obj => {
        const shortHash = obj.hash.substring(0, 7);
        if (obj.type === GitObjectType.Commit) {
            const depth = commitDepths.get(obj.hash) ?? 0;
            const lane = commitLanes.get(obj.hash) ?? 0;
            
            const pos = {
                x: lane * HORIZONTAL_BRANCH_SPACING,
                y: depth * VERTICAL_COMMIT_SPACING,
            };
            commitPositions.set(obj.hash, pos);

            nodes.push({
                id: obj.hash,
                type: 'commitNode',
                position: pos,
                data: { 
                    hash: shortHash, 
                    message: obj.message,
                    isMerge: obj.parents.length > 1,
                },
            });
            edges.push({ id: `e-${obj.hash}-${obj.tree}`, source: obj.hash, target: obj.tree, type: 'smoothstep' });
            obj.parents.forEach(parentHash => {
                edges.push({ 
                    id: `e-${obj.hash}-${parentHash}`, 
                    source: obj.hash, 
                    target: parentHash, 
                    type: 'bezier', 
                    markerEnd: { type: 'arrowclosed' as MarkerType }
                });
            });
        }
    });

    // Place Tree and Blob objects relative to their commits
    Object.values(gitObjects).forEach(obj => {
        const shortHash = obj.hash.substring(0, 7);
         if (obj.type === GitObjectType.Tree) {
             const parentCommit = Object.values(gitObjects).find(o => o.type === GitObjectType.Commit && o.tree === obj.hash) as Commit;
             const commitPos = commitPositions.get(parentCommit?.hash) || { x: 0, y: 0 };
            nodes.push({
                id: obj.hash,
                type: 'treeNode',
                position: { x: commitPos.x + OBJECT_X_OFFSET, y: commitPos.y + TREE_Y_OFFSET },
                data: { hash: shortHash, entries: obj.entries },
            });
            Object.values(obj.entries).forEach(entry => {
                edges.push({ id: `e-${obj.hash}-${entry.hash}`, source: obj.hash, target: entry.hash, label: entry.name });
            });
        } else if (obj.type === GitObjectType.Blob) {
             const parentTree = Object.values(gitObjects).find(o => o.type === GitObjectType.Tree && Object.values(o.entries).some(e => e.hash === obj.hash)) as Tree;
             const parentCommit = Object.values(gitObjects).find(o => o.type === GitObjectType.Commit && o.tree === parentTree?.hash) as Commit;
             const commitPos = commitPositions.get(parentCommit?.hash) || { x: 0, y: 0 };
            nodes.push({
                id: obj.hash,
                type: 'blobNode',
                position: { x: commitPos.x + OBJECT_X_OFFSET, y: commitPos.y + BLOB_Y_OFFSET },
                data: { hash: shortHash, content: obj.content },
            });
        }
    });
    
    // Add refs and HEAD nodes
    const headCommitHash = refs[HEAD];
    if (headCommitHash) {
        
        Object.entries(refs).forEach(([name, commitHash]) => {
            if (!commitHash) return;
            const commitPos = commitPositions.get(commitHash) || {x: 0, y: 0};
             nodes.push({
                id: `ref-${name}`,
                type: 'refNode',
                position: { x: commitPos.x, y: commitPos.y - 60 },
                data: { label: name },
                draggable: false,
            });
            edges.push({ id: `e-ref-${name}-commit`, source: `ref-${name}`, target: commitHash, type: 'straight' });
        });
        
        const refPos = nodes.find(n => n.id === `ref-${HEAD}`)?.position || {x: 0, y: 0};

        nodes.push({
            id: 'HEAD',
            type: 'refNode',
            position: { x: refPos.x, y: refPos.y - 35 },
            data: { label: 'HEAD', isHead: true },
            draggable: false,
        });
        edges.push({ id: 'e-HEAD-ref', source: 'HEAD', target: `ref-${HEAD}`, type: 'straight' });
    }


    return { nodes, edges };
}


export const gitService = {
  createCommit(fileContent: string, message: string): FlowData {
    const parentHash = refs[HEAD] || '';

    const blob = new BlobImpl(fileContent);
    gitObjects[blob.hash] = blob;

    const tree = new TreeImpl({
      'file.txt': { hash: blob.hash, type: GitObjectType.Blob, name: 'file.txt' }
    });
    gitObjects[tree.hash] = tree;

    const commit = new CommitImpl(
      tree.hash,
      parentHash ? [parentHash] : [],
      'User <user@example.com>',
      message
    );
    gitObjects[commit.hash] = commit;

    refs[HEAD] = commit.hash;

    return transformToFlowData();
  },

  createBranch(branchName: string): FlowData {
    if (refs[branchName]) {
        throw new Error("Branch already exists");
    }
    refs[branchName] = refs[HEAD] || ''; // Point to the same commit or be empty
    return transformToFlowData();
  },
  
  checkout(branchName: string): FlowData {
    if (refs.hasOwnProperty(branchName) === false) {
        throw new Error("Branch does not exist");
    }
    HEAD = branchName;
    return transformToFlowData();
  },

  merge(sourceBranch: string): FlowData {
    if (!refs[sourceBranch]) {
        throw new Error(`Branch '${sourceBranch}' does not exist.`);
    }
    const targetCommitHash = refs[HEAD];
    const sourceCommitHash = refs[sourceBranch];

    if (!targetCommitHash || !sourceCommitHash) {
        throw new Error("Cannot merge into or from an empty branch.");
    }

    if (targetCommitHash === sourceCommitHash) {
        throw new Error("Branches are already up-to-date.");
    }
    
    // In a real scenario, you'd check for fast-forward, etc. Here we always create a merge commit.
    
    const targetCommit = gitObjects[targetCommitHash] as Commit;
    
    const commit = new CommitImpl(
      targetCommit.tree,
      [targetCommitHash, sourceCommitHash],
      'User <user@example.com>',
      `Merge branch '${sourceBranch}' into ${HEAD}`
    );
    gitObjects[commit.hash] = commit;
    
    refs[HEAD] = commit.hash;
    
    return transformToFlowData();
  },

  getState() {
    return {
        branches: Object.keys(refs),
        currentBranch: HEAD,
    };
  },

  getInitialState(): FlowData {
    gitObjects = {};
    refs = { 'main': '' };
    HEAD = 'main';
    return { nodes: [], edges: [] };
  }
};
