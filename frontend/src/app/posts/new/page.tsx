'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import MarkdownPreview from '@/components/MarkdownPreview';

export default function CreatePostPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/posts', { title, content, category });
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Log</h1>
        <p className="text-[10px] text-muted-foreground uppercase font-bold mt-1">Share your thoughts with the community</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bento-card space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Log title..."
                className="w-full bg-secondary/50 border border-border rounded-md h-10 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-md h-10 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="general">General</option>
                <option value="showcase">Showcase</option>
                <option value="help">Help</option>
                <option value="feedback">Feedback</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-bold text-muted-foreground">Content (Markdown)</label>
                <button
                  type="button"
                  onClick={() => setPreview(!preview)}
                  className="text-[10px] uppercase font-bold text-primary hover:underline md:hidden"
                >
                  {preview ? 'Edit' : 'Preview'}
                </button>
              </div>
              <textarea
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your log... You can include ![Image](url) or video links."
                rows={12}
                className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            {error && <p className="text-xs text-red-500 font-bold">{error}</p>}

            <div className="flex space-x-3 pt-2">
              <Button type="submit" disabled={loading} className="flex-1 font-bold">
                {loading ? 'Publishing...' : 'Publish Log'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            </div>
          </div>
        </form>

        <div className={`space-y-6 ${!preview && 'hidden md:block'}`}>
           <div className="bento-card min-h-full">
              <label className="text-[10px] uppercase font-bold text-muted-foreground mb-4 block">Live Preview</label>
              {title && <h2 className="text-xl font-bold mb-4">{title}</h2>}
              {content ? (
                <MarkdownPreview content={content} />
              ) : (
                <p className="text-xs text-muted-foreground italic">Markdown content will appear here...</p>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
