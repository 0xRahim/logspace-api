'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import MarkdownPreview from '@/components/MarkdownPreview';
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
      } else {
        setError(response.data.message || 'Failed to create post');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Create New Post</h1>
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => setIsPreview(!isPreview)}
            className="flex items-center space-x-2 px-4 py-2 border border-border rounded-md hover:bg-accent transition"
          >
            {isPreview ? (
              <>
                <Edit3 size={18} />
                <span>Edit</span>
              </>
            ) : (
              <>
                <Eye size={18} />
                <span>Preview</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && <div className="p-4 mb-6 text-red-500 bg-red-100 dark:bg-red-900/20 rounded-md border border-red-200 dark:border-red-800">{error}</div>}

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
                placeholder="Post Title"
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
                  placeholder="nextjs, tailwind, markdown"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Content (Markdown supported)</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full p-3 border rounded-md bg-background border-border font-mono h-80"
                placeholder="Write your thoughts here... Use markdown for images, videos, and links."
                required
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Tip: Paste image or video URLs to embed them. Markdown syntax supported: **bold**, *italic*, [link](url), ![image](url).
              </p>
            </div>
          </>
        ) : (
          <div className="p-6 border rounded-lg bg-card min-h-[400px]">
             <h2 className="text-3xl font-bold mb-4">{title || 'Untitled Post'}</h2>
             <div className="flex gap-2 mb-6">
               {category && <span className="px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 rounded text-xs">{category}</span>}
               {tags.split(',').map(tag => tag.trim()).filter(t => t).map(tag => (
                 <span key={tag} className="text-xs text-muted-foreground">#{tag}</span>
               ))}
             </div>
             <MarkdownPreview content={content || '*No content yet*'} />
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            <Save size={18} />
            <span>{isSubmitting ? 'Publishing...' : 'Publish Post'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
