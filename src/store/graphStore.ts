import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
    Connection,
    EdgeChange,
    NodeChange,
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import {
    DialogueFlowNode,
    DialogueFlowEdge,
    DialogueNodeData,
    DialogueNodeType,
    PersonaType,
} from '@/types/dialogue';
import { getLayoutedElements } from '@/lib/layout';

interface GraphState {
    // State
    nodes: DialogueFlowNode[];
    edges: DialogueFlowEdge[];
    selectedNodeId: string | null;
    graphName: string;
    isLoading: boolean;

    // Node operations
    addNode: (type: DialogueNodeType, position: { x: number; y: number }) => string;
    updateNode: (nodeId: string, data: Partial<DialogueNodeData>) => void;
    deleteNode: (nodeId: string) => void;
    setNodes: (nodes: DialogueFlowNode[]) => void;
    onNodesChange: (changes: NodeChange<DialogueFlowNode>[]) => void;

    // Edge operations
    addEdge: (connection: Connection) => void;
    deleteEdge: (edgeId: string) => void;
    setEdges: (edges: DialogueFlowEdge[]) => void;
    onEdgesChange: (changes: EdgeChange<DialogueFlowEdge>[]) => void;
    onConnect: (connection: Connection) => void;

    // Selection
    setSelectedNode: (nodeId: string | null) => void;

    // Graph operations
    setGraphName: (name: string) => void;
    clearGraph: () => void;
    importLinearScript: (script: string) => void;
    addGeneratedBranches: (
        newNodes: DialogueFlowNode[],
        newEdges: DialogueFlowEdge[]
    ) => void;
    loadSampleWorkflow: () => void;
    layoutGraph: (direction?: 'TB' | 'LR') => void;
    resetGraph: () => void;

    // Style transfer
    applyStyleTransfer: (nodeId: string, draftText: string, persona: PersonaType) => void;
    acceptStyleTransfer: (nodeId: string) => void;
    rejectStyleTransfer: (nodeId: string) => void;

    // Loading state
    setLoading: (loading: boolean) => void;

    // Export
    exportToJSON: () => string;
    exportToUnity: () => string;
}

const defaultNodeData = (type: DialogueNodeType): DialogueNodeData => ({
    id: '',
    speaker: type === 'root' ? 'Narrator' : 'Character',
    text: type === 'root' ? 'Start of dialogue' : 'Enter dialogue here...',
    type,
    metadata: {
        isCanon: true,
        sentiment: 'neutral',
    },
});

export const useGraphStore = create<GraphState>()(
    devtools(
        (set, get) => ({
            // Initial state
            nodes: [],
            edges: [],
            selectedNodeId: null,
            graphName: 'Untitled Graph',
            isLoading: false,

            // Node operations
            addNode: (type, position) => {
                const id = uuidv4();
                const newNode: DialogueFlowNode = {
                    id,
                    type: 'styleTransfer', // Custom node type
                    position,
                    data: {
                        ...defaultNodeData(type),
                        id,
                    },
                };

                set((state) => ({
                    nodes: [...state.nodes, newNode],
                }));

                toast.success(`Added ${type} node`);
                return id;
            },

            updateNode: (nodeId, data) => {
                set((state) => ({
                    nodes: state.nodes.map((node) =>
                        node.id === nodeId
                            ? { ...node, data: { ...node.data, ...data } }
                            : node
                    ),
                }));
            },

            deleteNode: (nodeId) => {
                set((state) => ({
                    nodes: state.nodes.filter((node) => node.id !== nodeId),
                    edges: state.edges.filter(
                        (edge) => edge.source !== nodeId && edge.target !== nodeId
                    ),
                    selectedNodeId:
                        state.selectedNodeId === nodeId ? null : state.selectedNodeId,
                }));
                toast.info('Node deleted');
            },

            setNodes: (nodes) => set({ nodes }),

            onNodesChange: (changes) => {
                set((state) => ({
                    nodes: applyNodeChanges(changes, state.nodes),
                }));
            },

            // Edge operations
            addEdge: (connection) => {
                set((state) => ({
                    edges: addEdge(
                        {
                            ...connection,
                            id: uuidv4(),
                            type: 'smoothstep',
                            animated: true,
                        },
                        state.edges
                    ),
                }));
            },

            deleteEdge: (edgeId) => {
                set((state) => ({
                    edges: state.edges.filter((edge) => edge.id !== edgeId),
                }));
            },

            setEdges: (edges) => set({ edges }),

            onEdgesChange: (changes) => {
                set((state) => ({
                    edges: applyEdgeChanges(changes, state.edges),
                }));
            },

            onConnect: (connection) => {
                get().addEdge(connection);
            },

            // Selection
            setSelectedNode: (nodeId) => set({ selectedNodeId: nodeId }),

            // Graph operations
            setGraphName: (name) => set({ graphName: name }),

            clearGraph: () => {
                set({
                    nodes: [],
                    edges: [],
                    selectedNodeId: null,
                    graphName: 'Untitled Graph',
                });
            },

            layoutGraph: (direction = 'TB') => {
                const { nodes, edges } = get();
                const layouted = getLayoutedElements(nodes, edges, direction);
                set({ nodes: [...layouted.nodes] as any, edges: [...layouted.edges] as any });
            },

            importLinearScript: (script) => {
                const lines = script
                    .split('\n')
                    .filter((line) => line.trim().length > 0);
                const newNodes: DialogueFlowNode[] = [];
                const newEdges: DialogueFlowEdge[] = [];

                let prevNodeId: string | null = null;
                const rootId = uuidv4();

                // Create nodes (will be laid out later)
                newNodes.push({
                    id: rootId,
                    type: 'styleTransfer',
                    position: { x: 0, y: 0 },
                    data: {
                        id: rootId,
                        speaker: 'Narrator',
                        text: 'Script Start',
                        type: 'root',
                        metadata: { isCanon: true, sentiment: 'neutral' },
                    },
                });
                prevNodeId = rootId;

                lines.forEach((line) => {
                    const match = line.match(/^([A-Z][A-Z\s]+):\s*(.+)$/);
                    let speaker = 'Character';
                    let text = line;

                    if (match) {
                        speaker = match[1].trim();
                        text = match[2].trim();
                    }

                    const nodeId = uuidv4();
                    newNodes.push({
                        id: nodeId,
                        type: 'styleTransfer',
                        position: { x: 0, y: 0 },
                        data: {
                            id: nodeId,
                            speaker,
                            text,
                            type: 'dialogue',
                            metadata: { isCanon: true, sentiment: 'neutral' },
                        },
                    });

                    if (prevNodeId) {
                        newEdges.push({
                            id: uuidv4(),
                            source: prevNodeId,
                            target: nodeId,
                            type: 'smoothstep',
                            animated: false,
                        });
                    }

                    prevNodeId = nodeId;
                });

                // Auto-layout the imported script
                const layouted = getLayoutedElements(newNodes, newEdges, 'TB');

                set({
                    nodes: layouted.nodes as any,
                    edges: layouted.edges as any,
                    graphName: 'Imported Script',
                });
            },

            addGeneratedBranches: (newNodes, newEdges) => {
                set((state) => ({
                    nodes: [...state.nodes, ...newNodes],
                    edges: [...state.edges, ...newEdges],
                }));
            },

            loadSampleWorkflow: () => {
                const rootId = 'sample-root';
                const node1Id = 'sample-1';
                const node2Id = 'sample-2';
                const node3Id = 'sample-3';
                const node4Id = 'sample-4';
                const branch1Id = 'sample-branch-1';
                const branch2Id = 'sample-branch-2';
                const choiceId = 'sample-choice';

                const sampleNodes: DialogueFlowNode[] = [
                    { id: rootId, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: rootId, speaker: 'Narrator', text: 'The detective enters the dimly lit office. A figure sits in the shadows.', type: 'root', metadata: { isCanon: true, sentiment: 'mysterious' } } },
                    { id: node1Id, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: node1Id, speaker: 'DETECTIVE', text: "I got your message. You said you have information about the missing artifact?", type: 'dialogue', metadata: { isCanon: true, sentiment: 'curious' } } },
                    { id: node2Id, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: node2Id, speaker: 'MYSTERIOUS FIGURE', text: "I do. But information like this... it comes at a price. Are you willing to pay?", type: 'dialogue', metadata: { isCanon: true, sentiment: 'threatening' } } },
                    { id: choiceId, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: choiceId, speaker: 'CHOICE', text: 'How does the detective respond?', type: 'choice', metadata: { isCanon: true, sentiment: 'neutral' } } },
                    { id: node3Id, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: node3Id, speaker: 'DETECTIVE', text: "Name your price. If the information is good, money won't be a problem.", type: 'dialogue', metadata: { isCanon: true, sentiment: 'confident' } } },
                    { id: node4Id, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: node4Id, speaker: 'DETECTIVE', text: "I don't negotiate with shadows. Step into the light, and we'll talk like civilized people.", type: 'dialogue', metadata: { isCanon: true, sentiment: 'defiant' } } },
                    { id: branch1Id, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: branch1Id, speaker: 'DETECTIVE', text: "[What If] Wait... I recognize your voice. We've met before, haven't we?", type: 'dialogue', metadata: { isCanon: false, sentiment: 'surprised', generatedFrom: node1Id, branchLabel: 'Recognition Path' } } },
                    { id: branch2Id, type: 'styleTransfer', position: { x: 0, y: 0 }, data: { id: branch2Id, speaker: 'DETECTIVE', text: "[What If] *draws weapon* Actually, I think YOU have something that belongs to my client.", type: 'dialogue', metadata: { isCanon: false, sentiment: 'aggressive', generatedFrom: node1Id, branchLabel: 'Confrontation Path' } } },
                ];

                const sampleEdges: DialogueFlowEdge[] = [
                    { id: 'edge-1', source: rootId, target: node1Id, type: 'smoothstep', animated: false },
                    { id: 'edge-2', source: node1Id, target: node2Id, type: 'smoothstep', animated: false },
                    { id: 'edge-3', source: node2Id, target: choiceId, type: 'smoothstep', animated: false },
                    { id: 'edge-4', source: choiceId, target: node3Id, type: 'smoothstep', animated: false },
                    { id: 'edge-5', source: choiceId, target: node4Id, type: 'smoothstep', animated: false },
                    { id: 'edge-branch-1', source: node1Id, target: branch1Id, type: 'smoothstep', animated: true, style: { stroke: '#8b5cf6', strokeDasharray: '5,5' } },
                    { id: 'edge-branch-2', source: node1Id, target: branch2Id, type: 'smoothstep', animated: true, style: { stroke: '#8b5cf6', strokeDasharray: '5,5' } },
                ];

                const layouted = getLayoutedElements(sampleNodes, sampleEdges, 'TB');

                set({
                    nodes: layouted.nodes as any,
                    edges: layouted.edges as any,
                    graphName: 'Detective Noir - Demo',
                    selectedNodeId: null,
                });
            },

            // Style transfer action wrappers
            applyStyleTransfer: (nodeId, draftText, persona) => {
                set((state) => ({
                    nodes: state.nodes.map((node) =>
                        node.id === nodeId
                            ? {
                                ...node,
                                data: {
                                    ...node.data,
                                    originalText: node.data.originalText || node.data.text,
                                    draftText,
                                    styleMode: true,
                                    selectedPersona: persona,
                                },
                            }
                            : node
                    ),
                }));
            },

            acceptStyleTransfer: (nodeId) => {
                set((state) => ({
                    nodes: state.nodes.map((node) =>
                        node.id === nodeId && node.data.draftText
                            ? {
                                ...node,
                                data: {
                                    ...node.data,
                                    text: node.data.draftText,
                                    originalText: undefined,
                                    draftText: undefined,
                                    styleMode: false,
                                },
                            }
                            : node
                    ),
                }));
            },

            rejectStyleTransfer: (nodeId) => {
                set((state) => ({
                    nodes: state.nodes.map((node) =>
                        node.id === nodeId
                            ? {
                                ...node,
                                data: {
                                    ...node.data,
                                    originalText: undefined,
                                    draftText: undefined,
                                    styleMode: false,
                                    selectedPersona: undefined,
                                },
                            }
                            : node
                    ),
                }));
            },

            setLoading: (loading) => set({ isLoading: loading }),

            // Export
            exportToJSON: () => {
                const { nodes, edges, graphName } = get();
                return JSON.stringify(
                    {
                        name: graphName,
                        nodes: nodes.map((n) => ({ id: n.id, position: n.position, data: n.data })),
                        edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
                        exportedAt: new Date().toISOString(),
                    },
                    null,
                    2
                );
            },

            exportToUnity: () => {
                const { nodes, edges, graphName } = get();

                const unityNodes = nodes.map((node) => {
                    const connectedIds = edges
                        .filter((e) => e.source === node.id)
                        .map((e) => e.target);

                    return {
                        id: node.id,
                        speaker: node.data.speaker,
                        text: node.data.text,
                        nodeType: node.data.type,
                        isCanon: node.data.metadata.isCanon,
                        sentiment: node.data.metadata.sentiment,
                        connectedNodeIds: connectedIds,
                    };
                });

                // Generate C# code
                const csharpCode = `// Auto-generated by Narrative Architect
// Graph: ${graphName}
// Generated: ${new Date().toISOString()}

using System;
using System.Collections.Generic;
using UnityEngine;

namespace NarrativeArchitect
{
    [CreateAssetMenu(fileName = "${graphName.replace(/\s/g, '')}", menuName = "Narrative/DialogueGraph")]
    public class ${graphName.replace(/\s/g, '')}Graph : ScriptableObject
    {
        [System.Serializable]
        public class DialogueNodeData
        {
            public string id;
            public string speaker;
            [TextArea(3, 10)]
            public string text;
            public string nodeType;
            public bool isCanon;
            public string sentiment;
            public List<string> connectedNodeIds = new List<string>();
        }

        public List<DialogueNodeData> nodes = new List<DialogueNodeData>()
        {
${unityNodes
                        .map(
                            (n) => `            new DialogueNodeData {
                id = "${n.id}",
                speaker = "${n.speaker}",
                text = @"${n.text.replace(/"/g, '""')}",
                nodeType = "${n.nodeType}",
                isCanon = ${n.isCanon.toString().toLowerCase()},
                sentiment = "${n.sentiment}",
                connectedNodeIds = new List<string> { ${n.connectedNodeIds.map((id) => `"${id}"`).join(', ')} }
            }`
                        )
                        .join(',\n')}
        };

        public DialogueNodeData GetNodeById(string id) => nodes.Find(n => n.id == id);
    }
}
`;
                return csharpCode;
            },

            // Reset graph state (for switching projects)
            resetGraph: () => {
                set({
                    nodes: [],
                    edges: [],
                    selectedNodeId: null,
                    graphName: 'Untitled Graph',
                });
            },
        }),
        { name: 'GraphStore' }
    )
);
