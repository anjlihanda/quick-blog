
import express from 'express'
import 'dotenv/config.js'
import cors from 'cors'
import connectDB from './config/db.js'
import adminRouter from './routes/adminRoutes.js'
import blogRouter from './routes/blogRoutes.js'

const app = express()

// Connect to MongoDB
await connectDB()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Home Route
app.get('/', (req, res) => {
    res.send('Hello from the backend!')
})

// Admin Routes (Login)
app.use('/api/admin', adminRouter)

// Blog Routes
app.use('/api/blogs', blogRouter)

// Server
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
