function getResultsSummary({ demo = false, isLoading = false, eventCount = 0, alerts = [] } = {}) {
  if (!demo) {
    return { processed: 0, detected: 0, critical: 0 };
  }

  if (isLoading) {
    return { processed: '…', detected: '…', critical: '…' };
  }

  return {
    processed: eventCount,
    detected: alerts.length,
    critical: alerts.filter((alert) => alert.severity === 'critical').length,
  };
}

module.exports = { getResultsSummary };
