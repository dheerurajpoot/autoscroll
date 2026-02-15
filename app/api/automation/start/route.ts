import { NextRequest, NextResponse } from 'next/server';
import { automationService, AutomationConfig } from '@/lib/automation-service';

export async function POST(request: NextRequest) {
  try {
    const config: AutomationConfig = await request.json();

    // Validate configuration
    if (!config.baseUrl || !config.numberOfPages) {
      return NextResponse.json(
        { error: 'Missing required configuration' },
        { status: 400 }
      );
    }

    // Start automation
    const instance = await automationService.startAutomation(config);

    return NextResponse.json(
      {
        success: true,
        instanceId: instance.id,
        message: 'Automation started successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Automation start error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to start automation',
      },
      { status: 500 }
    );
  }
}
