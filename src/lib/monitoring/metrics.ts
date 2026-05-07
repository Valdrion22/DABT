/**
 * Monitoring & Observability
 * 
 * Features:
 * - Distributed tracing
 * - Real-time metrics
 * - Performance monitoring
 * - Error tracking
 * - Custom dashboards
 * - Alerting
 */

import { Redis } from '@upstash/redis';

let redisClient: Redis | null = null;

function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redisClient;
}

interface Metric {
  name: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count' | 'percent';
  timestamp: number;
  tags?: Record<string, string>;
}

interface Trace {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  status: 'ok' | 'error';
  tags?: Record<string, string>;
  error?: string;
}

interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metric: string;
  value: number;
  threshold: number;
  timestamp: number;
}

interface SystemHealthMetrics {
  errorRate: number;
  responseTimeP95: number;
  dbQueryTimeP95: number;
  cacheHitRate: number;
}

class AdvancedMonitoring {
  private metrics: Metric[] = [];
  private traces: Map<string, Trace> = new Map();
  private alerts: Alert[] = [];

  private get redis(): Redis {
    return getRedisClient();
  }

  /**
   * Track a metric
   */
  async trackMetric(
    name: string,
    value: number,
    unit: Metric['unit'] = 'count',
    tags?: Record<string, string>
  ): Promise<void> {
    const metric: Metric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
      tags,
    };

    this.metrics.push(metric);

    // Store in Redis for persistence
    await this.redis.zadd(`metrics:${name}`, {
      score: metric.timestamp,
      member: JSON.stringify(metric),
    });

    // Keep only last 1000 metrics in memory
    if (this.metrics.length > 1000) {
      this.metrics.shift();
    }

    // Check for alerts
    await this.checkAlerts(metric);
  }

  /**
   * Start a trace span
   */
  startTrace(name: string, parentSpanId?: string): string {
    const traceId = this.generateId();
    const spanId = this.generateId();

    const trace: Trace = {
      traceId,
      spanId,
      parentSpanId,
      name,
      startTime: Date.now(),
      status: 'ok',
    };

    this.traces.set(spanId, trace);
    return spanId;
  }

  /**
   * End a trace span
   */
  async endTrace(
    spanId: string,
    status: 'ok' | 'error' = 'ok',
    error?: string
  ): Promise<void> {
    const trace = this.traces.get(spanId);
    if (!trace) return;

    trace.endTime = Date.now();
    trace.duration = trace.endTime - trace.startTime;
    trace.status = status;
    if (error) trace.error = error;

    // Store in Redis
    await this.redis.zadd(`traces:${trace.name}`, {
      score: trace.startTime,
      member: JSON.stringify(trace),
    });

    // Track duration as metric
    await this.trackMetric(`trace.${trace.name}.duration`, trace.duration, 'ms', {
      status,
    });
  }

  /**
   * Trace an async operation
   */
  async trace<T>(
    name: string,
    operation: () => Promise<T>,
    tags?: Record<string, string>
  ): Promise<T> {
    const spanId = this.startTrace(name);
    const trace = this.traces.get(spanId)!;
    if (tags) trace.tags = tags;

    try {
      const result = await operation();
      await this.endTrace(spanId, 'ok');
      return result;
    } catch (error) {
      await this.endTrace(spanId, 'error', (error as Error).message);
      throw error;
    }
  }

  /**
   * Get metrics for a time range
   */
  async getMetrics(
    name: string,
    startTime: number,
    endTime: number
  ): Promise<Metric[]> {
    const results = await this.redis.zrange(
      `metrics:${name}`,
      startTime,
      endTime,
      { byScore: true }
    );

    return results.map((r: unknown) => JSON.parse(r as string));
  }

  /**
   * Get aggregated metrics
   */
  async getAggregatedMetrics(
    name: string,
    startTime: number,
    endTime: number
  ): Promise<{
    count: number;
    sum: number;
    avg: number;
    min: number;
    max: number;
    p50: number;
    p95: number;
    p99: number;
  }> {
    const metrics = await this.getMetrics(name, startTime, endTime);
    const values = metrics.map((m) => m.value).sort((a, b) => a - b);

    if (values.length === 0) {
      return {
        count: 0,
        sum: 0,
        avg: 0,
        min: 0,
        max: 0,
        p50: 0,
        p95: 0,
        p99: 0,
      };
    }

    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;

    return {
      count: values.length,
      sum,
      avg,
      min: values[0],
      max: values[values.length - 1],
      p50: this.percentile(values, 50),
      p95: this.percentile(values, 95),
      p99: this.percentile(values, 99),
    };
  }

  /**
   * Calculate percentile
   */
  private percentile(values: number[], p: number): number {
    const index = Math.ceil((p / 100) * values.length) - 1;
    return values[Math.max(0, index)];
  }

  /**
   * Check for alert conditions
   */
  private async checkAlerts(metric: Metric): Promise<void> {
    const thresholds: Record<string, { value: number; severity: Alert['severity'] }> = {
      'api.response_time.p95': { value: 500, severity: 'high' },
      'api.response_time.p99': { value: 1000, severity: 'critical' },
      'api.error_rate': { value: 1, severity: 'high' },
      'db.query_time.p95': { value: 200, severity: 'medium' },
      'db.connection_pool.usage': { value: 80, severity: 'high' },
      'cache.hit_rate': { value: 90, severity: 'medium' },
    };

    const threshold = thresholds[metric.name];
    if (!threshold) return;

    const shouldAlert =
      metric.name.includes('hit_rate')
        ? metric.value < threshold.value // Alert if below threshold
        : metric.value > threshold.value; // Alert if above threshold

    if (shouldAlert) {
      const alert: Alert = {
        id: this.generateId(),
        severity: threshold.severity,
        message: `${metric.name} is ${metric.value}${metric.unit} (threshold: ${threshold.value}${metric.unit})`,
        metric: metric.name,
        value: metric.value,
        threshold: threshold.value,
        timestamp: Date.now(),
      };

      this.alerts.push(alert);
      await this.sendAlert(alert);
    }
  }

  /**
   * Send alert notification
   */
  private async sendAlert(alert: Alert): Promise<void> {
    // Store in Redis
    await this.redis.zadd('alerts', {
      score: alert.timestamp,
      member: JSON.stringify(alert),
    });

    // Send to external services (Slack, PagerDuty, etc.)
    if (process.env.SLACK_WEBHOOK_URL) {
      try {
        await fetch(process.env.SLACK_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: `🚨 ${alert.severity.toUpperCase()}: ${alert.message}`,
            attachments: [
              {
                color: this.getAlertColor(alert.severity),
                fields: [
                  { title: 'Metric', value: alert.metric, short: true },
                  { title: 'Value', value: `${alert.value}`, short: true },
                  { title: 'Threshold', value: `${alert.threshold}`, short: true },
                  {
                    title: 'Time',
                    value: new Date(alert.timestamp).toISOString(),
                    short: true,
                  },
                ],
              },
            ],
          }),
        });
      } catch (error) {
        console.error('Failed to send alert to Slack:', error);
      }
    }

    // Log to console
    console.error(`[ALERT] ${alert.severity.toUpperCase()}: ${alert.message}`);
  }

  /**
   * Get alert color for Slack
   */
  private getAlertColor(severity: Alert['severity']): string {
    const colors = {
      low: '#36a64f',
      medium: '#ff9900',
      high: '#ff6600',
      critical: '#ff0000',
    };
    return colors[severity];
  }

  /**
   * Get system health
   */
  async getSystemHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    checks: Record<string, boolean>;
    metrics: SystemHealthMetrics;
  }> {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;

    // Get recent metrics
    const [errorRate, responseTime, dbQueryTime, cacheHitRate] = await Promise.all([
      this.getAggregatedMetrics('api.error_rate', oneMinuteAgo, now),
      this.getAggregatedMetrics('api.response_time', oneMinuteAgo, now),
      this.getAggregatedMetrics('db.query_time', oneMinuteAgo, now),
      this.getAggregatedMetrics('cache.hit_rate', oneMinuteAgo, now),
    ]);

    const checks = {
      errorRate: errorRate.avg < 1,
      responseTime: responseTime.p95 < 500,
      dbQueryTime: dbQueryTime.p95 < 200,
      cacheHitRate: cacheHitRate.avg > 90,
    };

    const healthyChecks = Object.values(checks).filter(Boolean).length;
    const totalChecks = Object.keys(checks).length;

    let status: 'healthy' | 'degraded' | 'unhealthy';
    if (healthyChecks === totalChecks) {
      status = 'healthy';
    } else if (healthyChecks >= totalChecks / 2) {
      status = 'degraded';
    } else {
      status = 'unhealthy';
    }

    return {
      status,
      checks,
      metrics: {
        errorRate: errorRate.avg,
        responseTimeP95: responseTime.p95,
        dbQueryTimeP95: dbQueryTime.p95,
        cacheHitRate: cacheHitRate.avg,
      },
    };
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get recent alerts
   */
  async getRecentAlerts(limit: number = 10): Promise<Alert[]> {
    const results = await this.redis.zrange('alerts', -limit, -1, { rev: true });
    return results.map((r) => JSON.parse(r as string));
  }

  /**
   * Clear old data
   */
  async cleanup(olderThan: number = 86400000): Promise<void> {
    const cutoff = Date.now() - olderThan;

    // Clean up old metrics
    const metricKeys = await this.redis.keys('metrics:*');
    for (const key of metricKeys) {
      await this.redis.zremrangebyscore(key, 0, cutoff);
    }

    // Clean up old traces
    const traceKeys = await this.redis.keys('traces:*');
    for (const key of traceKeys) {
      await this.redis.zremrangebyscore(key, 0, cutoff);
    }

    // Clean up old alerts
    await this.redis.zremrangebyscore('alerts', 0, cutoff);
  }
}

// Singleton instance
export const monitoring = new AdvancedMonitoring();

// Helper functions
export const trackMetric = monitoring.trackMetric.bind(monitoring);
export const trace = monitoring.trace.bind(monitoring);
export const getSystemHealth = monitoring.getSystemHealth.bind(monitoring);
export const getAggregatedMetrics = monitoring.getAggregatedMetrics.bind(monitoring);
export const getRecentAlerts = monitoring.getRecentAlerts.bind(monitoring);
