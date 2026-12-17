import 'dotenv/config'
import mongoose from 'mongoose'
import Project from './models/Project.js'

// زيدي githubUrl و liveUrl ديال كل مشروع إلا بغيتي
const projects = [
  {
    title: 'EduFanor',
    slug: 'edufanor',
    summary: 'A bilingual (Arabic & English) first-aid learning platform with an AI tutor.',
    description:
      'A bilingual (Arabic & English) first-aid learning platform featuring structured lessons, interactive quizzes, progress tracking, shareable completion certificates, an AI tutor, and custom dark/light modes. Built during formal training at Nouaeur Wings Tech.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'AI Integration'],
    highlights: [
      'Structured lessons and interactive quizzes',
      'Progress tracking and shareable completion certificates',
      'Built-in AI tutor',
      'Bilingual (Arabic & English) with dark/light modes',
    ],
    githubUrl: '',
    liveUrl: '',
    hasDemo: false,
    featured: true,
  },
  {
    title: 'MatchMyCV',
    slug: 'matchmycv',
    summary: 'A full-stack AI-powered CV analyzer that gives job seekers actionable feedback.',
    description:
      'A full-stack AI-powered CV analyzer that evaluates resumes, provides actionable feedback, and helps job seekers optimize their profiles for better matches. Built during formal training at Nouaeur Wings Tech.',
    stack: ['React', 'Node.js', 'Tailwind CSS', 'AI API'],
    highlights: [
      'Evaluates resumes with an AI API',
      'Actionable feedback to optimize profiles',
    ],
    githubUrl: '',
    liveUrl: '',
    hasDemo: false,
    featured: true,
  },
  {
    title: 'Maladh (مَلاذ)',
    slug: 'maladh',
    summary: 'A bilingual self-assessment app with automated scoring and personalized feedback.',
    description:
      'A bilingual self-assessment web application featuring interactive questionnaires, automated scoring, and personalized feedback based on user responses.',
    stack: ['React', 'Tailwind CSS'],
    highlights: [
      'Interactive questionnaires',
      'Automated scoring',
      'Personalized feedback based on responses',
    ],
    githubUrl: '',
    liveUrl: '',
    hasDemo: false,
    featured: false,
  },
  {
    title: 'Nebras Coffee',
    slug: 'nebras-coffee',
    summary: 'An e-commerce web app for ordering coffee, fresh juices, desserts, and food.',
    description:
      'A full e-commerce web application for ordering coffee, fresh juices, desserts, and food, complete with menu filtering, product details, and shopping cart functionality.',
    stack: ['React', 'Tailwind CSS'],
    highlights: ['Menu filtering', 'Product details', 'Shopping cart'],
    githubUrl: '',
    liveUrl: '',
    hasDemo: false,
    featured: false,
  },
  {
    title: 'MERN To-Do App',
    slug: 'mern-todo',
    summary: 'A full-stack CRUD task manager deployed on Vercel.',
    description:
      'A full-stack CRUD task management application deployed on Vercel for seamless task creation, updates, and tracking.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
    highlights: ['Full CRUD task management', 'Deployed on Vercel'],
    githubUrl: '',
    liveUrl: '',
    hasDemo: false,
    featured: false,
  },
  {
    title: 'IGEDDIGEN',
    slug: 'igeddigen',
    summary: 'A responsive floral boutique showcase website built entirely in HTML.',
    description:
      'A responsive floral boutique showcase website built entirely in HTML, featuring product catalogs, occasion categories, and curated photo galleries.',
    stack: ['HTML'],
    highlights: ['Product catalogs', 'Occasion categories', 'Curated photo galleries'],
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