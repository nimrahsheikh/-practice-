import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Comment username is required'],
      trim: true,
      maxlength: 40,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

const postSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
      default: 'samad.dev',
      maxlength: 40,
    },
    userAvatar: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: 60,
    },
    image: {
      type: String,
      required: [true, 'Image URL or path is required'],
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2200,
    },
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    likedBy: {
      type: [String],
      default: [],
    },
    saved: {
      type: Boolean,
      default: false,
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Post = mongoose.model('Post', postSchema);

export default Post;
