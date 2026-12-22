import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Post from './models/Post.js';

dotenv.config();

const samplePosts = [
  {
    username: 'maya.studio',
    location: 'Clifton Beach',
    image: 'assets/post-coast.jpg',
    caption: 'Caught the last ten minutes of sunlight before the clouds rolled in. Nothing beats warm coastal tones.',
    likes: 284,
    likedBy: [],
    saved: false,
    comments: [
      { username: 'tariq.lens', text: 'That sky gradient is unreal.' },
      { username: 'zara.ui', text: 'Saving this palette for a UI project!' },
    ],
  },
  {
    username: 'samad.dev',
    location: 'Home Workspace',
    image: 'assets/post-workspace.jpg',
    caption: 'Full-stack Instagram clone wired up with Node, Express, Multer, and MongoDB.',
    likes: 129,
    likedBy: ['samad.dev'],
    saved: true,
    comments: [
      { username: 'hamza.code', text: 'Clean structure—Multer uploads work smoothly.' },
    ],
  },
  {
    username: 'omar.roam',
    location: 'Northern Ridges',
    image: 'assets/post-alpine.jpg',
    caption: 'Started the hike at 5:30 AM and had the entire valley to ourselves for an hour.',
    likes: 412,
    likedBy: [],
    saved: false,
    comments: [
      { username: 'lina.coffee', text: 'Hope you brought a thermos up there!' },
      { username: 'noor.art', text: 'Feels like a painting.' },
    ],
  },
];

async function seed() {
  try {
    await connectDB();
    const count = await Post.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} post(s). Skipping seed.`);
    } else {
      await Post.insertMany(samplePosts);
      console.log(`Seeded ${samplePosts.length} sample posts into MongoDB.`);
    }
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
