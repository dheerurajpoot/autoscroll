'use client';

import { useState, useEffect } from 'react';
import Dashboard from '@/components/dashboard';
import { ErrorBoundary } from '@/components/error-boundary';

export default function Page() {
  const [isElectron, setIsElectron] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Check if running in Electron
    const electron = typeof window !== 'undefined' && (window as any).electronAPI;
    setIsElectron(!!electron);
  }, []);

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center p-8 bg-card border border-border rounded-lg shadow-lg">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 bg-primary-foreground rounded-full animate-pulse"></div>
          </div>
          <h1 className="text-2xl font-bold mb-2 text-foreground">Loading AutoScroll Pro</h1>
          <p className="text-muted-foreground">Initializing cross-platform automation tool...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <main className="min-h-screen bg-background text-foreground">
        <Dashboard isElectron={isElectron} />
      </main>
    </ErrorBoundary>
  );
}
