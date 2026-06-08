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
          <div className="hidden md:flex space-x-6 text-sm font-medium text-muted-foreground">
            <Link href="/" className="text-foreground">Dashboard</Link>
            <Link href="/explore" className="hover:text-foreground">Explore</Link>
            <Link href="/topics" className="hover:text-foreground">Topics</Link>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <ThemeToggle />
          {user ? (
            <div className="flex items-center space-x-4">
              <Link href="/posts/new">
                <Button size="sm">New Post</Button>
              </Link>
              <Link href={`/users/${user.username}`}>
                 <div className="w-8 h-8 rounded-full bg-secondary overflow-hidden border border-border">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt="profile" />
                 </div>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>Logout</Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">Login</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
