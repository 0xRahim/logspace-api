'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Post, User } from '@/types';
import PostCard from '@/components/PostCard';
import { Loader2, Calendar, MapPin, Link as LinkIcon } from 'lucide-react';
import { getMockUserByUsername, getMockPostsByUser } from '@/lib/mockData';

export default function ProfilePage() {
  const { username } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userRes = await api.get(`/users/${username}`).catch(() => null);
        const postsRes = await api.get(`/users/${username}/posts`).catch(() => null);

        if (userRes && userRes.data && userRes.data.success) {
          setUser(userRes.data.data);
          setPosts(postsRes?.data?.data || []);
        } else {
          // Mock Fallback
          const mockUser = getMockUserByUsername(String(username));
          if (mockUser) {
            setUser(mockUser);
            setPosts(getMockPostsByUser(mockUser.id));
          } else {
             // Generic mock user for unknown usernames
             setUser({
               id: 999,
               username: String(username),
               profile_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
               created_at: new Date().toISOString()
             });
             setPosts([]);
          }
        }
      } catch (err) {
        console.error('Failed to fetch user data, using mock');
      } finally {
        setLoading(false);
      }
    };

    if (username) fetchUserData();
  }, [username]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;
  if (!user) return <div className="text-center py-20 font-bold">User not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bento-card overflow-hidden !p-0">
        <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5"></div>
        <div className="px-8 pb-8 -mt-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="flex items-end space-x-6">
              <div className="w-32 h-32 rounded-2xl bg-secondary border-4 border-background overflow-hidden shadow-xl">
                 <img src={user.profile_url} alt={user.username} className="w-full h-full object-cover" />
              </div>
              <div className="pb-2">
                <h1 className="text-3xl font-bold tracking-tight">@{user.username}</h1>
                <p className="text-muted-foreground text-sm font-medium">Software Engineer & Design Enthusiast</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 mt-8">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Calendar size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Joined {new Date(user.created_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground">
              <MapPin size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">San Francisco, CA</span>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground hover:text-primary cursor-pointer transition-colors">
              <LinkIcon size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">portfolio.dev</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
           <div className="bento-card">
              <h3 className="text-sm font-bold mb-4 uppercase tracking-widest text-muted-foreground">Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-secondary/20 rounded-lg text-center">
                    <p className="text-xl font-bold">{posts.length}</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Logs</p>
                 </div>
                 <div className="p-4 bg-secondary/20 rounded-lg text-center">
                    <p className="text-xl font-bold">1.2k</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Likes</p>
                 </div>
              </div>
           </div>
        </div>

        <div className="md:col-span-2 space-y-6">
           <h3 className="text-lg font-bold flex items-center gap-2">
              Recent Activity
           </h3>
           {posts.length === 0 ? (
             <div className="bento-card border-dashed text-center py-12 opacity-50">
                <p className="text-xs font-bold uppercase text-muted-foreground">No logs published yet</p>
             </div>
           ) : (
             <div className="space-y-6">
               {posts.map(post => (
                 <PostCard key={post.id} post={post} />
               ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
