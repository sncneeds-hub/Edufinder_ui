/**
 * Performance Monitoring Utilities
 * Real-time performance tracking and optimization insights
 */

/**
 * Core Web Vitals monitoring
 */
export interface WebVitals {
  FCP?: number; // First Contentful Paint
  LCP?: number; // Largest Contentful Paint
  FID?: number; // First Input Delay
  CLS?: number; // Cumulative Layout Shift
  TTFB?: number; // Time to First Byte
  INP?: number; // Interaction to Next Paint
}

export class WebVitalsMonitor {
  private vitals: WebVitals = {};
  private observers: Map<string, PerformanceObserver> = new Map();

  constructor() {
    this.initObservers();
  }

  private initObservers(): void {
    // LCP Observer
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as any;
          this.vitals.LCP = lastEntry.renderTime || lastEntry.loadTime;
          this.reportMetric('LCP', this.vitals.LCP);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.set('lcp', lcpObserver);
      } catch (e) {
        console.warn('LCP observer failed:', e);
      }

      // FID/INP Observer
      try {
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (entry.name === 'first-input') {
              this.vitals.FID = entry.processingStart - entry.startTime;
              this.reportMetric('FID', this.vitals.FID);
            }
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
        this.observers.set('fid', fidObserver);
      } catch (e) {
        console.warn('FID observer failed:', e);
      }

      // CLS Observer
      try {
        const clsObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              this.vitals.CLS = (this.vitals.CLS || 0) + entry.value;
            }
          });
          this.reportMetric('CLS', this.vitals.CLS || 0);
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
        this.observers.set('cls', clsObserver);
      } catch (e) {
        console.warn('CLS observer failed:', e);
      }
    }

    // FCP from Navigation Timing
    this.measureFCP();

    // TTFB from Navigation Timing
    this.measureTTFB();
  }

  private measureFCP(): void {
    if ('PerformanceObserver' in window) {
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (entry.name === 'first-contentful-paint') {
              this.vitals.FCP = entry.startTime;
              this.reportMetric('FCP', this.vitals.FCP);
            }
          });
        });
        fcpObserver.observe({ entryTypes: ['paint'] });
        this.observers.set('fcp', fcpObserver);
      } catch (e) {
        console.warn('FCP observer failed:', e);
      }
    }
  }

  private measureTTFB(): void {
    if ('performance' in window && 'getEntriesByType' in performance) {
      const [navigationEntry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      if (navigationEntry) {
        this.vitals.TTFB = navigationEntry.responseStart - navigationEntry.requestStart;
        this.reportMetric('TTFB', this.vitals.TTFB);
      }
    }
  }

  private reportMetric(name: string, value: number): void {
    // Log to console in development
    if (import.meta.env.DEV) {
      console.log(`[WebVitals] ${name}:`, value.toFixed(2), 'ms');
    }

    // Send to analytics (if configured)
    this.sendToAnalytics(name, value);
  }

  private sendToAnalytics(name: string, value: number): void {
    // Integrate with your analytics service
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', name, {
        value: Math.round(value),
        metric_id: name,
        metric_value: value,
        metric_delta: value,
      });
    }
  }

  getVitals(): WebVitals {
    return { ...this.vitals };
  }

  disconnect(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
  }
}

/**
 * Resource timing monitor
 */
export class ResourceTimingMonitor {
  getResourceMetrics(): Array<{
    name: string;
    type: string;
    duration: number;
    size: number;
    cached: boolean;
  }> {
    if (!('performance' in window)) return [];

    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    
    return resources.map(resource => ({
      name: resource.name,
      type: this.getResourceType(resource.name),
      duration: resource.duration,
      size: resource.transferSize || 0,
      cached: resource.transferSize === 0 && resource.decodedBodySize > 0,
    }));
  }

  private getResourceType(url: string): string {
    if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) return 'image';
    if (url.match(/\.(js)$/i)) return 'script';
    if (url.match(/\.(css)$/i)) return 'stylesheet';
    if (url.match(/\.(woff|woff2|ttf|otf)$/i)) return 'font';
    return 'other';
  }

  getSlowestResources(limit: number = 10): Array<any> {
    return this.getResourceMetrics()
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit);
  }

  getLargestResources(limit: number = 10): Array<any> {
    return this.getResourceMetrics()
      .sort((a, b) => b.size - a.size)
      .slice(0, limit);
  }

  getCacheHitRate(): number {
    const metrics = this.getResourceMetrics();
    if (metrics.length === 0) return 0;

    const cached = metrics.filter(m => m.cached).length;
    return (cached / metrics.length) * 100;
  }

  getTotalTransferSize(): number {
    return this.getResourceMetrics()
      .reduce((sum, metric) => sum + metric.size, 0);
  }
}

/**
 * Memory usage monitor
 */
export class MemoryMonitor {
  getMemoryUsage(): {
    used: number;
    total: number;
    percentage: number;
  } | null {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100,
      };
    }
    return null;
  }

  isMemoryPressure(): boolean {
    const usage = this.getMemoryUsage();
    return usage ? usage.percentage > 90 : false;
  }
}

/**
 * Network information monitor
 */
export class NetworkMonitor {
  getNetworkInfo(): {
    type: string;
    effectiveType: string;
    downlink: number;
    rtt: number;
    saveData: boolean;
  } | null {
    if (!('connection' in navigator)) return null;

    const connection = (navigator as any).connection;
    return {
      type: connection.type || 'unknown',
      effectiveType: connection.effectiveType || 'unknown',
      downlink: connection.downlink || 0,
      rtt: connection.rtt || 0,
      saveData: connection.saveData || false,
    };
  }

  isSlowConnection(): boolean {
    const info = this.getNetworkInfo();
    if (!info) return false;

    return info.effectiveType === 'slow-2g' || info.effectiveType === '2g';
  }

  shouldReduceQuality(): boolean {
    const info = this.getNetworkInfo();
    if (!info) return false;

    return info.saveData || this.isSlowConnection();
  }
}

/**
 * Frame rate monitor
 */
export class FrameRateMonitor {
  private frames: number[] = [];
  private lastTime = performance.now();
  private rafId: number | null = null;

  start(): void {
    const measure = () => {
      const now = performance.now();
      const fps = 1000 / (now - this.lastTime);
      this.lastTime = now;

      this.frames.push(fps);
      if (this.frames.length > 60) {
        this.frames.shift();
      }

      this.rafId = requestAnimationFrame(measure);
    };

    this.rafId = requestAnimationFrame(measure);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getAverageFPS(): number {
    if (this.frames.length === 0) return 0;
    const sum = this.frames.reduce((a, b) => a + b, 0);
    return sum / this.frames.length;
  }

  isDroppedFrames(): boolean {
    return this.getAverageFPS() < 30;
  }
}

/**
 * Long task monitor
 */
export class LongTaskMonitor {
  private longTasks: Array<{
    duration: number;
    startTime: number;
  }> = [];

  constructor() {
    this.initObserver();
  }

  private initObserver(): void {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            this.longTasks.push({
              duration: entry.duration,
              startTime: entry.startTime,
            });

            if (import.meta.env.DEV) {
              console.warn('[LongTask] Detected:', entry.duration.toFixed(2), 'ms');
            }
          });
        });
        observer.observe({ entryTypes: ['longtask'] });
      } catch (e) {
        console.warn('Long task observer not supported');
      }
    }
  }

  getLongTasks(): Array<any> {
    return [...this.longTasks];
  }

  getTotalBlockingTime(): number {
    return this.longTasks.reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0);
  }
}

/**
 * Bundle size analyzer
 */
export class BundleSizeAnalyzer {
  analyzeChunks(): {
    totalSize: number;
    chunks: Array<{ name: string; size: number }>;
  } {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const jsChunks = resources.filter(r => r.name.endsWith('.js'));

    const chunks = jsChunks.map(chunk => ({
      name: chunk.name.split('/').pop() || 'unknown',
      size: chunk.transferSize || 0,
    }));

    const totalSize = chunks.reduce((sum, chunk) => sum + chunk.size, 0);

    return { totalSize, chunks };
  }

  getLargestChunks(limit: number = 5): Array<any> {
    const { chunks } = this.analyzeChunks();
    return chunks
      .sort((a, b) => b.size - a.size)
      .slice(0, limit);
  }
}

/**
 * Comprehensive performance report
 */
export class PerformanceReporter {
  private vitalsMonitor = new WebVitalsMonitor();
  private resourceMonitor = new ResourceTimingMonitor();
  private memoryMonitor = new MemoryMonitor();
  private networkMonitor = new NetworkMonitor();
  private bundleAnalyzer = new BundleSizeAnalyzer();

  generateReport(): {
    webVitals: WebVitals;
    resources: any;
    memory: any;
    network: any;
    bundles: any;
    recommendations: string[];
  } {
    const webVitals = this.vitalsMonitor.getVitals();
    const resources = {
      slowest: this.resourceMonitor.getSlowestResources(5),
      largest: this.resourceMonitor.getLargestResources(5),
      cacheHitRate: this.resourceMonitor.getCacheHitRate(),
      totalSize: this.resourceMonitor.getTotalTransferSize(),
    };
    const memory = this.memoryMonitor.getMemoryUsage();
    const network = this.networkMonitor.getNetworkInfo();
    const bundles = this.bundleAnalyzer.analyzeChunks();

    const recommendations = this.generateRecommendations({
      webVitals,
      resources,
      memory,
      network,
    });

    return {
      webVitals,
      resources,
      memory,
      network,
      bundles,
      recommendations,
    };
  }

  private generateRecommendations(data: any): string[] {
    const recommendations: string[] = [];

    // LCP recommendations
    if (data.webVitals.LCP && data.webVitals.LCP > 2500) {
      recommendations.push('LCP is slow. Consider optimizing largest image or lazy loading.');
    }

    // FID recommendations
    if (data.webVitals.FID && data.webVitals.FID > 100) {
      recommendations.push('FID is high. Reduce JavaScript execution time.');
    }

    // CLS recommendations
    if (data.webVitals.CLS && data.webVitals.CLS > 0.1) {
      recommendations.push('CLS is high. Add width/height to images and avoid layout shifts.');
    }

    // Cache recommendations
    if (data.resources.cacheHitRate < 50) {
      recommendations.push('Low cache hit rate. Implement better caching strategies.');
    }

    // Bundle size recommendations
    if (data.resources.totalSize > 1000000) {
      recommendations.push('Total transfer size is large. Consider code splitting.');
    }

    // Memory recommendations
    if (data.memory && data.memory.percentage > 80) {
      recommendations.push('High memory usage. Check for memory leaks.');
    }

    // Network recommendations
    if (data.network && data.network.effectiveType === 'slow-2g') {
      recommendations.push('Slow network detected. Enable data saver mode.');
    }

    return recommendations;
  }

  printReport(): void {
    const report = this.generateReport();
    console.group('🚀 Performance Report');
    console.log('Web Vitals:', report.webVitals);
    console.log('Resources:', report.resources);
    console.log('Memory:', report.memory);
    console.log('Network:', report.network);
    console.log('Bundles:', report.bundles);
    console.log('Recommendations:', report.recommendations);
    console.groupEnd();
  }
}

// Export singleton instances
export const webVitalsMonitor = new WebVitalsMonitor();
export const resourceMonitor = new ResourceTimingMonitor();
export const memoryMonitor = new MemoryMonitor();
export const networkMonitor = new NetworkMonitor();
export const performanceReporter = new PerformanceReporter();

// Auto-report in development
if (import.meta.env.DEV) {
  window.addEventListener('load', () => {
    setTimeout(() => {
      performanceReporter.printReport();
    }, 3000);
  });
}
