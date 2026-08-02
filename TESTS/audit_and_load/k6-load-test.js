import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// Custom Metrics
const responseTrend = new Trend('response_time_ms');
const errorRate = new Rate('error_rate');
const requestCounter = new Counter('total_requests');

export const options = {
  scenarios: {
    baseline_load_test: {
      executor: 'constant-vus',
      vus: 100, // 100 Virtual Users
      duration: '1m', // 1 Minute continuous load
    },
  },
  thresholds: {
    'http_req_duration': ['avg<250', 'max<1500', 'p(95)<400'], // Avg 250ms, Max 1.5s
    'error_rate': ['rate<0.01'], // Less than 1% error rate
    'http_reqs': ['rate>110'], // Sustained ~120 RPS
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8000/api/v1';

export default function () {
  // Scenario 1: Fetch Product Catalog
  let resCatalog = http.get(`${BASE_URL}/products/`);
  requestCounter.add(1);
  responseTrend.add(resCatalog.timings.duration);
  
  let passCatalog = check(resCatalog, {
    'Catalog Status 200': (r) => r.status === 200,
    'Catalog Response Time < 1500ms': (r) => r.timings.duration < 1500,
  });
  errorRate.add(!passCatalog);

  // Scenario 2: Post AR Session Transform Data
  let payload = JSON.stringify({
    session_id: "load-test-session-100",
    model_id: "model_chair_3d",
    transform_matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    scale: 1.0,
    rotation_y: 45.0
  });

  let params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  let resTransform = http.post(`${BASE_URL}/transforms/`, payload, params);
  requestCounter.add(1);
  responseTrend.add(resTransform.timings.duration);

  let passTransform = check(resTransform, {
    'Transform Status 200/201': (r) => r.status === 200 || r.status === 201,
    'Transform Response Time < 1500ms': (r) => r.timings.duration < 1500,
  });
  errorRate.add(!passTransform);

  // Pacing to achieve ~120 RPS with 100 VUs
  sleep(0.8);
}
