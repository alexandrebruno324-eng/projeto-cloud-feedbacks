import http from 'k6/http';
import { check } from 'k6';
export const options = {
  scenarios: {
    saude: {
      executor: 'ramping-arrival-rate', startRate: 1, timeUnit: '1s',
      preAllocatedVUs: 10, maxVUs: 40,
      stages: [{target: 5,duration:'20s'},{target:10,duration:'20s'},{target:1,duration:'10s'}]
    }
  }, thresholds: { http_req_failed: ['rate<0.05'] }
};
export default function(){
  const base=__ENV.TARGET || 'http://localhost:3000';
  const r=http.get(`${base.replace(/\/$/,'')}/api/health`);
  check(r, { 'HTTP 200': resp => resp.status === 200 });
}
