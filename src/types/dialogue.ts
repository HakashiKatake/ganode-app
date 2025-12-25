import { Node, Edge } from '@xyflow/react';

// Node types for the dialogue system
export type DialogueNodeType =
  | 'root'       // Start/Trigger node
  | 'dialogue'   // Character dialogue
  | 'choice'     // Branch/decision point
  | 'event'      // Game event/action
  | 'note'       // Designer notes (not exported)
  | 'condition'  // Conditional check
  | 'delay'      // Wait/pause
  | 'end';       // End of dialogue path

// Persona options for style transfer
export type PersonaType =
  | 'default'
  | 'pirate'
  | 'cyberpunk'
  | 'shakespeare'
  | 'film-noir'
  | 'medieval'
  | 'sci-fi'
  | 'western';

// Metadata for each dialogue node
export interface DialogueMetadata {
  isCanon: boolean;           // True for user-created/imported nodes
  sentiment: string;          // AI-analyzed sentiment
  generatedFrom?: string;     // Parent node ID if AI-generated
  branchLabel?: string;       // Label for the branch path
}

// Style transfer properties
export interface StyleTransferData {
  originalText?: string;      // Original text before style transfer
  draftText?: string;         // Draft text after style transfer
  styleMode?: boolean;        // Whether style mode is active
  selectedPersona?: PersonaType;
}

// Complete dialogue node data structure
export interface DialogueNodeData extends StyleTransferData {
  [key: string]: unknown; // Index signature for React Flow compatibility
  id: string;
  speaker: string;
  text: string;
  type: DialogueNodeType;
  metadata: DialogueMetadata;
}

// React Flow node with dialogue data
export type DialogueFlowNode = Node<DialogueNodeData>;

// React Flow edge
export type DialogueFlowEdge = Edge;

// Graph structure for storage/export
export interface DialogueGraph {
  id: string;
  name: string;
  description?: string;
  nodes: DialogueFlowNode[];
  edges: DialogueFlowEdge[];
  createdAt: Date;
  updatedAt: Date;
}

// API request/response types
export interface GenerateBranchRequest {
  nodes: DialogueFlowNode[];
  edges: DialogueFlowEdge[];
}

export interface GenerateBranchResponse {
  pivotPoints: {
    nodeId: string;
    reason: string;
  }[];
  newNodes: DialogueFlowNode[];
  newEdges: DialogueFlowEdge[];
}

export interface StyleTransferRequest {
  nodeId: string;
  text: string;
  persona: PersonaType;
}

export interface StyleTransferResponse {
  nodeId: string;
  originalText: string;
  draftText: string;
}

// Export formats
export interface UnityDialogueNode {
  id: string;
  speaker: string;
  text: string;
  nodeType: string;
  isCanon: boolean;
  sentiment: string;
  connectedNodeIds: string[];
}

export interface UnityDialogueGraph {
  graphName: string;
  nodes: UnityDialogueNode[];
}
