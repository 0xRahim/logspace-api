'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import MarkdownPreview from '@/components/MarkdownPreview';
import { Button } from '@/components/ui/Button';
import { Save, Eye, Edit3 } from 'lucide-react';

export default function NewPostPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await api.post('/posts/new', {
        title,
        content,
        category,
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag !== ''),
        parent_thread: null
      });

      if (response.data.success) {
        router.push(`/posts/${response.data.data.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create New Post</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsPreview(!isPreview)}
          className="flex items-center space-x-2"
        >
          {isPreview ? <Edit3 size={16} /> : <Eye size={16} />}
          <span>{isPreview ? 'Edit' : 'Preview'}</span>
        </Button>
      </div>

      {error && <div className="p-4 mb-6 text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {!isPreview ? (
          <div className="space-y-6">
            <div className="bento-card">
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-background border border-border rounded-md px-4 py-3 text-lg font-bold focus:outline-none focus:ring-1 focus:ring-primary/50"
                placeholder="Give your post a title..."
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bento-card">
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                >
                  <option value="General">General</option>
                  <option value="Technology">Technology</option>
                  <option value="Showcase">Showcase</option>
                </select>
              </div>
              <div className="bento-card">
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-2">Tags</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:outline-none"
                  placeholder="nextjs, bento, ui"
                />
              </div>
            </div>

            <div className="bento-card">
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-2">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-background border border-border rounded-md px-4 py-4 text-sm font-mono h-96 focus:outline-none"
                placeholder="Write in Markdown... Paste image/video URLs to embed them."
                required
              />
            </div>
          </div>
        ) : (
          <div className="bento-card min-h-[500px]">
             <h2 className="text-3xl font-bold mb-6">{title || 'Untitled Post'}</h2>
             <MarkdownPreview content={content || '*No content yet*'} />
          </div>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="px-8 h-12"
          >
            {isSubmitting ? 'Publishing...' : 'Publish Post'}
          </Button>
        </div>
      </form>
    </div>
  );
}
