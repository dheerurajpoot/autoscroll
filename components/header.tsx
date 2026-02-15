'use client';

import { Zap, Github } from 'lucide-react';

export default function Header() {
  return (
    <header className="border-b border-border bg-card px-6 py-4 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
            <Zap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">AutoScroll Pro</h1>
            <p className="text-xs text-muted-foreground">Professional Website Automation Tool</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Version 1.0</p>
            <p className="text-xs text-muted-foreground">Cross-Platform Edition</p>
            <p className="text-xs text-primary">Theme: Dark Mode</p>
          </div>
        </div>
      </div>
    </header>
  );
}
