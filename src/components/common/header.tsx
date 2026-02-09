'use client';

import Link from 'next/link';
import { CodeXml, Home, LayoutDashboard, Rocket } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function AppHeader() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <CodeXml className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block">
              CodeRefine AI
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm md:flex">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'transition-colors hover:text-foreground/80',
                  pathname === href ? 'text-foreground' : 'text-foreground/60'
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        
        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center gap-2 md:hidden">
            {navLinks.map(({ href, label, icon: Icon }) => (
                <Button key={href} variant={pathname === href ? "secondary" : "ghost"} size="icon" asChild>
                    <Link href={href} aria-label={label}>
                        <Icon className="h-5 w-5"/>
                    </Link>
                </Button>
            ))}
          </nav>
          <Button asChild>
            <Link href="/get-started">
              <Rocket className="mr-2 h-4 w-4" /> Get Started
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
