import { NextRequest, NextResponse } from 'next/server';
import { automationService } from '@/lib/automation-service';

export async function GET(request: NextRequest) {
  try {
    const instanceId = request.nextUrl.searchParams.get('id');

    if (!instanceId) {
      // Return all instances
      const instances = automationService.getAllInstances();
      return NextResponse.json({ instances }, { status: 200 });
    }

    // Return specific instance
    const instance = automationService.getInstance(instanceId);
    if (!instance) {
      return NextResponse.json(
        { error: 'Instance not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ instance }, { status: 200 });
  } catch (error) {
    console.error('Get instance error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get instance' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, instanceId } = body;

    if (!instanceId) {
      return NextResponse.json(
        { error: 'Missing instanceId' },
        { status: 400 }
      );
    }

    let result = false;

    switch (action) {
      case 'pause':
        result = automationService.pauseAutomation(instanceId);
        break;
      case 'resume':
        result = automationService.resumeAutomation(instanceId);
        break;
      case 'stop':
        await automationService.stopAutomation(instanceId);
        result = true;
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json(
      {
        success: result,
        message: `Automation ${action} ${result ? 'successful' : 'failed'}`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Instance action error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to perform action' },
      { status: 500 }
    );
  }
}
