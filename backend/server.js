import express from 'express'
import 'dotenv/config.js'
import cors from 'cors'
import connectDB from './config/db.js'
import adminRouter from './routes/adminRoutes.js'
import blogRouter from './routes/blogRoutes.js'

const app = express()
// connect to MongoDB
await connectDB()

// middleware
app.use(cors()) 
app.use(express.json())

app.get('/', (req, res) => {
    res.send('Hello from the backend!')
})

app.use('/api/admin', adminRouter)
app.use('/api/blogs', blogRouter)

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`)
})