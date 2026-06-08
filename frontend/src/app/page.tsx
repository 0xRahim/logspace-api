'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Post } from '@/types';
import PostCard from '@/components/PostCard';
import { Loader2, AlertCircle, TrendingUp, Hash } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { MOCK_POSTS } from '@/lib/mockData';

export default function ForumFeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Try to fetch posts from API, but fallback to MOCK_POSTS for visualization
        const response = await api.get('/posts').catch(() => null);

        if (response && response.data && Array.isArray(response.data.data)) {
          setPosts(response.data.data);
        } else {
          // If API fails or returns no data, use mock data
          setPosts(MOCK_POSTS);
        }
      } catch (err) {
        console.error('API fetch failed, using mock data');
        setPosts(MOCK_POSTS);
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
        <p className="mt-4 text-[10px] uppercase font-bold text-muted-foreground">Loading community...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
      {/* Main Content */}
      <div className="md:col-span-8 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Recent Logs</h1>
            <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Latest activity from the community</p>
          </div>
          <Link href="/posts/new">
             <Button size="sm" className="h-9 font-bold px-4">Create Post</Button>
          </Link>
        </div>

        {error && (
          <div className="bento-card bg-red-500/10 border-red-500/20 text-red-500 flex items-center space-x-3">
            <AlertCircle size={20} />
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}

        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>

      {/* Sidebar */}
      <div className="md:col-span-4 space-y-6">
        <div className="bento-card">
           <h3 className="text-sm font-bold flex items-center space-x-2 mb-4">
              <TrendingUp size={16} className="text-primary" />
              <span>Trending Topics</span>
           </h3>
           <div className="space-y-3">
              {[
                { tag: 'NextJS', count: '12.4k' },
                { tag: 'Tailwind', count: '8.2k' },
                { tag: 'BentoUI', count: '5.1k' },
                { tag: 'API', count: '3.9k' },
                { tag: 'LogSpace', count: '2.1k' }
              ].map((item) => (
                <Link key={item.tag} href={`/topics/${item.tag.toLowerCase()}`} className="flex items-center justify-between group">
                  <span className="text-xs font-bold text-muted-foreground group-hover:text-primary transition-colors">#{item.tag}</span>
                  <span className="text-[10px] font-bold text-muted-foreground/50">{item.count}</span>
                </Link>
              ))}
           </div>
        </div>

        <div className="bento-card">
           <h3 className="text-sm font-bold flex items-center space-x-2 mb-4">
              <Hash size={16} className="text-primary" />
              <span>Categories</span>
           </h3>
           <div className="grid grid-cols-2 gap-2">
              {['Showcase', 'Help', 'General', 'Feedback'].map((cat) => (
                <Link key={cat} href={`/topics/${cat.toLowerCase()}`} className="p-3 bg-secondary/30 border border-border rounded-lg text-center hover:border-primary/50 transition-colors">
                  <span className="text-[10px] font-bold uppercase">{cat}</span>
                </Link>
              ))}
           </div>
        </div>

        <div className="bento-card bg-primary/10 border-primary/20">
           <h3 className="text-sm font-bold mb-2">Support LogSpace</h3>
           <p className="text-[10px] text-muted-foreground font-bold uppercase leading-relaxed mb-4">
              Help us keep the community running. Join the membership for exclusive features.
           </p>
           <Button className="w-full h-9 text-[10px] font-bold uppercase tracking-wider">Join Now</Button>
        </div>
      </div>
    </div>
  );
}
