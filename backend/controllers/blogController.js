
import fs from "fs";
import imagekit from "../config/imageKit.js";
import Blog from "../models/Blog.js";
import Comment from "../models/comments.js";
import main from "../config/gemini.js";

export const addBlog = async (req, res) => {
  try {
    const { title, subtitle, description, category, isPublished } = JSON.parse(req.body.blog);
    const imageFile = req.file;

    if (!title || !description || !category || !imageFile) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const fileBuffer = fs.readFileSync(imageFile.path);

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

    const image = optimizedImageUrl;

    await Blog.create({
      title,
      subtitle,
      description,
      category,
      image,
      isPublished,
    });

    res.status(201).json({
      message: "Blog added successfully",
      success: true
    });

  } catch (error) {
    console.error("Error occurred while adding blog:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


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
    res.status(500).json({ message: "Internal server error" });
  }
};


export const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.status(200).json({
      success: true,
      message: "Single Blog Found",
      blog,
    });

  } catch (error) {
    console.error("Error occurred while fetching blog by ID:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const deleteBlogById = async (req, res) => {
  try {
    const { blogId } = req.body;

    await Blog.findByIdAndDelete(blogId);

    res.status(200).json({
      message: "Blog deleted successfully",
      success: true
    });

  } catch (error) {
    console.error("Error occurred while deleting blog by ID:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const togglePublish = async (req, res) => {
  try {
    const { blogId } = req.body;

    const blog = await Blog.findById(blogId);

    blog.isPublished = !blog.isPublished;

    await blog.save();

    res.status(200).json({
      message: "Blog publish status toggled successfully",
      success: true
    });

  } catch (error) {
    console.error("Error occurred while toggling blog publish status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const addComment = async (req, res) => {
  try {
    const { blog, name, content } = req.body;

    await Comment.create({
      blog,
      name,
      content
    });

    res.status(201).json({
      message: "Comment added successfully",
      success: true
    });

  } catch (error) {
    console.error("Error occurred while adding comment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


// Get approved comments for a particular blog
export const getBlogComments = async (req, res) => {
  try {
    const { blogId } = req.body;

    const comments = await Comment.find({
      blog: blogId,
      isApproved: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      comments
    });

  } catch (error) {
    console.error("Error occurred while fetching blog comments:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


export const generateContent = async (req, res) => {
  try {
    const { prompt } = req.body;

    const content = await main(
      prompt + 'Generate a blog content for this topic in simple text format'
    );

    res.json({
      success: true,
      content
    });

  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
};
