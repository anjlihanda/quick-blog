
import imagekit from "../config/imageKit.js";
import Blog from "../models/Blog.js";
import Comment from "../models/comments.js";
import main from "../config/gemini.js";

// Add Blog
export const addBlog = async (req, res) => {
    try {
        if (!req.body.blog || !req.file) {
            return res.status(400).json({
                success: false,
                message: "Blog details and image are required"
            });
        }

        const {
            title,
            subtitle,
            description,
            category,
            isPublished
        } = JSON.parse(req.body.blog);

        const imageFile = req.file;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Upload image to ImageKit using memory buffer
        const response = await imagekit.upload({
            file: imageFile.buffer,
            fileName: imageFile.originalname,
            folder: "/blogs"
        });

        const optimizedImageUrl = imagekit.url({
            path: response.filePath,
            transformation: [
                { quality: "auto" },
                { format: "webp" },
                { height: "1280" }
            ]
        });

        // Save blog in MongoDB
        await Blog.create({
            title,
            subtitle,
            description,
            category,
            image: optimizedImageUrl,
            isPublished
        });

        return res.status(201).json({
            success: true,
            message: "Blog added successfully"
        });

    } catch (error) {
        console.error("Add Blog Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get All Published Blogs
export const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({
            isPublished: true
        });

        res.status(200).json({
            success: true,
            message: "All Blogs",
            blogs
        });

    } catch (error) {
        console.error("Get Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Get Blog By ID
export const getBlogById = async (req, res) => {
    try {
        const { blogId } = req.params;

        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Single Blog Found",
            blog
        });

    } catch (error) {
        console.error("Get Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Delete Blog
export const deleteBlogById = async (req, res) => {
    try {
        const { blogId } = req.body;

        await Blog.findByIdAndDelete(blogId);

        res.status(200).json({
            success: true,
            message: "Blog deleted successfully",
            success: true
        });

    } catch (error) {
        console.error("Delete Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Toggle Publish
export const togglePublish = async (req, res) => {
    try {
        const { blogId } = req.body;

        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        blog.isPublished = !blog.isPublished;

        await blog.save();

        res.status(200).json({
            success: true,
            message: "Blog publish status toggled successfully"
        });

    } catch (error) {
        console.error("Toggle Publish Error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Add Comment
export const addComment = async (req, res) => {
    try {
        const { blog, name, content } = req.body;

        await Comment.create({
            blog,
            name,
            content
        });

        res.status(201).json({
            success: true,
            message: "Comment added successfully"
        });

    } catch (error) {
        console.error("Add Comment Error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Get Approved Blog Comments
export const getBlogComments = async (req, res) => {
    try {
        const { blogId } = req.body;

        const comments = await Comment.find({
            blog: blogId,
            isApproved: true
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            comments
        });

    } catch (error) {
        console.error("Get Comments Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Generate Blog Content
export const generateContent = async (req, res) => {
    try {
        const { prompt } = req.body;

        const content = await main(
            prompt + " Generate a blog content for this topic in simple text format"
        );

        res.status(200).json({
            success: true,
            content
        });

    } catch (error) {
        console.error("Generate Content Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
