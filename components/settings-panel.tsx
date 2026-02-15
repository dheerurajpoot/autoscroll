'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, CheckCircle, Download, RefreshCw, Settings } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function SettingsPanel() {
  const [settings, setSettings] = useState({
    enableLogging: true,
    enableNotifications: true,
    enableHeadless: false,
    maxInstances: 10,
    autoCloseOnComplete: false,
    theme: 'dark',
    userAgent: 'default',
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('autoscroll-settings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setSettings({
      enableLogging: true,
      enableNotifications: true,
      enableHeadless: false,
      maxInstances: 10,
      autoCloseOnComplete: false,
      theme: 'dark',
      userAgent: 'default',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* General Settings */}
      <Card className="lg:col-span-2 bg-card border-border">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-xl flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Application Settings
          </CardTitle>
          <CardDescription>Configure AutoScroll Pro behavior and preferences</CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Browser Behavior */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground border-b border-border pb-3">
              Browser Behavior
            </h3>

            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <Label className="text-sm font-medium text-foreground">Headless Mode</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Run browsers without visible windows (faster but harder to debug)
                </p>
              </div>
              <Switch
                checked={settings.enableHeadless}
                onCheckedChange={(checked) =>
                  setSettings((prev) => ({ ...prev, enableHeadless: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <Label className="text-sm font-medium text-foreground">Auto-close on Complete</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Automatically close browser windows when automation finishes
                </p>
              </div>
              <Switch
                checked={settings.autoCloseOnComplete}
                onCheckedChange={(checked) =>
                  setSettings((prev) => ({ ...prev, autoCloseOnComplete: checked }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxInstances" className="text-sm font-medium">
                Maximum Parallel Instances
              </Label>
              <Input
                id="maxInstances"
                type="number"
                min="1"
                max="50"
                value={settings.maxInstances}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    maxInstances: parseInt(e.target.value),
                  }))
                }
                className="bg-input border-border"
              />
              <p className="text-xs text-muted-foreground">
                Limit the number of browsers running simultaneously (1-50)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="userAgent" className="text-sm font-medium">
                User Agent
              </Label>
              <Select value={settings.userAgent} onValueChange={(value) =>
                setSettings((prev) => ({ ...prev, userAgent: value }))
              }>
                <SelectTrigger className="bg-input border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="default">Chrome (Default)</SelectItem>
                  <SelectItem value="firefox">Firefox</SelectItem>
                  <SelectItem value="safari">Safari</SelectItem>
                  <SelectItem value="mobile">Mobile Chrome</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Select user agent to identify as different browser/device
              </p>
            </div>
          </div>

          {/* Logging & Notifications */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-foreground border-b border-border pb-3">
              Notifications & Logging
            </h3>

            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <Label className="text-sm font-medium text-foreground">Enable Logging</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Save detailed logs of automation execution
                </p>
              </div>
              <Switch
                checked={settings.enableLogging}
                onCheckedChange={(checked) =>
                  setSettings((prev) => ({ ...prev, enableLogging: checked }))
                }
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <Label className="text-sm font-medium text-foreground">Enable Notifications</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Receive notifications when automation completes or errors occur
                </p>
              </div>
              <Switch
                checked={settings.enableNotifications}
                onCheckedChange={(checked) =>
                  setSettings((prev) => ({ ...prev, enableNotifications: checked }))
                }
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button
              onClick={handleSave}
              size="lg"
              className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <CheckCircle className="w-4 h-4" />
              Save Settings
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              size="lg"
              className="border-border hover:bg-secondary"
            >
              <RefreshCw className="w-4 h-4" />
              Reset
            </Button>
          </div>

          {/* Saved Confirmation */}
          {saved && (
            <Alert className="bg-green-500/10 border-green-500/30">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertDescription className="text-green-600">
                Settings saved successfully!
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* System Info & Help */}
      <div className="space-y-4">
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-lg">System Information</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Application Version</p>
              <p className="font-semibold text-foreground">1.0.0</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Platform</p>
              <p className="font-semibold text-foreground">Cross-Platform</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Engine</p>
              <p className="font-semibold text-foreground">Playwright 1.48.0</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Browser</p>
              <p className="font-semibold text-foreground">Chromium</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-lg">Resources</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start border-border hover:bg-secondary gap-2 text-foreground"
            >
              <Download className="w-4 h-4" />
              Download Logs
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start border-border hover:bg-secondary gap-2 text-foreground"
            >
              <AlertCircle className="w-4 h-4" />
              View Documentation
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start border-border hover:bg-secondary gap-2 text-foreground"
            >
              <RefreshCw className="w-4 h-4" />
              Check for Updates
            </Button>
          </CardContent>
        </Card>

        <Alert className="bg-blue-500/10 border-blue-500/30">
          <AlertCircle className="h-4 w-4 text-blue-500" />
          <AlertDescription className="text-blue-600 text-xs">
            Always test automation with 1-2 pages first before scaling up.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
