import { NextRequest, NextResponse } from 'next/server';
import { callOpenRouter, SYSTEM_PROMPTS } from '@/lib/openrouter';
import { PersonaType } from '@/types/dialogue';

interface StyleTransferRequest {
    nodeId: string;
    text: string;
    persona: PersonaType;
}

const PERSONA_DESCRIPTIONS: Record<PersonaType, string> = {
    default: 'standard modern English',
    pirate: 'a swashbuckling pirate with nautical expressions and "arr" interjections',
    cyberpunk: 'a street-smart cyberpunk hacker from a neon-lit dystopian future',
    shakespeare: 'William Shakespeare with Early Modern English and poetic flourishes',
    'film-noir': 'a hardboiled 1940s film noir detective, cynical and world-weary',
    medieval: 'a noble knight from medieval times with formal, chivalric speech',
    'sci-fi': 'a logical, analytical science officer from a starship crew',
    western: 'a laconic Old West cowboy with frontier vernacular',
};

export async function POST(request: NextRequest) {
    try {
        const body: StyleTransferRequest = await request.json();
        const { nodeId, text, persona } = body;

        if (!text || !persona) {
            return NextResponse.json(
                { error: 'Missing text or persona' },
                { status: 400 }
            );
        }

        if (persona === 'default') {
            return NextResponse.json({
                nodeId,
                originalText: text,
                draftText: text,
            });
        }

        const personaDescription = PERSONA_DESCRIPTIONS[persona];

        // Check if API key exists
        if (!process.env.OPENROUTER_API_KEY) {
            // Return mock data for demo purposes
            return NextResponse.json({
                nodeId,
                originalText: text,
                draftText: generateMockStyleTransfer(text, persona),
            });
        }

        const userPrompt = `Rewrite this dialogue in the style of ${personaDescription}:

"${text}"

Remember: Return ONLY the rewritten text, nothing else.`;

        const draftText = await callOpenRouter(
            [
                { role: 'system', content: SYSTEM_PROMPTS.styleTransfer },
                { role: 'user', content: userPrompt },
            ],
            { temperature: 0.9, maxTokens: 500 }
        );

        // Clean up the response (remove quotes if present)
        const cleanedDraft = draftText.replace(/^["']|["']$/g, '').trim();

        return NextResponse.json({
            nodeId,
            originalText: text,
            draftText: cleanedDraft,
        });
    } catch (error) {
        console.error('Style transfer error:', error);
        return NextResponse.json(
            { error: 'Failed to apply style transfer' },
            { status: 500 }
        );
    }
}

// Mock style transfer for demo when API key is not available
function generateMockStyleTransfer(text: string, persona: PersonaType): string {
    const mockTransforms: Record<PersonaType, (text: string) => string> = {
        default: (t) => t,
        pirate: (t) =>
            `Arr, ${t.toLowerCase().replace(/\./g, ', ye scurvy dog!').replace(/you/gi, 'ye').replace(/my/gi, "me")} Shiver me timbers!`,
        cyberpunk: (t) =>
            `[NEURAL LINK ACTIVE] ${t.replace(/\./g, ', choom.')} The megacorps can't touch this.`,
        shakespeare: (t) =>
            `Hark! ${t.replace(/you/gi, 'thee').replace(/your/gi, 'thy').replace(/is/gi, "'tis")} Forsooth, such words do move the soul!`,
        'film-noir': (t) =>
            `${t} The city was dark, and so was my coffee. Nothing made sense anymore.`,
        medieval: (t) =>
            `My liege, ${t.toLowerCase().replace(/you/gi, 'thou').replace(/is/gi, 'be')} By mine honor, I speak true.`,
        'sci-fi': (t) =>
            `[ANALYZING] ${t} Probability of successful outcome: 73.2%. Recommendation: proceed with caution.`,
        western: (t) =>
            `Well now, partner, ${t.toLowerCase().replace(/\./g, ", I reckon.")} This ain't my first rodeo.`,
    };

    return mockTransforms[persona](text);
}
