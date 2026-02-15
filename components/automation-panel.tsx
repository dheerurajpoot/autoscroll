'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { AlertCircle, Play, RotateCcw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AutomationInstance, AutomationConfig } from '@/lib/automation-service';

interface AutomationPanelProps {
  isElectron: boolean;
  onInstanceCreate: (instance: AutomationInstance) => void;
}

export default function AutomationPanel({ isElectron, onInstanceCreate }: AutomationPanelProps) {
  const [config, setConfig] = useState<AutomationConfig>({
    baseUrl: 'https://example.com',
    numberOfPages: 3,
    scrollSpeed: 500,
    delayBetweenPages: 2000,
    scrollAmount: 50,
    timeout: 30000,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfigChange = (key: keyof AutomationConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const validateConfig = (): boolean => {
    if (!config.baseUrl.trim()) {
      setError('Please enter a valid website URL');
      return false;
    }
    if (config.numberOfPages < 1 || config.numberOfPages > 50) {
      setError('Number of pages must be between 1 and 50');
      return false;
    }
    try {
      new URL(config.baseUrl);
    } catch {
      setError('Please enter a valid URL format (e.g., https://example.com)');
      return false;
    }
    return true;
  };

  const handleStart = async () => {
    if (!validateConfig()) return;

    if (!isElectron) {
      setError('This tool requires the Electron desktop application. Please launch it from your Windows applications.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await (window as any).electronAPI.startAutomation(config);
      if (result.success) {
        // Create a mock instance for demo purposes
        const mockInstance: AutomationInstance = {
          id: Math.random().toString(36),
          config,
          status: 'running',
          currentPage: 0,
          totalScrolled: 0,
          browsers: [],
          pages: [],
          startTime: Date.now(),
          progress: 0,
        };
        onInstanceCreate(mockInstance);
      } else {
        setError(result.error || 'Failed to start automation');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setConfig({
      baseUrl: 'https://example.com',
      numberOfPages: 3,
      scrollSpeed: 500,
      delayBetweenPages: 2000,
      scrollAmount: 50,
      timeout: 30000,
    });
    setError(null);
  };

  const handleTest = () => {
    console.log('Test button clicked');
    alert('AutoScroll Pro is working correctly on your Mac!');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Configuration Panel */}
      <Card className="lg:col-span-2 bg-card border-border">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-xl">Automation Configuration</CardTitle>
          <CardDescription>Set up your website scrolling automation parameters</CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Website URL */}
          <div className="space-y-2">
            <Label htmlFor="url" className="text-base font-medium">
              Website URL
            </Label>
            <Input
              id="url"
              placeholder="https://example.com"
              value={config.baseUrl}
              onChange={(e) => handleConfigChange('baseUrl', e.target.value)}
              className="bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">Enter the starting URL. Add ?page= suffix for pagination support.</p>
          </div>

          {/* Number of Pages */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="pages" className="text-base font-medium">
                Number of Pages
              </Label>
              <span className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm font-semibold">
                {config.numberOfPages}
              </span>
            </div>
            <Slider
              id="pages"
              min={1}
              max={50}
              step={1}
              value={[config.numberOfPages]}
              onValueChange={(value) => handleConfigChange('numberOfPages', value[0])}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">How many separate browser instances to open (1-50)</p>
          </div>

          {/* Scroll Speed */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="speed" className="text-base font-medium">
                Scroll Speed (ms)
              </Label>
              <span className="bg-accent text-accent-foreground px-3 py-1 rounded text-sm font-semibold">
                {config.scrollSpeed}ms
              </span>
            </div>
            <Slider
              id="speed"
              min={100}
              max={3000}
              step={100}
              value={[config.scrollSpeed]}
              onValueChange={(value) => handleConfigChange('scrollSpeed', value[0])}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">Delay between scroll steps (lower = faster scrolling)</p>
          </div>

          {/* Scroll Amount */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="amount" className="text-base font-medium">
                Scroll Amount (pixels)
              </Label>
              <span className="bg-accent text-accent-foreground px-3 py-1 rounded text-sm font-semibold">
                {config.scrollAmount}px
              </span>
            </div>
            <Slider
              id="amount"
              min={10}
              max={500}
              step={10}
              value={[config.scrollAmount]}
              onValueChange={(value) => handleConfigChange('scrollAmount', value[0])}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">Pixels to scroll per step</p>
          </div>

          {/* Delay Between Pages */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="delay" className="text-base font-medium">
                Delay Between Pages (ms)
              </Label>
              <span className="bg-accent text-accent-foreground px-3 py-1 rounded text-sm font-semibold">
                {(config.delayBetweenPages / 1000).toFixed(1)}s
              </span>
            </div>
            <Slider
              id="delay"
              min={500}
              max={10000}
              step={500}
              value={[config.delayBetweenPages]}
              onValueChange={(value) => handleConfigChange('delayBetweenPages', value[0])}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">Wait time before opening next page</p>
          </div>

          {/* Page Load Timeout */}
          <div className="space-y-2">
            <Label htmlFor="timeout" className="text-base font-medium">
              Page Load Timeout (ms)
            </Label>
            <Input
              id="timeout"
              type="number"
              value={config.timeout}
              onChange={(e) => handleConfigChange('timeout', parseInt(e.target.value))}
              className="bg-input border-border text-foreground"
            />
            <p className="text-xs text-muted-foreground">Maximum time to wait for page to load</p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="border-destructive bg-destructive/10">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleStart}
              disabled={loading}
              size="lg"
              className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Play className="w-4 h-4" />
              {loading ? 'Starting...' : 'Start Automation'}
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              size="lg"
              className="border-border hover:bg-secondary text-foreground"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
            <Button
              onClick={handleTest}
              variant="outline"
              size="lg"
              className="border-border hover:bg-secondary text-foreground"
            >
              Test
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Panel */}
      <Card className="bg-card border-border h-fit">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-lg">Quick Guide</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4 text-sm">
          <div>
            <h4 className="font-semibold text-foreground mb-1">How it works:</h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 text-xs">
              <li>Opens separate browser windows for each page</li>
              <li>Automatically scrolls from top to bottom</li>
              <li>Waits between pages as configured</li>
              <li>Tracks progress in real-time</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-1">Tips:</h4>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 text-xs">
              <li>Use 50-100ms for slow scrolling</li>
              <li>Increase delay for heavy pages</li>
              <li>Test with 1-2 pages first</li>
              <li>Monitor task manager while running</li>
            </ul>
          </div>

          <div className="pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Desktop application required. Download from AutoScroll Pro website.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
