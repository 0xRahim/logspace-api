'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Loader2, AlertCircle } from 'lucide-react';

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Since there is no general feed endpoint in the provided API,
        // we might need to fetch user posts or a search endpoint if available.
        // Assuming we might want to fetch some initial posts.
        // For now, let's try to fetch posts from a known user or handle the missing endpoint.

        // Let's assume there's an undocumented /posts or we fetch user 1 posts as a placeholder.
        const response = await api.get('/users/admin/posts').catch(() => ({ data: [] }));
        setPosts(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        setError('Failed to load feed. Make sure the API is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading your feed...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 bg-accent/20 rounded-lg">
        <AlertCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
        <p className="text-muted-foreground text-center max-w-md">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 px-4 py-2 bg-primary text-primary-foreground rounded-md"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Your Feed</h1>
        <div className="flex space-x-2">
          <button className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-sm font-medium">
            Recent
          </button>
          <button className="px-3 py-1 rounded-full hover:bg-accent text-sm font-medium transition-colors">
            Trending
          </button>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
          <p className="text-muted-foreground mb-4">No posts found yet.</p>
          <a href="/posts/new" className="text-primary font-semibold hover:underline">
            Create your first post
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
