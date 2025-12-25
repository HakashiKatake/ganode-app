import mongoose from 'mongoose';

declare global {
    // eslint-disable-next-line no-var
    var mongoose: {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
    } | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.warn('MONGODB_URI is not defined. Database features will be disabled.');
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
    if (!MONGODB_URI) {
        throw new Error('MONGODB_URI is not defined');
    }

    if (cached!.conn) {
        return cached!.conn;
    }

    if (!cached!.promise) {
        const opts = {
            bufferCommands: false,
        };

        cached!.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        }) as any;
    }

    try {
        cached!.conn = await cached!.promise;
    } catch (e) {
        cached!.promise = null;
        throw e;
    }

    return cached!.conn;
}

// Graph Schema for MongoDB
const dialogueNodeSchema = new mongoose.Schema({
    id: String,
    speaker: String,
    text: String,
    type: {
        type: String,
        enum: ['root', 'dialogue', 'choice', 'event'],
    },
    position: {
        x: Number,
        y: Number,
    },
    metadata: {
        isCanon: Boolean,
        sentiment: String,
        generatedFrom: String,
        branchLabel: String,
    },
    originalText: String,
    draftText: String,
    styleMode: Boolean,
    selectedPersona: String,
});

const dialogueEdgeSchema = new mongoose.Schema({
    id: String,
    source: String,
    target: String,
    type: String,
    animated: Boolean,
});

const graphSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: String,
    nodes: [dialogueNodeSchema],
    edges: [dialogueEdgeSchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

graphSchema.pre('save', function (next: any) {
    this.updatedAt = new Date();
    next();
});

export const Graph = mongoose.models.Graph || mongoose.model('Graph', graphSchema);
