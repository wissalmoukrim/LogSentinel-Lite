const test = require('node:test');
const assert = require('node:assert/strict');

const { getResultsSummary } = require('./resultsSummary');

test('real results always show zero processed events and alerts', () => {
  assert.deepEqual(getResultsSummary({
    demo: false,
    isLoading: true,
    eventCount: 8,
    alerts: [{ severity: 'critical' }],
  }), { processed: 0, detected: 0, critical: 0 });
});

test('demo results show the fixture counts and loading placeholders', () => {
  assert.deepEqual(getResultsSummary({
    demo: true,
    eventCount: 5,
    alerts: [{ severity: 'critical' }, { severity: 'low' }],
  }), { processed: 5, detected: 2, critical: 1 });
  assert.deepEqual(getResultsSummary({ demo: true, isLoading: true }), {
    processed: '…', detected: '…', critical: '…',
  });
});
