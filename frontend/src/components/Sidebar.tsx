'use client';

import Link from 'next/link';
import { Home, Compass, Bookmark, Hash } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const navItems = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Explore', href: '/explore', icon: Compass },
  { name: 'Favorites', href: '/favorites', icon: Bookmark },
  { name: 'Topics', href: '/topics', icon: Hash },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-64 h-[calc(100vh-3.5rem)] sticky top-14 p-4 border-r border-border overflow-y-auto">
      <div className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={twMerge(
              'flex items-center space-x-3 px-3 py-2 rounded-md transition-colors',
              pathname === item.href
                ? 'bg-accent text-accent-foreground font-semibold'
                : 'hover:bg-accent/50'
            )}
          >
            <item.icon size={20} />
            <span>{item.name}</span>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="px-3 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Suggested Topics
        </h3>
        <div className="mt-2 space-y-1">
          {['Technology', 'Design', 'Programming', 'AI'].map((topic) => (
            <Link
              key={topic}
              href={`/topics/${topic.toLowerCase()}`}
              className="block px-3 py-1.5 text-sm rounded-md hover:bg-accent/50 transition-colors"
            >
              #{topic}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
