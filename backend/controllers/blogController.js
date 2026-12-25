
import fs from "fs";
import imagekit from "../config/imageKit.js";
import Blog from "../models/Blog.js";
import Comment from "../models/comments.js";
import main from "../config/gemini.js";

// Add Blog
export const addBlog = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      description,
      category,
      isPublished,
    } = JSON.parse(req.body.blog);

    const imageFile = req.file;

    if (!title || !description || !category || !imageFile) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Support memoryStorage and diskStorage
    const fileBuffer = imageFile.buffer || fs.readFileSync(imageFile.path);

    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: imageFile.originalname,
      folder: "/blogs",
    });

    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        { quality: "auto" },
        { format: "webp" },
        { height: "1280" },
      ],
    });

    await Blog.create({
      title,
      subtitle,
      description,
      category,
      image: optimizedImageUrl,
      isPublished,
    });

    res.status(201).json({
      success: true,
      message: "Blog added successfully",
    });

  } catch (error) {
    console.error("Error occurred while adding blog:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get All Blogs
export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isPublished: true });

    res.status(200).json({
      success: true,
      message: "All Blogs",
      blogs,
    });

  } catch (error) {
    console.error("Error occurred while fetching blogs:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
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
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Single Blog Found",
      blog,
    });

  } catch (error) {
    console.error("Error occurred while fetching blog by ID:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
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
    });

  } catch (error) {
    console.error("Error occurred while deleting blog:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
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
        message: "Blog not found",
      });
    }

    blog.isPublished = !blog.isPublished;
    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog publish status toggled successfully",
    });

  } catch (error) {
    console.error("Error occurred while toggling blog:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Add Comment
export const addComment = async (req, res) => {
  try {
    const { blog, name, content } = req.body;

    if (!blog || !name?.trim() || !content?.trim()) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const blogExists = await Blog.findById(blog);

    if (!blogExists) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    await Comment.create({
      blog,
      name: name.trim(),
      content: content.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
    });

  } catch (error) {
    console.error("Error occurred while adding comment:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get Blog Comments
export const getBlogComments = async (req, res) => {
  try {
    const blogId = req.body.blogId || req.params.blogId;

    if (!blogId) {
      return res.status(400).json({
        success: false,
        message: "Blog ID is required",
      });
    }

    const comments = await Comment.find({
      blog: blogId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      comments,
    });

  } catch (error) {
    console.error("Error occurred while fetching blog comments:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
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

    res.json({
      success: true,
      content,
    });

  } catch (error) {
    console.error("Generate content error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
