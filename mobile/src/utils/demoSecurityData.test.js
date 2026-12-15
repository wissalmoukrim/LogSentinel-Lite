const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getDemoEvents,
  getDemoAlerts,
  getDemoAlert,
  updateDemoAlertStatus,
  resetDemoAlertStatuses,
} = require('./demoSecurityData');

test('the demo fixture is explicitly synthetic and contains no imported log content', () => {
  const events = getDemoEvents();
  const alerts = getDemoAlerts();
  assert.equal(events.length, 5);
  assert.equal(alerts.length, 2);
  assert.ok(events.every((event) => event.summary.includes('fictif') || event.summary.includes('fictive')));
  assert.ok(alerts.every((alert) => alert.rule.includes('illustrative')));
});

test('updates a demo alert status in the local data source and resets it for tests', () => {
  const updated = updateDemoAlertStatus('demo-alert-1', 'Résolue');
  assert.equal(updated.status, 'Résolue');
  assert.equal(getDemoAlert('demo-alert-1').status, 'Résolue');
  assert.equal(updateDemoAlertStatus('demo-alert-1', 'Invalid'), null);
  resetDemoAlertStatuses();
  assert.equal(getDemoAlert('demo-alert-1').status, 'Ouverte');
});
