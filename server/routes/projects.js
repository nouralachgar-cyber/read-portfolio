import { Router } from 'express'
import Project from '../models/Project.js'

const router = Router()

router.get('/', async (req, res) => {
  const projects = await Project.find().sort({ featured: -1, createdAt: -1 })
  res.json(projects)
})

router.get('/:slug', async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug })
  if (!project) return res.status(404).json({ error: 'Not found' })
  res.json(project)
})

export default router