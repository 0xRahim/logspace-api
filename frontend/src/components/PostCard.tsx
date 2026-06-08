import Link from 'next/link';
import { Post } from '@/types';
import { MessageSquare, Heart, Share2, MoreHorizontal } from 'lucide-react';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const displayName = post.username || `User ${post.user_id}`;

  return (
    <div className="bento-card hover:border-primary/50 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-secondary overflow-hidden border border-border">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}`}
              alt="Avatar"
            />
          </div>
          <div>
            <Link href={`/users/${displayName}`} className="text-sm font-bold hover:text-primary transition-colors">
              {displayName}
            </Link>
            <p className="text-[10px] text-muted-foreground uppercase font-medium">
              {new Date(post.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal size={18} />
        </button>
      </div>

      <Link href={`/posts/${post.id}`} className="block group mb-4">
        <h2 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
          {post.title}
        </h2>
        <div className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
          {post.content.replace(/!\[.*\]\(.*\)/g, '[Image]').replace(/https?:\/\/\S+/g, '[Link]')}
        </div>
      </Link>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-bold uppercase border border-primary/20">
          {post.category}
        </span>
        {post.tags?.map(tag => (
          <span key={tag} className="text-[10px] text-muted-foreground font-medium">#{tag}</span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center space-x-6">
          <button className="flex items-center space-x-1.5 text-muted-foreground hover:text-red-500 transition-colors group">
            <Heart size={18} className="group-hover:fill-red-500/20" />
            <span className="text-xs font-bold">{post.likes}</span>
          </button>
          <button className="flex items-center space-x-1.5 text-muted-foreground hover:text-primary transition-colors">
            <MessageSquare size={18} />
            <span className="text-xs font-bold">12</span>
          </button>
        </div>
        <button className="text-muted-foreground hover:text-foreground transition-colors">
          <Share2 size={18} />
        </button>
      </div>
    </div>
  );
}
