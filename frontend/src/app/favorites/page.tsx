'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Loader2, Heart } from 'lucide-react';
import { MOCK_POSTS } from '@/lib/mockData';

export default function FavoritesPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const response = await api.get('/users/me/favorites').catch(() => null);
        if (response && response.data && response.data.success) {
           setPosts(response.data.data || []);
        } else {
           // Fallback to a subset of mock posts
           setPosts([MOCK_POSTS[0], MOCK_POSTS[3]]);
        }
      } catch (err) {
        console.error('Failed to fetch favorites, using mock');
        setPosts([MOCK_POSTS[0], MOCK_POSTS[3]]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Heart className="text-red-500 fill-red-500" />
          Your Favorites
        </h1>
        <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Logs you&apos;ve saved for later</p>
      </div>

      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
