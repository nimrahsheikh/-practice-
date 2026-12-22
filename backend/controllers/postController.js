import mongoose from 'mongoose';
import { removeUploadedFile } from '../middleware/upload.js';
import Post from '../models/Post.js';

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// @desc    Create a new post (supports multipart/form-data via Multer OR JSON)
// @route   POST /api/posts
export async function createPost(req, res, next) {
  try {
    const { username, userAvatar, location, caption } = req.body;
    const image = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.image?.trim();

    if (!image) {
      return res.status(400).json({ message: 'Please upload an image or provide an image URL.' });
    }

    const post = await Post.create({
      username: username?.trim() || 'samad.dev',
      userAvatar: userAvatar?.trim() || '',
      location: location?.trim() || '',
      image,
      caption: caption?.trim() || '',
    });

    return res.status(201).json(post);
  } catch (error) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(error);
  }
}

// @desc    Get all posts (newest first, optional ?q= search and ?username= filter)
// @route   GET /api/posts
export async function getAllPosts(req, res, next) {
  try {
    const filter = {};
    const query = req.query.q?.trim();
    const username = req.query.username?.trim();

    if (query) {
      filter.$or = [
        { username: { $regex: query, $options: 'i' } },
        { caption: { $regex: query, $options: 'i' } },
        { location: { $regex: query, $options: 'i' } },
      ];
    }

    if (username) {
      filter.username = username;
    }

    const posts = await Post.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(posts);
  } catch (error) {
    return next(error);
  }
}

// @desc    Get a single post by ID
// @route   GET /api/posts/:id
export async function getPostById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    return res.status(200).json(post);
  } catch (error) {
    return next(error);
  }
}

// @desc    Update a post (supports optional image replacement via Multer)
// @route   PUT /api/posts/:id
export async function updatePost(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const existing = await Post.findById(id);
    if (!existing) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({ message: 'Post not found.' });
    }

    const oldImage = existing.image;
    let imageReplaced = false;

    if (req.body.caption !== undefined) {
      existing.caption = String(req.body.caption).trim();
    }
    if (req.body.location !== undefined) {
      existing.location = String(req.body.location).trim();
    }
    if (req.file) {
      existing.image = `/uploads/${req.file.filename}`;
      imageReplaced = true;
    } else if (req.body.image !== undefined) {
      const trimmed = String(req.body.image).trim();
      if (!trimmed) {
        return res.status(400).json({ message: 'Image URL or path cannot be empty.' });
      }
      existing.image = trimmed;
      imageReplaced = trimmed !== oldImage;
    }

    const updatedPost = await existing.save();

    if (imageReplaced) {
      removeUploadedFile(oldImage);
    }

    return res.status(200).json(updatedPost);
  } catch (error) {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
    return next(error);
  }
}

// @desc    Delete a post by ID (and remove uploaded file from disk)
// @route   DELETE /api/posts/:id
export async function deletePost(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const deletedPost = await Post.findByIdAndDelete(id);
    if (!deletedPost) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    removeUploadedFile(deletedPost.image);

    return res.status(200).json({
      message: 'Post deleted successfully.',
      id: deletedPost._id,
    });
  } catch (error) {
    return next(error);
  }
}

// @desc    Like / unlike a post
// @route   PATCH /api/posts/:id/like
export async function toggleLike(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const username = req.body?.username?.trim() || 'samad.dev';
    const forceLike = Boolean(req.body?.forceLike);

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const alreadyLiked = post.likedBy.includes(username);
    if (alreadyLiked && !forceLike) {
      post.likedBy = post.likedBy.filter((u) => u !== username);
      post.likes = Math.max(0, post.likes - 1);
    } else if (!alreadyLiked) {
      post.likedBy.push(username);
      post.likes += 1;
    }

    await post.save();
    return res.status(200).json(post);
  } catch (error) {
    return next(error);
  }
}

// @desc    Save / unsave a post
// @route   PATCH /api/posts/:id/save
export async function toggleSave(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.saved = !post.saved;
    await post.save();
    return res.status(200).json(post);
  } catch (error) {
    return next(error);
  }
}

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
export async function addComment(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid post ID.' });
    }

    const username = req.body?.username?.trim() || 'samad.dev';
    const text = req.body?.text?.trim();

    if (!text) {
      return res.status(400).json({ message: 'Comment text is required.' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.comments.push({ username, text });
    await post.save();

    return res.status(201).json(post);
  } catch (error) {
    return next(error);
  }
}

// @desc    Delete a comment from a post
// @route   DELETE /api/posts/:id/comments/:commentId
export async function deleteComment(req, res, next) {
  try {
    const { id, commentId } = req.params;
    if (!isValidObjectId(id) || !isValidObjectId(commentId)) {
      return res.status(400).json({ message: 'Invalid post or comment ID.' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const comment = post.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    comment.deleteOne();
    await post.save();

    return res.status(200).json(post);
  } catch (error) {
    return next(error);
  }
}
