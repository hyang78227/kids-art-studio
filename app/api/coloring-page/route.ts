import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json()

    if (!prompt) {
      return NextResponse.json({ error: 'No prompt provided' }, { status: 400 })
    }

    const message = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `A child just told this story or description: "${prompt}"

Create a simple SVG coloring page illustrating the main scene or character from their story, for a young child (age 5) to color.

Requirements:
- SVG with viewBox="0 0 400 400" and width="400" height="400"
- Bold black outlines only: stroke="black", stroke-width="5", fill="none"
- White background rectangle at the start
- Pick the most exciting part of the story to illustrate
- Very simple shapes — large areas easy for small hands to color
- Cute and friendly looking
- Centered in the viewBox
- Return ONLY the raw SVG code, starting with <svg and ending with </svg>. No explanation, no markdown, no backticks.`,
      }],
    })

    const svgText = message.content[0].type === 'text' ? message.content[0].text.trim() : ''

    // Extract just the SVG if there's any extra text
    const match = svgText.match(/<svg[\s\S]*<\/svg>/i)
    const svg = match ? match[0] : svgText

    return NextResponse.json({ svg })
  } catch (error) {
    console.error('Coloring page API error:', error)
    return NextResponse.json({ error: 'Failed to generate coloring page' }, { status: 500 })
  }
}
