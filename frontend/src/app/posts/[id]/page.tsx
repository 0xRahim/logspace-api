'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Post } from '@/types';
import MarkdownPreview from '@/components/MarkdownPreview';
import { useAuth } from '@/context/AuthContext';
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

  if (loading) return <div className="p-8 text-center">Loading post...</div>;
  if (error || !post) return <div className="p-8 text-center text-red-500">{error || 'Post not found'}</div>;

  const isAuthor = user && post.user_id === user.id;

  return (
    <article className="max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>

      <header className="mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">
          {post.title}
        </h1>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center overflow-hidden border border-border">
               <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user_id}`}
                alt="Avatar"
              />
            </div>
            <div>
              <Link href={`/users/${post.user_id}`} className="font-semibold hover:underline block">
                User {post.user_id}
              </Link>
              <time className="text-sm text-muted-foreground">
                {new Date(post.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </time>
            </div>
          </div>

          {isAuthor && (
            <div className="flex items-center space-x-2">
              <Link
                href={`/posts/${id}/edit`}
                className="p-2 rounded-md border border-border hover:bg-accent transition-colors"
              >
                <Edit size={18} />
              </Link>
              <button
                onClick={handleDelete}
                className="p-2 rounded-md border border-border hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex gap-2 mb-8">
        <span className="px-3 py-1 bg-primary text-primary-foreground rounded-full text-sm font-medium">
          {post.category}
        </span>
        {post.tags?.map(tag => (
          <span key={tag} className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-sm font-medium">
            #{tag}
          </span>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-8 mb-8 shadow-sm">
        <MarkdownPreview content={post.content} />
      </div>

      <footer className="flex items-center justify-between py-6 border-t border-border">
        <div className="flex items-center space-x-8">
          <button className="flex items-center space-x-2 text-muted-foreground hover:text-red-500 transition-colors">
            <Heart size={24} />
            <span className="font-semibold">{post.likes}</span>
          </button>
          <button className="flex items-center space-x-2 text-muted-foreground hover:text-blue-500 transition-colors">
            <MessageSquare size={24} />
            <span className="font-semibold">24</span>
          </button>
        </div>
        <button className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors font-medium">
          <Share2 size={24} />
          <span>Share</span>
        </button>
      </footer>
    </article>
  );
}
