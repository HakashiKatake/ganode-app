// OpenRouter AI Client
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

interface OpenRouterResponse {
    choices: {
        message: {
            content: string;
        };
    }[];
}

export async function callOpenRouter(
    messages: ChatMessage[],
    options: {
        model?: string;
        temperature?: number;
        maxTokens?: number;
        jsonMode?: boolean;
    } = {}
): Promise<string> {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
        throw new Error('OPENROUTER_API_KEY is not configured');
    }

    const {
        model = 'openai/gpt-4o-mini',
        temperature = 0.7,
        maxTokens = 2000,
        jsonMode = false,
    } = options;

    const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
            'X-Title': 'Narrative Architect',
        },
        body: JSON.stringify({
            model,
            messages,
            temperature,
            max_tokens: maxTokens,
            ...(jsonMode && { response_format: { type: 'json_object' } }),
        }),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenRouter API error: ${error}`);
    }

    const data: OpenRouterResponse = await response.json();
    return data.choices[0]?.message?.content || '';
}

// System prompts for different AI tasks
export const SYSTEM_PROMPTS = {
    branching: `You are a Narrative Designer specializing in interactive storytelling and branching narratives.

Your task is to analyze linear dialogue and identify key pivot points where the story could branch into alternate paths.

Guidelines:
- Look for moments of conflict, decision, or emotional tension
- Consider character motivations and what alternative choices they might make
- Create branches that feel natural and meaningful, not arbitrary
- Preserve the original characters' voices and the story's tone
- Each branch should lead to a meaningfully different outcome

When analyzing dialogue, output a JSON object with:
1. "pivotPoints": Array of objects with "nodeId" and "reason" explaining why this is a good branching point
2. "branches": New dialogue nodes that branch from those pivot points
3. "connections": How the new nodes connect to existing nodes`,

    styleTransfer: `You are a Dialogue Editor specializing in creative writing and character voice.

Your task is to rewrite dialogue in a specific style or persona while preserving:
- The core meaning and information
- The emotional intent
- Any plot-critical details or references
- The general flow of the conversation

Style Guidelines by Persona:
- Pirate: Use nautical terms, "arr", "ye", "matey", sea metaphors
- Cyberpunk: Tech jargon, street slang, corporate dystopia references
- Shakespeare: Iambic-ish rhythm, "thee/thou", metaphor-heavy, dramatic
- Film Noir: Hardboiled, cynical, metaphorical, atmospheric
- Medieval: Formal speech, "my lord/lady", chivalric language
- Sci-Fi: Technical, futuristic terms, logical/analytical tone
- Western: Frontier vernacular, cowboy expressions, laconic style

Return ONLY the rewritten text, nothing else.`,
};
