'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from '@/components/header';
import AutomationPanel from '@/components/automation-panel';
import InstanceMonitor from '@/components/instance-monitor';
import SettingsPanel from '@/components/settings-panel';
import { AutomationInstance } from '@/lib/automation-service';

interface DashboardProps {
  isElectron: boolean;
}

export default function Dashboard({ isElectron }: DashboardProps) {
  const [instances, setInstances] = useState<AutomationInstance[]>([]);

  console.log('Dashboard rendering with isElectron:', isElectron);

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />

      <Tabs defaultValue="automation" className="flex-1 flex flex-col">
        <TabsList className="m-4 bg-card border border-border">
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="monitor">Monitor</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-auto">
          <TabsContent value="automation" className="m-0 p-4 h-full">
            <AutomationPanel isElectron={isElectron} onInstanceCreate={(instance) => {
              setInstances([...instances, instance]);
            }} />
          </TabsContent>

          <TabsContent value="monitor" className="m-0 p-4 h-full">
            <InstanceMonitor instances={instances} />
          </TabsContent>

          <TabsContent value="settings" className="m-0 p-4 h-full">
            <SettingsPanel />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
