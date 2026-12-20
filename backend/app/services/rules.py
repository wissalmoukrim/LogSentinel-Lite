
from typing import List
from collections import defaultdict
from datetime import timedelta

from app.models.event import NormalizedEvent, Alert


def apply_rules(events: List[NormalizedEvent]) -> List[Alert]:
    alerts: List[Alert] = []

    # DET-01 : Repeated Authentication Failures
    threshold = 5
    time_window = timedelta(minutes=2)

    # Regrouper les événements par IP et utilisateur
    groups = defaultdict(list)

    for event in events:

        # Ignorer les événements mal analysés
        if event.parse_status == "failed":
            continue

        # Garder uniquement les échecs de connexion
        if event.event_type != "auth_failure":
            continue

        # Vérifier les champs nécessaires
        if not event.source_ip or not event.user or not event.timestamp:
            continue

        key = (event.source_ip, event.user)
        groups[key].append(event)

    # Vérifier chaque groupe
    for (ip, user), group_events in groups.items():

        # Trier les événements par date
        group_events.sort(key=lambda e: e.timestamp)

        # Chercher 5 échecs dans une fenêtre de 2 minutes
        for i in range(len(group_events)):

            start_time = group_events[i].timestamp
            end_time = start_time + time_window

            matching_events = [
                event for event in group_events
                if start_time <= event.timestamp <= end_time
            ]

            if len(matching_events) >= threshold:

                alerts.append(
                    Alert(
                        rule_id="DET-01",
                        rule_name="Repeated Authentication Failures",
                        priority="medium",
                        description=(
                            f"Repeated login failures detected for user {user} "
                            f"from IP address {ip}."
                        ),
                        event_ids=[
                            event.event_id for event in matching_events
                        ],
                        explanation=(
                            f"{len(matching_events)} failed login attempts "
                            f"were detected for account {user} from IP {ip} "
                            f"within 2 minutes. This behavior may indicate "
                            f"a brute-force attempt."
                        ),
                        mitre_tactic="Credential Access",
                        mitre_technique="T1110 - Brute Force"
                    )
                )

                # Une seule alerte par couple IP/compte
                break

    return alerts
