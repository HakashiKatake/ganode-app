import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import mongoose from 'mongoose';

// Project Schema
const projectSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    nodes: { type: Array, default: [] },
    edges: { type: Array, default: [] },
    isPublic: { type: Boolean, default: false },
    shareId: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);

// GET - List user's projects
export async function GET() {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectToDatabase();
        const projects = await Project.find({ userId }).sort({ updatedAt: -1 });

        const projectsWithCounts = projects.map(p => ({
            _id: p._id,
            name: p.name,
            description: p.description,
            nodesCount: p.nodes?.length || 0,
            edgesCount: p.edges?.length || 0,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
        }));

        return NextResponse.json({ projects: projectsWithCounts });
    } catch (error) {
        console.error('Error fetching projects:', error);
        return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
    }
}

// POST - Create new project
export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, description } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        await connectToDatabase();

        const project = await Project.create({
            userId,
            name,
            description,
            nodes: [],
            edges: [],
        });

        return NextResponse.json({ project }, { status: 201 });
    } catch (error) {
        console.error('Error creating project:', error);
        return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
    }
}
