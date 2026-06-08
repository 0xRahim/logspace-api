'use client';

import { MOCK_POSTS } from '@/lib/mockData';
import PostCard from '@/components/PostCard';
import { Search, Compass } from 'lucide-react';

export default function ExplorePage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Compass className="text-primary" />
            Explore
          </h1>
          <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Discover what&apos;s happening in the community</p>
        </div>

        <div className="relative hidden md:block w-64">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
           <input
            type="text"
            placeholder="Search logs..."
            className="w-full bg-secondary/50 border border-border rounded-full pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
           />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
         {['Trending', 'Most Recent', 'Top Rated', 'Discussions'].map(filter => (
           <button key={filter} className="p-4 bento-card text-center hover:border-primary transition-colors group">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-primary">{filter}</span>
           </button>
         ))}
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold">Featured Logs</h2>
        {MOCK_POSTS.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
