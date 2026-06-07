'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { LogOut, User as UserIcon, PlusSquare } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold tracking-tighter">
          LogSpace
        </Link>

        <div className="flex items-center space-x-4">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                href="/posts/new"
                className="flex items-center space-x-1 px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:opacity-90"
              >
                <PlusSquare size={18} />
                <span className="hidden sm:inline">New Post</span>
              </Link>
              <Link href={`/users/${user.username}`} className="hover:text-primary transition-colors">
                <UserIcon size={20} />
              </Link>
              <button
                onClick={logout}
                className="hover:text-destructive transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </>
          ) : (
            <div className="space-x-2">
              <Link href="/login" className="px-3 py-1.5 rounded-md hover:bg-accent">
                Login
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
