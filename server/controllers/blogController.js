const BlogPost = require("../model/BlogPost");

// @desc    Get all blog posts
// @route   GET /api/blogs
// @access  Public
const getBlogPosts = async (req, res) => {
  try {
    const blogs = await BlogPost.find({ storeId: req.store._id })
      .populate("author", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json(blogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single blog post by id
// @route   GET /api/blogs/:id
// @access  Public
const getBlogPostById = async (req, res) => {
  try {
    const blog = await BlogPost.findOne({
      _id: req.params.id,
      storeId: req.store._id,
    }).populate("author", "name email");
    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }
    res.status(200).json(blog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new blog post
// @route   POST /api/blogs
// @access  Private (admin)
const createBlogPost = async (req, res) => {
  try {
    if (!req.body.title) {
      return res.status(400).json({ message: "Blog post title is required" });
    }

    const payload = { ...req.body, storeId: req.store._id, author: req.user?._id };
    if (payload.visibility === "visible" && !payload.publishedAt) {
      payload.publishedAt = new Date();
    }

    const blog = await BlogPost.create(payload);
    res.status(201).json(blog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a blog post
// @route   PUT /api/blogs/:id
// @access  Private (admin)
const updateBlogPost = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.visibility === "visible" && !updates.publishedAt) {
      updates.publishedAt = new Date();
    }

    delete updates.storeId;
    const blog = await BlogPost.findOneAndUpdate(
      { _id: req.params.id, storeId: req.store._id },
      updates,
      {
      new: true,
      runValidators: true,
      },
    );
    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }
    res.status(200).json(blog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a blog post
// @route   DELETE /api/blogs/:id
// @access  Private (admin)
const deleteBlogPost = async (req, res) => {
  try {
    const blog = await BlogPost.findOneAndDelete({
      _id: req.params.id,
      storeId: req.store._id,
    });
    if (!blog) {
      return res.status(404).json({ message: "Blog post not found" });
    }
    res.status(200).json({ message: "Blog post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
};
