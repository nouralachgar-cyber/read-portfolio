import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import projectsRouter from './routes/projects.js'

const app = express()
app.use(cors(), express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/projects', projectsRouter)

await mongoose.connect(process.env.MONGODB_URI)
console.log('MongoDB connected')
app.listen(process.env.PORT, () => console.log('Server on', process.env.PORT))

import chatRouter from './routes/chat.js'

app.use('/api/chat', chatRouter)