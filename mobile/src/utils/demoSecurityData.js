const now = Date.now();

const DEMO_EVENTS = [
  {
    id: 'demo-event-1',
    occurredAt: new Date(now - 5 * 60 * 1000).toISOString(),
    source: 'auth-demo.log',
    severity: 'critical',
    summary: 'Exemple fictif : série de tentatives SSH refusées.',
    alertId: 'demo-alert-1',
  },
  {
    id: 'demo-event-2',
    occurredAt: new Date(now - 4 * 60 * 1000).toISOString(),
    source: 'auth-demo.log',
    severity: 'high',
    summary: 'Exemple fictif : nouvelle tentative sur le compte de démonstration.',
    alertId: 'demo-alert-1',
  },
  {
    id: 'demo-event-3',
    occurredAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    source: 'firewall-demo.csv',
    severity: 'medium',
    summary: 'Exemple fictif : connexions entrantes répétées refusées.',
    alertId: 'demo-alert-2',
  },
  {
    id: 'demo-event-4',
    occurredAt: new Date(now - 26 * 60 * 60 * 1000).toISOString(),
    source: 'system-demo.log',
    severity: 'low',
    summary: 'Exemple fictif : service redémarré dans un scénario de test.',
    alertId: null,
  },
  {
    id: 'demo-event-5',
    occurredAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'auth-demo.log',
    severity: 'info',
    summary: 'Exemple fictif : connexion de test réussie.',
    alertId: null,
  },
];

const INITIAL_ALERTS = [
  {
    id: 'demo-alert-1',
    title: 'Activité SSH répétée (scénario fictif)',
    severity: 'critical',
    occurredAt: DEMO_EVENTS[0].occurredAt,
    source: 'auth-demo.log',
    reason: 'Le scénario de démonstration regroupe plusieurs tentatives de connexion refusées.',
    explanation: 'Cet exemple illustre comment une règle pourrait regrouper des événements proches dans le temps. Il ne provient pas du fichier importé et ne prouve aucune attaque.',
    rule: 'DEMO-SSH-01 — règle illustrative uniquement',
    context: [
      'Source générée par le jeu de démonstration local.',
      'Aucune adresse réelle, aucun journal utilisateur et aucune corrélation backend.',
    ],
    status: 'Ouverte',
  },
  {
    id: 'demo-alert-2',
    title: 'Connexions entrantes répétées (scénario fictif)',
    severity: 'medium',
    occurredAt: DEMO_EVENTS[2].occurredAt,
    source: 'firewall-demo.csv',
    reason: 'Le scénario fictif présente plusieurs refus réseau rapprochés.',
    explanation: 'Cette carte montre un exemple d’explication. Aucune règle de sécurité réelle n’a été exécutée.',
    rule: 'DEMO-NET-02 — règle illustrative uniquement',
    context: [
      'Événements fabriqués uniquement pour parcourir l’interface.',
      'Le contenu du fichier importé n’est pas utilisé ici.',
    ],
    status: 'En cours',
  },
];

let demoAlerts = INITIAL_ALERTS.map((alert) => ({ ...alert, context: [...alert.context] }));

function getDemoEvents() {
  return DEMO_EVENTS.map((event) => ({ ...event }));
}

function getDemoAlerts() {
  return demoAlerts.map((alert) => ({ ...alert, context: [...alert.context] }));
}

function getDemoAlert(id) {
  const alert = demoAlerts.find((item) => item.id === id);
  return alert ? { ...alert, context: [...alert.context] } : null;
}

function updateDemoAlertStatus(id, status) {
  if (!['Ouverte', 'En cours', 'Résolue'].includes(status)) return null;
  const alert = demoAlerts.find((item) => item.id === id);
  if (!alert) return null;
  alert.status = status;
  return getDemoAlert(id);
}

function resetDemoAlertStatuses() {
  demoAlerts = INITIAL_ALERTS.map((alert) => ({ ...alert, context: [...alert.context] }));
}

module.exports = {
  DEMO_SEVERITIES: ['critical', 'high', 'medium', 'low', 'info'],
  DEMO_STATUSES: ['Ouverte', 'En cours', 'Résolue'],
  getDemoEvents,
  getDemoAlerts,
  getDemoAlert,
  updateDemoAlertStatus,
  resetDemoAlertStatuses,
};
