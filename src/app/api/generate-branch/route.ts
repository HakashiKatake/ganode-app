import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { callOpenRouter, SYSTEM_PROMPTS } from '@/lib/openrouter';
import { DialogueFlowNode, DialogueFlowEdge } from '@/types/dialogue';

interface GenerateBranchRequest {
    nodes: DialogueFlowNode[];
    edges: DialogueFlowEdge[];
}

interface PivotPoint {
    nodeId: string;
    reason: string;
}

interface AIBranchResponse {
    pivotPoints: PivotPoint[];
    branches: {
        parentNodeId: string;
        speaker: string;
        text: string;
        branchLabel: string;
    }[];
}

export async function POST(request: NextRequest) {
    try {
        const body: GenerateBranchRequest = await request.json();
        const { nodes, edges } = body;

        if (!nodes || nodes.length === 0) {
            return NextResponse.json(
                { error: 'No nodes provided' },
                { status: 400 }
            );
        }

        // Prepare dialogue context for AI
        const dialogueContext = nodes
            .map((node) => `[${node.id}] ${node.data.speaker}: "${node.data.text}"`)
            .join('\n');

        const userPrompt = `Analyze this linear dialogue and suggest branching points:

${dialogueContext}

Identify up to 3 pivot points where the story could branch. For each pivot point, create 1-2 alternative dialogue branches.

Return a JSON object with this structure:
{
  "pivotPoints": [
    { "nodeId": "existing-node-id", "reason": "why this is a good branch point" }
  ],
  "branches": [
    {
      "parentNodeId": "existing-node-id-to-branch-from",
      "speaker": "Character Name",
      "text": "Alternative dialogue text",
      "branchLabel": "Short label for this branch path"
    }
  ]
}`;

        // Check if API key exists
        if (!process.env.OPENROUTER_API_KEY) {
            // Return mock data for demo purposes
            return NextResponse.json(generateMockBranches(nodes));
        }

        const aiResponse = await callOpenRouter(
            [
                { role: 'system', content: SYSTEM_PROMPTS.branching },
                { role: 'user', content: userPrompt },
            ],
            { jsonMode: true, temperature: 0.8 }
        );

        const parsed: AIBranchResponse = JSON.parse(aiResponse);

        // Generate new nodes and edges from AI response
        const newNodes: DialogueFlowNode[] = [];
        const newEdges: DialogueFlowEdge[] = [];

        parsed.branches.forEach((branch, index) => {
            const parentNode = nodes.find((n) => n.id === branch.parentNodeId);
            if (!parentNode) return;

            const newNodeId = uuidv4();
            const xOffset = 300 + (index % 2) * 150;
            const yOffset = 100;

            newNodes.push({
                id: newNodeId,
                type: 'styleTransfer',
                position: {
                    x: parentNode.position.x + xOffset,
                    y: parentNode.position.y + yOffset,
                },
                data: {
                    id: newNodeId,
                    speaker: branch.speaker,
                    text: branch.text,
                    type: 'dialogue',
                    metadata: {
                        isCanon: false,
                        sentiment: 'neutral',
                        generatedFrom: branch.parentNodeId,
                        branchLabel: branch.branchLabel,
                    },
                },
            });

            newEdges.push({
                id: uuidv4(),
                source: branch.parentNodeId,
                target: newNodeId,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#8b5cf6', strokeDasharray: '5,5' },
            });
        });

        return NextResponse.json({
            pivotPoints: parsed.pivotPoints,
            newNodes,
            newEdges,
        });
    } catch (error) {
        console.error('Generate branch error:', error);
        return NextResponse.json(
            { error: 'Failed to generate branches' },
            { status: 500 }
        );
    }
}

// Mock data for demo when API key is not available
function generateMockBranches(nodes: DialogueFlowNode[]) {
    const newNodes: DialogueFlowNode[] = [];
    const newEdges: DialogueFlowEdge[] = [];

    // Find a good pivot point (around middle of dialogue)
    const pivotIndex = Math.min(2, Math.floor(nodes.length / 2));
    const pivotNode = nodes[pivotIndex];

    if (pivotNode) {
        // Create two alternative branches
        const branches = [
            {
                speaker: pivotNode.data.speaker,
                text: `[Alternative 1] What if I said something completely different here? This changes everything.`,
                branchLabel: 'Bold Choice',
            },
            {
                speaker: pivotNode.data.speaker,
                text: `[Alternative 2] Perhaps there's another way to look at this situation entirely.`,
                branchLabel: 'Thoughtful Path',
            },
        ];

        branches.forEach((branch, index) => {
            const newNodeId = uuidv4();

            newNodes.push({
                id: newNodeId,
                type: 'styleTransfer',
                position: {
                    x: pivotNode.position.x + 350 + index * 50,
                    y: pivotNode.position.y + 80 + index * 150,
                },
                data: {
                    id: newNodeId,
                    speaker: branch.speaker,
                    text: branch.text,
                    type: 'choice',
                    metadata: {
                        isCanon: false,
                        sentiment: 'neutral',
                        generatedFrom: pivotNode.id,
                        branchLabel: branch.branchLabel,
                    },
                },
            });

            newEdges.push({
                id: uuidv4(),
                source: pivotNode.id,
                target: newNodeId,
                type: 'smoothstep',
                animated: true,
                style: { stroke: '#8b5cf6', strokeDasharray: '5,5' },
            });
        });
    }

    return {
        pivotPoints: pivotNode
            ? [
                {
                    nodeId: pivotNode.id,
                    reason: 'This is a key moment of tension where alternative choices are possible.',
                },
            ]
            : [],
        newNodes,
        newEdges,
    };
}
