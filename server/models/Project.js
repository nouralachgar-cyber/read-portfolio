import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  summary: { type: String, required: true },   // jomla wla jomltayn
  description: String,                          // chr7 mfassal
  stack: [String],                              // ['React', 'Node.js', ...]
  highlights: [String],                         // a9wa nata2ij / challenges
  role: String,                                 // ach dert nta
  githubUrl: String,
  liveUrl: String,
  hasDemo: { type: Boolean, default: false },   // wach 3ndo demo f /demos
  featured: { type: Boolean, default: false },
}, { timestamps: true })

export default mongoose.model('Project', projectSchema)