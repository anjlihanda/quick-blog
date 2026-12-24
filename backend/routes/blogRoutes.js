
import express from 'express'

import {
    addBlog,
    addComment,
    deleteBlogById,
    generateContent,
    getAllBlogs,
    getBlogById,
    getBlogComments,
    togglePublish
} from '../controllers/blogController.js'

import upload from '../middleware/multer.js'
import auth from '../middleware/auth.js'

const blogRouter = express.Router()

// Add Blog
blogRouter.post('/add', upload.single('image'), auth, addBlog)

// Get All Published Blogs
blogRouter.get('/all', getAllBlogs)

// Get Single Blog
blogRouter.get('/:blogId', getBlogById)

// Delete Blog
blogRouter.post('/delete', auth, deleteBlogById)

// Toggle Publish
blogRouter.post('/toggle-publish', auth, togglePublish)

// Get Blog Comments
blogRouter.post('/comments', getBlogComments)

// Add Comment
blogRouter.post('/add-comment', addComment)

// Generate Blog Content
blogRouter.post('/generate', auth, generateContent)

export default blogRouter
