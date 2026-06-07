'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Loader2, Calendar, LayoutGrid, Bookmark } from 'lucide-react';
import { clsx } from 'clsx';

export default function ProfilePage() {
  const { username } = useParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [favorites, setFavorites] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'favorites'>('posts');

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const [postsRes, favoritesRes] = await Promise.all([
          api.get(`/users/${username}/posts`),
          api.get(`/users/${username}/favorites`).catch(() => ({ data: [] }))
        ]);
        setPosts(Array.isArray(postsRes.data) ? postsRes.data : []);
        setFavorites(Array.isArray(favoritesRes.data) ? favoritesRes.data : []);
      } catch (err) {
        console.error('Failed to fetch user data', err);
      } finally {
        setLoading(false);
      }
    };

    if (username) fetchUserData();
  }, [username]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentPosts = activeTab === 'posts' ? posts : favorites;

  return (
    <div className="max-w-4xl mx-auto">
      <header className="bg-card border border-border rounded-xl p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-8">
          <div className="w-32 h-32 rounded-full bg-accent border-4 border-background overflow-hidden flex-shrink-0 shadow-md">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold mb-2">@{username}</h1>
            <p className="text-muted-foreground mb-4 max-w-lg">
              Software Enthusiast | Markdown Lover | Sharing logs and thoughts daily.
            </p>
            <div className="flex items-center justify-center md:justify-start space-x-4 text-sm text-muted-foreground">
              <span className="flex items-center space-x-1">
                <Calendar size={16} />
                <span>Joined {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
              </span>
              <span><strong>{posts.length}</strong> Posts</span>
              <span><strong>0</strong> Followers</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex border-b border-border mb-6">
        <button
          onClick={() => setActiveTab('posts')}
          className={clsx(
            "flex items-center space-x-2 px-6 py-3 border-b-2 font-medium transition-colors",
            activeTab === 'posts' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutGrid size={18} />
          <span>Posts</span>
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={clsx(
            "flex items-center space-x-2 px-6 py-3 border-b-2 font-medium transition-colors",
            activeTab === 'favorites' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Bookmark size={18} />
          <span>Favorites</span>
        </button>
      </div>

      <div className="space-y-6">
        {currentPosts.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
            <p className="text-muted-foreground">
              {activeTab === 'posts' ? "This user hasn't posted anything yet." : "This user doesn't have any favorites yet."}
            </p>
          </div>
        ) : (
          currentPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </div>
  );
}
