'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { Button } from './ui/Button';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center space-x-8">
          <Link href="/" className="text-xl font-bold tracking-tight">
            LogSpace
          </Link>
          <div className="hidden md:flex space-x-6 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <Link href="/" className="text-foreground hover:text-primary transition-colors">Feed</Link>
            <Link href="/explore" className="hover:text-foreground hover:text-primary transition-colors">Explore</Link>
            <Link href="/topics" className="hover:text-foreground hover:text-primary transition-colors">Topics</Link>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <ThemeToggle />
          {user ? (
            <div className="flex items-center space-x-4">
              <Link href="/posts/new">
                <Button size="sm" className="h-8 text-[10px] uppercase font-bold px-4">New Log</Button>
              </Link>
              <Link href={`/users/${user.username}`}>
                 <div className="w-8 h-8 rounded-full bg-secondary overflow-hidden border border-border hover:border-primary transition-colors">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt="profile" />
                 </div>
              </Link>
              <Button variant="ghost" size="sm" className="text-[10px] uppercase font-bold" onClick={logout}>Logout</Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-[10px] uppercase font-bold">Login</Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="h-8 text-[10px] uppercase font-bold px-4">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
