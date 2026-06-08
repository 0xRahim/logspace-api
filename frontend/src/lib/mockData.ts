import { Post, User } from '@/types';

export const MOCK_USERS: User[] = [
  {
    id: 1,
    username: 'alex_dev',
    profile_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    created_at: '2024-01-15T10:00:00Z'
  },
  {
    id: 2,
    username: 'sarah_design',
    profile_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    created_at: '2024-02-20T14:30:00Z'
  },
  {
    id: 3,
    username: 'mike_code',
    profile_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
    created_at: '2024-03-05T09:15:00Z'
  }
];

export const MOCK_POSTS: Post[] = [
  {
    id: 101,
    title: 'Building a Bento Grid with Tailwind CSS 4',
    content: 'The new Tailwind CSS 4 simplifies a lot of things. In this post, I will show you how to build a responsive Bento grid layout that looks great in both dark and light modes.\n\n![Bento Sample](https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?auto=format&fit=crop&q=80&w=1000)\n\nYou can use grid-template-areas or just standard grid columns and rows.',
    category: 'showcase',
    user_id: 1,
    username: 'alex_dev',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    parent_thread: null,
    likes: 124,
    tags: ['NextJS', 'Tailwind', 'Design']
  },
  {
    id: 102,
    title: 'How to handle JWT authentication in Next.js',
    content: 'Authentication is a critical part of any web application. Using HttpOnly cookies is generally safer than localStorage for storing JWTs.\n\nHere is a simple example of how to implement it... [View Video](https://www.youtube.com/watch?v=dQw4w9WgXcQ)',
    category: 'help',
    user_id: 2,
    username: 'sarah_design',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    parent_thread: null,
    likes: 85,
    tags: ['Auth', 'Security', 'NextJS']
  },
  {
    id: 103,
    title: 'Why I switched to Turbopack',
    content: 'Turbopack is the successor to Webpack. It is much faster and more efficient for large projects.\n\nCheck out this demo of build times:\n\nhttps://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJndndndndndndndndndndndndndndndndndndndndndndndndndmZSZW50ZXJfY29tX2ZlZWR8Mnx8MTcwNTA0OTc5OA/3o7TKSjP3K3f8M9/giphy.gif',
    category: 'general',
    user_id: 3,
    username: 'mike_code',
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    parent_thread: null,
    likes: 210,
    tags: ['BuildTools', 'Performance']
  },
  {
    id: 104,
    title: 'Designing for the Dark Side',
    content: 'Dark mode is not just about inverting colors. It requires careful consideration of contrast and saturation. Using a deep blue-black instead of pure black can often feel more premium.',
    category: 'showcase',
    user_id: 2,
    username: 'sarah_design',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    parent_thread: null,
    likes: 342,
    tags: ['UI', 'UX', 'Design']
  }
];

export const getMockPostById = (id: number) => MOCK_POSTS.find(p => p.id === id);
export const getMockUserByUsername = (username: string) => MOCK_USERS.find(u => u.username === username);
export const getMockPostsByUser = (userId: number) => MOCK_POSTS.filter(p => p.user_id === userId);
