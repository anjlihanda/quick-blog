import jwt from 'jsonwebtoken'
import Comment from '../models/comments.js'
import Blog from '../models/Blog.js'

export const adminLogin = async (req, res) => {
    try{
        const { email, password } = req.body
        if(email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD){
            return res.status(401).json({ message: 'Invalid email or password' })
        }
        const token = jwt.sign({email}, process.env.JWT_SECRET, { expiresIn: '1h' })
        res.status(200).json({ success : true,
            message : 'Login Successfully..',
            token })

    }
    catch(error){
        console.error('Error occurred while admin login:', error)
        res.status(500).json({ message: 'Internal server error' })
    }
}

export const getAllBlogAdmin = async (req, res) => {
    try{
        const blogs = await Blog.find({}).sort({ createdAt: -1 })
        res.status(200).json({
            success : true ,
            blogs
        })
    }
    catch(error){
        console.error('Error occurred while fetching all blogs:', error)
        res.status(500).json({ message: 'Internal server error' })
    }
}

export const getAllComments = async (req,res)=>{
    try{
        const comments = await Comment.find({}).populate('blog').sort({createdAt : -1})
        res.status(200).json(comments)
    }
    catch(error){
          console.error('Error occurred while fetching all comments:', error)
        res.status(500).json({ message: 'Internal server error' })
    }
}

export const getDashboard =  async(req,res)=>{
    try {
          const recentBlogs = await Blog.find({}).sort({createdAt : -1}).limit(5)
          const blogs = await Blog.countDocuments()      
          const comments = await Comment.countDocuments()      
          const drafts = await Blog.countDocuments({isPublished : false})
          const dashboardData = {
            blogs, comments , drafts , recentBlogs
          } 
          res.json({
            success : true,
            dashboardData
          })     
    } catch (error) {
        res.json({
            success : false,
            message : error.message
        })
    }

}

export const deleteCommentById =  async(req,res)=>{
    try {
        const {id} = req.body
        await Comment.findByIdAndDelete(id)
        res.json({success : true, message : 'Blog Deleted Successfully..'})
    } catch (error) {
         res.json({
            success : false,
            message : error.message
        })
    }
}
export const approveCommentById =  async(req,res)=>{
    try {
        const {id} = req.body
        await Comment.findByIdAndUpdate(id, {isApproved : true})
        res.json({success : true, message : 'Comment approved Successfully..'})
    } catch (error) {
         res.json({
            success : false,
            message : error.message
        })
    }
}


