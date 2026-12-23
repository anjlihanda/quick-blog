
import express from 'express'
import 'dotenv/config.js'
import cors from 'cors'
import connectDB from './config/db.js'
import adminRouter from './routes/adminRoutes.js'
import blogRouter from './routes/blogRoutes.js'

const app = express()

// CORS
app.use(cors({
    origin: [
        'https://quick-blog-tk5h-a3tprc4kq-foodie-ad5b.vercel.app',
        'https://quick-blog-tau-roan.vercel.app'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Connect to MongoDB
await connectDB()

// Home Route
app.get('/', (req, res) => {
    res.send('Hello from the backend!')
})

// Routes
app.use('/api/admin', adminRouter)
app.use('/api/blogs', blogRouter)

// Server
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
