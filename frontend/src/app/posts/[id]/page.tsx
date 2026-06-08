'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Post } from '@/types';
import MarkdownPreview from '@/components/MarkdownPreview';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Heart, MessageSquare, Share2, ArrowLeft, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await api.get(`/posts/${id}`);
        if (response.data.success) {
          setPost(response.data.data);
        } else {
          setError(response.data.message || 'Post not found');
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load post');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      const response = await api.delete(`/posts/${id}`);
      if (response.data.success) {
        router.push('/');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete post');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin" /></div>;
  if (error || !post) return <div className="p-8 text-center text-red-500 font-bold">{error || 'Post not found'}</div>;

  const isAuthor = user && post.user_id === user.id;

  return (
    <article className="max-w-4xl mx-auto space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft size={16} className="mr-2" />
        <span className="text-[10px] uppercase font-bold">Back to feed</span>
      </Button>

      <div className="bento-card">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-secondary overflow-hidden border border-border">
                 <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user_id}`}
                  alt="Avatar"
                />
              </div>
              <div>
                <Link href={`/users/${post.user_id}`} className="font-bold hover:text-primary transition-colors block">
                  User {post.user_id}
                </Link>
                <p className="text-[10px] text-muted-foreground font-bold uppercase">
                  Published {new Date(post.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {isAuthor && (
              <div className="flex items-center space-x-2">
                <Link href={`/posts/${id}/edit`}>
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                    <Edit size={14} />
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                  onClick={handleDelete}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            )}
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight mb-4">
            {post.title}
          </h1>

          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-bold uppercase border border-primary/20">
              {post.category}
            </span>
            {post.tags?.map(tag => (
              <span key={tag} className="text-[10px] text-muted-foreground font-bold">#{tag}</span>
            ))}
          </div>
        </header>

        <div className="bg-secondary/10 border border-border rounded-xl p-8 mb-8 shadow-inner">
          <MarkdownPreview content={post.content} />
        </div>

        <footer className="flex items-center justify-between py-4 border-t border-border">
          <div className="flex items-center space-x-8">
            <button className="flex items-center space-x-2 text-muted-foreground hover:text-red-500 transition-colors group">
              <Heart size={20} className="group-hover:fill-red-500/20" />
              <span className="font-bold text-sm">{post.likes}</span>
            </button>
            <button className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors">
              <MessageSquare size={20} />
              <span className="font-bold text-sm">24</span>
            </button>
          </div>
          <button className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors font-bold uppercase text-[10px]">
            <Share2 size={18} />
            <span>Share Log</span>
          </button>
        </footer>
      </div>

      <div className="bento-card bg-secondary/5 border-dashed border-2 text-center py-12">
         <p className="text-xs text-muted-foreground font-bold uppercase">Comments coming soon</p>
      </div>
    </article>
  );
}

function Loader2({ className }: { className?: string }) {
  return <div className={`w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin ${className}`} />;
}
