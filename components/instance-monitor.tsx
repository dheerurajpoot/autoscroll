'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Pause, Play, Square, Trash2, Clock, Activity, CheckCircle, AlertCircle } from 'lucide-react';
import { AutomationInstance } from '@/lib/automation-service';
import { useState } from 'react';

interface InstanceMonitorProps {
  instances: AutomationInstance[];
}

export default function InstanceMonitor({ instances }: InstanceMonitorProps) {
  const [localInstances, setLocalInstances] = useState<AutomationInstance[]>(instances);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-blue-500 text-white';
      case 'paused':
        return 'bg-yellow-500 text-white';
      case 'completed':
        return 'bg-green-500 text-white';
      case 'stopped':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Activity className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'stopped':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  if (instances.length === 0) {
    return (
      <Card className="bg-card border-border h-full flex items-center justify-center min-h-96">
        <CardContent className="text-center">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Active Instances</h3>
          <p className="text-muted-foreground">Start an automation to see monitoring data here</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4">
        {instances.map((instance) => {
          const duration = instance.endTime
            ? instance.endTime - instance.startTime
            : Date.now() - instance.startTime;

          return (
            <Card key={instance.id} className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-3 border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-base">{instance.config.baseUrl}</CardTitle>
                        <Badge className={`${getStatusColor(instance.status)} flex items-center gap-1`}>
                          {getStatusIcon(instance.status)}
                          {instance.status.charAt(0).toUpperCase() + instance.status.slice(1)}
                        </Badge>
                      </div>
                      <CardDescription className="text-xs">
                        Instance ID: {instance.id.substring(0, 8)}...
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {instance.status === 'running' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border hover:bg-secondary"
                      >
                        <Pause className="w-4 h-4" />
                      </Button>
                    )}
                    {instance.status === 'paused' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border hover:bg-secondary"
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                    )}
                    {(instance.status === 'running' || instance.status === 'paused') && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border hover:bg-secondary"
                      >
                        <Square className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-border hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-4 space-y-4">
                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Overall Progress</span>
                    <span className="text-sm font-semibold text-primary">
                      {Math.round(instance.progress)}%
                    </span>
                  </div>
                  <Progress value={instance.progress} className="h-2" />
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="bg-secondary rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Pages</p>
                    <p className="text-lg font-bold text-foreground">
                      {instance.currentPage}/{instance.config.numberOfPages}
                    </p>
                  </div>

                  <div className="bg-secondary rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Duration</p>
                    <p className="text-lg font-bold text-foreground flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatTime(duration)}
                    </p>
                  </div>

                  <div className="bg-secondary rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Scrolled</p>
                    <p className="text-lg font-bold text-foreground">
                      {(instance.totalScrolled / 1024).toFixed(2)} KB
                    </p>
                  </div>

                  <div className="bg-secondary rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Speed</p>
                    <p className="text-lg font-bold text-foreground">
                      {instance.config.scrollSpeed}ms
                    </p>
                  </div>
                </div>

                {/* Configuration Details */}
                <div className="bg-secondary rounded-lg p-3">
                  <p className="text-xs font-semibold text-foreground mb-2">Configuration</p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <div>
                      <p>URL: {instance.config.baseUrl}</p>
                      <p>Pages: {instance.config.numberOfPages}</p>
                    </div>
                    <div>
                      <p>Scroll Speed: {instance.config.scrollSpeed}ms</p>
                      <p>Scroll Amount: {instance.config.scrollAmount}px</p>
                    </div>
                  </div>
                </div>

                {/* Error Display */}
                {instance.error && (
                  <div className="bg-destructive/10 border border-destructive rounded-lg p-3">
                    <p className="text-sm text-destructive font-medium">Error</p>
                    <p className="text-xs text-destructive/80">{instance.error}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
