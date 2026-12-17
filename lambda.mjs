import {Logger} from '@aws-lambda-powertools/logger';
import {MetricUnit, Metrics} from '@aws-lambda-powertools/metrics';
import {handler as score} from './routing.mjs';

const logger = new Logger({serviceName:'warmroute'});
const metrics = new Metrics({namespace:'WarmRoute', serviceName:'routing'});

export async function handler(event) {
  const response = await score(event);
  const success = response.statusCode === 200;
  metrics.addMetric(success ? 'RoutesCompared' : 'InvalidRequests', MetricUnit.Count, 1);
  logger.info('Route comparison completed',{status:response.statusCode});
  metrics.publishStoredMetrics();
  return response;
}
