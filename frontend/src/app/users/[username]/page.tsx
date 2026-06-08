'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Calendar, LayoutGrid, Bookmark } from 'lucide-react';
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
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentPosts = activeTab === 'posts' ? posts : favorites;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="bento-card">
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-8">
          <div className="w-32 h-32 rounded-full bg-secondary border-4 border-background overflow-hidden flex-shrink-0 shadow-lg">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">@{username}</h1>
                <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Community Member</p>
              </div>
              <div className="mt-4 md:mt-0 flex space-x-2 justify-center">
                 <div className="px-3 py-1 bg-secondary/50 rounded-md border border-border text-[10px] font-bold uppercase">Follow</div>
                 <div className="px-3 py-1 bg-primary/10 border border-primary/20 text-primary rounded-md text-[10px] font-bold uppercase">Message</div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Software Enthusiast | Markdown Lover | Sharing logs and thoughts daily in the LogSpace community.
            </p>

            <div className="flex items-center justify-center md:justify-start space-x-6 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
              <span className="flex items-center space-x-1.5">
                <Calendar size={14} className="text-primary" />
                <span>Joined June 2026</span>
              </span>
              <span><strong>{posts.length}</strong> Logs</span>
              <span><strong>0</strong> Followers</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex border-b border-border px-4">
        <button
          onClick={() => setActiveTab('posts')}
          className={clsx(
            "flex items-center space-x-2 px-6 py-4 border-b-2 font-bold uppercase text-[10px] tracking-widest transition-colors",
            activeTab === 'posts' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutGrid size={14} />
          <span>My Logs</span>
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={clsx(
            "flex items-center space-x-2 px-6 py-4 border-b-2 font-bold uppercase text-[10px] tracking-widest transition-colors",
            activeTab === 'favorites' ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          <Bookmark size={14} />
          <span>Bookmarked</span>
        </button>
      </div>

      <div className="space-y-6">
        {currentPosts.length === 0 ? (
          <div className="bento-card text-center py-20 border-dashed border-2 opacity-50">
            <p className="text-xs text-muted-foreground font-bold uppercase">
              {activeTab === 'posts' ? "No public logs found" : "No logs saved yet"}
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
