'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import MarkdownPreview from '@/components/MarkdownPreview';
import { Save, Eye, Edit3, ArrowLeft } from 'lucide-react';

export default function EditPostPage() {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [error, setError] = useState('');
  const [loadingPost, setLoadingPost] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    const fetchPost = async () => {
      try {
        const response = await api.get(`/posts/${id}`);
        if (response.data.success) {
          const post = response.data.data;
          if (user && post.user_id !== user.id) {
             router.push(`/posts/${id}`);
             return;
          }
          setTitle(post.title);
          setContent(post.content);
          setCategory(post.category);
          setTags(post.tags?.join(', ') || '');
        }
      } catch (err) {
        setError('Failed to load post for editing');
      } finally {
        setLoadingPost(false);
      }
    };

    if (id && user) fetchPost();
  }, [id, user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await api.put(`/posts/${id}`, {
        title,
        content,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
        parent_thread: null
      });

      if (response.data.success) {
        router.push(`/posts/${id}`);
      } else {
        setError(response.data.message || 'Failed to update post');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || loadingPost) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="flex items-center space-x-2 text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Edit Post</h1>
        <button
          type="button"
          onClick={() => setIsPreview(!isPreview)}
          className="flex items-center space-x-2 px-4 py-2 border border-border rounded-md hover:bg-accent transition"
        >
          {isPreview ? <Edit3 size={18} /> : <Eye size={18} />}
          <span>{isPreview ? 'Edit' : 'Preview'}</span>
        </button>
      </div>

      {error && <div className="p-4 mb-6 text-red-500 bg-red-100 rounded-md">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {!isPreview ? (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 border rounded-md bg-background border-border text-lg font-semibold"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2 border rounded-md bg-background border-border"
                >
                  <option value="General">General</option>
                  <option value="Technology">Technology</option>
                  <option value="Showcase">Showcase</option>
                  <option value="Question">Question</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full p-2 border rounded-md bg-background border-border"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Content (Markdown supported)</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3 border rounded-md bg-background border-border font-mono h-80"
                required
              />
            </div>
          </>
        ) : (
          <div className="p-6 border rounded-lg bg-card min-h-[400px]">
             <h2 className="text-3xl font-bold mb-4">{title}</h2>
             <MarkdownPreview content={content || '*No content*'} />
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            <Save size={18} />
            <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
