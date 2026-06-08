'use client';

import Link from 'next/link';
import { Hash, TrendingUp, Users, MessageSquare } from 'lucide-react';

export default function TopicsPage() {
  const topics = [
    { name: 'NextJS', category: 'Development', posts: '12.4k', growth: '+15%', icon: <Hash size={20} /> },
    { name: 'Tailwind', category: 'Design', posts: '8.2k', growth: '+10%', icon: <TrendingUp size={20} /> },
    { name: 'DesignSystem', category: 'Design', posts: '3.1k', growth: '+25%', icon: <Users size={20} /> },
    { name: 'TypeScript', category: 'Development', posts: '15.9k', growth: '+5%', icon: <MessageSquare size={20} /> },
    { name: 'BentoUI', category: 'Design', posts: '2.4k', growth: '+40%', icon: <Hash size={20} /> },
    { name: 'LogSpace', category: 'Meta', posts: '1.2k', growth: '+100%', icon: <TrendingUp size={20} /> },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Topics</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Explore by category and interest</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {topics.map((topic) => (
          <Link key={topic.name} href={`/topics/${topic.name.toLowerCase()}`} className="bento-card hover:border-primary/50 transition-all group">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                   {topic.icon}
                </div>
                <div>
                  <h3 className="font-bold text-lg">#{topic.name}</h3>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{topic.category}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-teal-500">{topic.growth}</span>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">{topic.posts} posts</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
