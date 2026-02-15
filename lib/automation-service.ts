import { chromium, Browser, Page } from 'playwright';
import { v4 as uuidv4 } from 'uuid';

export interface AutomationConfig {
  baseUrl: string;
  numberOfPages: number;
  scrollSpeed: number; // ms per scroll step
  delayBetweenPages: number; // ms
  scrollAmount: number; // pixels per scroll
  timeout: number; // ms
}

export interface AutomationInstance {
  id: string;
  config: AutomationConfig;
  status: 'idle' | 'running' | 'paused' | 'stopped' | 'completed';
  currentPage: number;
  totalScrolled: number;
  browsers: Browser[];
  pages: Page[];
  startTime: number;
  endTime?: number;
  progress: number;
  error?: string;
}

export class AutomationService {
  private instances: Map<string, AutomationInstance> = new Map();
  private callbacks: {
    onUpdate?: (instanceId: string, instance: AutomationInstance) => void;
    onComplete?: (instanceId: string, instance: AutomationInstance) => void;
    onError?: (instanceId: string, error: string) => void;
  } = {};

  setCallbacks(callbacks: typeof this.callbacks) {
    this.callbacks = callbacks;
  }

  async startAutomation(config: AutomationConfig): Promise<AutomationInstance> {
    const instanceId = uuidv4();
    const instance: AutomationInstance = {
      id: instanceId,
      config,
      status: 'running',
      currentPage: 0,
      totalScrolled: 0,
      browsers: [],
      pages: [],
      startTime: Date.now(),
      progress: 0,
    };

    this.instances.set(instanceId, instance);

    try {
      // Launch separate browser instances for each page
      for (let i = 0; i < config.numberOfPages; i++) {
        const browser = await chromium.launch({
          headless: false,
          args: ['--disable-blink-features=AutomationControlled'],
        });

        const context = await browser.newContext({
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        });

        const page = await context.newPage();
        instance.browsers.push(browser);
        instance.pages.push(page);

        // Calculate the URL with page parameter
        const pageUrl = `${config.baseUrl}${config.baseUrl.includes('?') ? '&' : '?'}page=${i + 1}`;
        
        // Open in a new window context
        await page.goto(pageUrl, { waitUntil: 'networkidle', timeout: config.timeout });

        // Start scrolling this page
        this.scrollPage(instanceId, i, page, config);
      }

      this.callbacks.onUpdate?.(instanceId, instance);
      return instance;
    } catch (error) {
      instance.status = 'stopped';
      instance.error = error instanceof Error ? error.message : 'Unknown error';
      this.callbacks.onError?.(instanceId, instance.error);
      throw error;
    }
  }

  private async scrollPage(
    instanceId: string,
    pageIndex: number,
    page: Page,
    config: AutomationConfig
  ) {
    const instance = this.instances.get(instanceId);
    if (!instance) return;

    try {
      let scrollPosition = 0;
      const maxScrolls = 100; // Maximum scrolls per page to prevent infinite loops
      let scrollCount = 0;

      while (instance.status === 'running' && scrollCount < maxScrolls) {
        // Get page height
        const pageHeight = await page.evaluate(() => document.body.scrollHeight);

        // Check if we've reached the bottom
        if (scrollPosition >= pageHeight - window.innerHeight) {
          break;
        }

        // Scroll down
        await page.evaluate((amount) => {
          window.scrollBy(0, amount);
        }, config.scrollAmount);

        scrollPosition += config.scrollAmount;
        instance.totalScrolled += config.scrollAmount;

        // Update progress
        instance.progress = ((pageIndex + scrollCount / maxScrolls) / config.numberOfPages) * 100;

        await this.sleep(config.scrollSpeed);
        scrollCount++;
      }

      instance.currentPage = pageIndex + 1;
      instance.progress = ((pageIndex + 1) / config.numberOfPages) * 100;

      // Delay before moving to next page
      if (pageIndex < config.numberOfPages - 1) {
        await this.sleep(config.delayBetweenPages);
      }

      this.callbacks.onUpdate?.(instanceId, instance);

      // Check if all pages are done
      if (pageIndex === config.numberOfPages - 1) {
        instance.status = 'completed';
        instance.endTime = Date.now();
        this.callbacks.onComplete?.(instanceId, instance);
      }
    } catch (error) {
      instance.status = 'stopped';
      instance.error = error instanceof Error ? error.message : 'Unknown error';
      this.callbacks.onError?.(instanceId, instance.error);
    }
  }

  pauseAutomation(instanceId: string): boolean {
    const instance = this.instances.get(instanceId);
    if (instance && instance.status === 'running') {
      instance.status = 'paused';
      this.callbacks.onUpdate?.(instanceId, instance);
      return true;
    }
    return false;
  }

  resumeAutomation(instanceId: string): boolean {
    const instance = this.instances.get(instanceId);
    if (instance && instance.status === 'paused') {
      instance.status = 'running';
      this.callbacks.onUpdate?.(instanceId, instance);
      return true;
    }
    return false;
  }

  async stopAutomation(instanceId: string): Promise<void> {
    const instance = this.instances.get(instanceId);
    if (!instance) return;

    instance.status = 'stopped';
    instance.endTime = Date.now();

    // Close all browsers
    for (const browser of instance.browsers) {
      try {
        await browser.close();
      } catch (error) {
        console.error('Error closing browser:', error);
      }
    }

    this.callbacks.onUpdate?.(instanceId, instance);
  }

  getInstance(instanceId: string): AutomationInstance | undefined {
    return this.instances.get(instanceId);
  }

  getAllInstances(): AutomationInstance[] {
    return Array.from(this.instances.values());
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const automationService = new AutomationService();
