
import express from 'express'
import 'dotenv/config.js'
import cors from 'cors'
import connectDB from './config/db.js'
import adminRouter from './routes/adminRoutes.js'
import blogRouter from './routes/blogRoutes.js'

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Connect to MongoDB
await connectDB()

// Home Route
app.get('/', (req, res) => {
    res.send('Hello from the backend!')
})

// Admin Routes
app.use('/api/admin', adminRouter)

// Blog Routes
app.use('/api/blogs', blogRouter)

// Export app for Vercel
export default app
