import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { imageData } = await req.json()

    if (!imageData) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    const message = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/png',
              data: imageData,
            },
          },
          {
            type: 'text',
            text: 'You are a magical storyteller for young children ages 5–8. Look at this drawing a child made and write a very short, fun, magical story (2–3 sentences only) inspired by what you see. Use very simple words, be warm and exciting. Start directly with the story — no preamble.',
          },
        ],
      }],
    })

    const story = message.content[0].type === 'text' ? message.content[0].text : ''
    return NextResponse.json({ story })
  } catch (error) {
    console.error('Story API error:', error)
    return NextResponse.json({ error: 'Failed to generate story' }, { status: 500 })
  }
}
