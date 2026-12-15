import 'dotenv/config'
import mongoose from 'mongoose'
import Project from './models/Project.js'

const projects = [
  {
    title: 'Project Name 1',
    slug: 'project-name-1',
    summary: 'Jomla 9sira 3la ach kaydir had l-project.',
    description: 'Chr7 mfassal: ach l-mochkil, kifach 7allito, ach kan l-natija.',
    stack: ['React', 'Node.js', 'MongoDB', 'TailwindCSS'],
    highlights: ['Highlight 1', 'Highlight 2'],
    role: 'Fullstack developer',
    githubUrl: 'https://github.com/USERNAME/repo',
    liveUrl: '',
    hasDemo: false,
    featured: true,
  },
  {
    title: 'Project Name 2',
    slug: 'project-name-2',
    summary: '...',
    description: '...',
    stack: ['React', 'Express', 'MongoDB'],
    highlights: ['...'],
    role: '...',
    githubUrl: '',
    liveUrl: '',
    hasDemo: false,
    featured: false,
  },
]

await mongoose.connect(process.env.MONGODB_URI)
await Project.deleteMany({})
await Project.insertMany(projects)
console.log(`Seeded ${projects.length} projects`)
await mongoose.disconnect()