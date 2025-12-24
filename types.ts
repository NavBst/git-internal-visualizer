
import type { Node, Edge } from 'reactflow';

export enum GitObjectType {
  Blob = 'blob',
  Tree = 'tree',
  Commit = 'commit',
}

export interface Blob {
  type: GitObjectType.Blob;
  content: string;
  hash: string;
}

export interface TreeEntry {
  hash: string;
  type: GitObjectType.Blob | GitObjectType.Tree;
  name: string;
}

export interface Tree {
  type: GitObjectType.Tree;
  entries: { [name: string]: TreeEntry };
  hash: string;
}

export interface Commit {
  type: GitObjectType.Commit;
  tree: string;
  parents: string[];
  author: string;
  message: string;
  hash: string;
}

export type GitObject = Blob | Tree | Commit;

export interface FlowData {
  nodes: Node[];
  edges: Edge[];
}
