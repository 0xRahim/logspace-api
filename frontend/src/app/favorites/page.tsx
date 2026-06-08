'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Loader2, Heart } from 'lucide-react';

export default function FavoritesPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const response = await api.get('/users/me/favorites');
        setPosts(response.data.data || []);
      } catch (err) {
        console.error('Failed to fetch favorites', err);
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

      {posts.length === 0 ? (
        <div className="bento-card text-center py-20 opacity-50 border-dashed border-2">
          <p className="text-muted-foreground font-bold uppercase text-xs">You haven&apos;t favorited any logs yet</p>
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
