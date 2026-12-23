
import express from 'express'
import 'dotenv/config.js'
import cors from 'cors'
import connectDB from './config/db.js'
import adminRouter from './routes/adminRoutes.js'
import blogRouter from './routes/blogRoutes.js'

const app = express()

// Connect to MongoDB
await connectDB()

// CORS Configuration
app.use(cors({
    origin: [
        'https://quick-blog-tk5h-j05h8yelp-foodie-ad5b.vercel.app',
        'https://quick-blog-tau-roan.vercel.app'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

// Middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Home Route
app.get('/', (req, res) => {
    res.send('Hello from the backend!')
})

// API Routes
app.use('/api/admin', adminRouter)
app.use('/api/blogs', blogRouter)

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API route not found'
    })
})

// Server
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
