import Link from 'next/link';
import { Post } from '@/types';
import { MessageSquare, Heart, Share2, MoreHorizontal } from 'lucide-react';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4 hover:border-primary/50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center overflow-hidden">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user_id}`}
              alt="Avatar"
            />
          </div>
          <div>
            <Link href={`/users/${post.user_id}`} className="text-sm font-semibold hover:underline">
              User {post.user_id}
            </Link>
            <p className="text-xs text-muted-foreground">
              {new Date(post.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <Link href={`/posts/${post.id}`} className="group">
        <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
          {post.title}
        </h2>
        <div className="text-muted-foreground text-sm line-clamp-3 mb-4">
          {post.content}
        </div>
      </Link>

      <div className="flex items-center space-x-2 mb-4">
        <span className="px-2 py-0.5 bg-accent text-accent-foreground rounded text-xs">
          {post.category}
        </span>
        {post.tags?.map(tag => (
          <span key={tag} className="text-xs text-muted-foreground">#{tag}</span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center space-x-6">
          <button className="flex items-center space-x-1.5 text-muted-foreground hover:text-red-500 transition-colors">
            <Heart size={18} />
            <span className="text-sm font-medium">{post.likes}</span>
          </button>
          <button className="flex items-center space-x-1.5 text-muted-foreground hover:text-blue-500 transition-colors">
            <MessageSquare size={18} />
            <span className="text-sm font-medium">12</span>
          </button>
        </div>
        <button className="text-muted-foreground hover:text-foreground transition-colors">
          <Share2 size={18} />
        </button>
      </div>
    </div>
  );
}
