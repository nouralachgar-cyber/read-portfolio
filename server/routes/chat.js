import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import Project from '../models/Project.js'

const router = Router()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const MODEL = 'claude-sonnet-5-5'

function buildSystemPrompt(projects) {
  const context = projects
    .map((p) =>
      [
        `## ${p.title}`,
        `Summary: ${p.summary}`,
        p.description && `Details: ${p.description}`,
        p.stack?.length && `Stack: ${p.stack.join(', ')}`,
        p.highlights?.length && `Highlights: ${p.highlights.join('; ')}`,
        p.role && `Role: ${p.role}`,
        p.githubUrl && `GitHub: ${p.githubUrl}`,
        p.liveUrl && `Live: ${p.liveUrl}`,
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n\n')

  return `You are the AI assistant on the portfolio website of a fullstack developer with AI integration.
Your job: answer visitors' (often recruiters') questions about the developer's projects and skills.

Rules:
- Answer ONLY from the project data below. If the answer is not there, say you don't have that info and suggest contacting the developer.
- Never invent projects, technologies, or results.
- Reply in the same language the visitor writes in (English, French, Darija, Arabic...).
- Keep answers short and clear (2-5 sentences), and mention GitHub/live links when relevant.

PROJECT DATA:
${context}`
}

router.post('/', async (req, res) => {
  try {
    const { messages } = req.body

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages is required' })
    }

    // Nkhlliw ghir 10 d l-messages l-akhirin, w n-9assso kol message
    const clean = messages
      .slice(-10)
      .filter((m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }))

    if (clean.length === 0 || clean[0].role !== 'user') {
      return res.status(400).json({ error: 'Invalid messages' })
    }

    const projects = await Project.find().lean()

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: buildSystemPrompt(projects),
      messages: clean,
    })

    const reply = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('')

    res.json({ reply })
  } catch (err) {
console.error('Chat error:', err.status, err.message)
    res.status(500).json({ error: 'Chat failed' })
  }
})

export default router