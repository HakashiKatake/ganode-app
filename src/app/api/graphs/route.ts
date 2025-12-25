import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, Graph } from '@/lib/mongodb';

// GET - List all graphs or get one by ID
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        await connectToDatabase();

        if (id) {
            const graph = await Graph.findById(id);
            if (!graph) {
                return NextResponse.json({ error: 'Graph not found' }, { status: 404 });
            }
            return NextResponse.json(graph);
        }

        const graphs = await Graph.find({}).sort({ updatedAt: -1 }).limit(50);
        return NextResponse.json(graphs);
    } catch (error) {
        console.error('GET graphs error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch graphs' },
            { status: 500 }
        );
    }
}

// POST - Create a new graph
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, nodes, edges, description } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        await connectToDatabase();

        const graph = await Graph.create({
            name,
            description,
            nodes: nodes || [],
            edges: edges || [],
        });

        return NextResponse.json(graph, { status: 201 });
    } catch (error) {
        console.error('POST graph error:', error);
        return NextResponse.json(
            { error: 'Failed to create graph' },
            { status: 500 }
        );
    }
}

// PUT - Update an existing graph
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { id, name, nodes, edges, description } = body;

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        await connectToDatabase();

        const graph = await Graph.findByIdAndUpdate(
            id,
            { name, nodes, edges, description, updatedAt: new Date() },
            { new: true }
        );

        if (!graph) {
            return NextResponse.json({ error: 'Graph not found' }, { status: 404 });
        }

        return NextResponse.json(graph);
    } catch (error) {
        console.error('PUT graph error:', error);
        return NextResponse.json(
            { error: 'Failed to update graph' },
            { status: 500 }
        );
    }
}

// DELETE - Remove a graph
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        await connectToDatabase();

        const graph = await Graph.findByIdAndDelete(id);

        if (!graph) {
            return NextResponse.json({ error: 'Graph not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Graph deleted successfully' });
    } catch (error) {
        console.error('DELETE graph error:', error);
        return NextResponse.json(
            { error: 'Failed to delete graph' },
            { status: 500 }
        );
    }
}
