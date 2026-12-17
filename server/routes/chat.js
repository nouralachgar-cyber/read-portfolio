import { Router } from 'express'
import Anthropic from '@anthropic-ai/sdk'
import Project from '../models/Project.js'
import { profile } from '../profile.js'

const router = Router()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const MODEL = 'claude-sonnet-5-5'

function buildSystemPrompt(projects) {
  const about = [
    `Name: ${profile.name}`,
    `Title: ${profile.title}`,
    `Tagline: ${profile.tagline}`,
    `Bio: ${profile.bio}`,
    `Skills: ${profile.skills.map((s) => `${s.name} (${s.level})`).join('; ')}`,
    `Experience:\n${profile.experience
      .map((e) => `- ${e.role} at ${e.place} (${e.period}): ${e.desc}`)
      .join('\n')}`,
    `Links: ${Object.entries(profile.links)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ')}`,
  ].join('\n')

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

  return `You are the AI assistant on the portfolio website of ${profile.name}, a fullstack developer with AI integration.
Your job: answer visitors' (often recruiters') questions about ${profile.name}'s background, skills, experience and projects.

Rules:
- Answer ONLY from the data below. If the answer is not there, say you don't have that info and suggest contacting ${profile.name}.
- Never invent projects, technologies, employers, or results.
- Reply in the same language the visitor writes in (English, French, Darija, Arabic...).
- Keep answers short and clear (2-5 sentences), and mention GitHub/live links when relevant.

DEVELOPER PROFILE:
${about}

PROJECTS:
${context}`
}

router.post('/', async (req, res) => {
  try {
    const { messages } = req.body

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages is required' })
    }

    // نخليو غير آخر 10 رسائل، ونقصو كل رسالة
    const clean = messages
      .slice(-10)
      .filter((m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }))

    // خاص أول رسالة تكون ديال user (بعد القص ممكن تبدا بـ assistant)
    while (clean.length && clean[0].role !== 'user') clean.shift()

    if (clean.length === 0) {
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