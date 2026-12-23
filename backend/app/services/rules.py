
from typing import List
from collections import defaultdict
from datetime import timedelta

from app.models.event import NormalizedEvent, Alert


def apply_rules(events: List[NormalizedEvent]) -> List[Alert]:
    alerts: List[Alert] = []

    valid_events = [
        event for event in events
        if event.parse_status != "failed"
        and event.timestamp is not None
    ]

    # ==================================================
    # DET-01 : Repeated Authentication Failures
    # 5 échecs pour le même utilisateur et la même IP
    # en 2 minutes.
    # ==================================================

    groups_01 = defaultdict(list)

    for event in valid_events:
        if event.event_type == "auth_failure":
            if event.source_ip and event.user:
                groups_01[(event.source_ip, event.user)].append(event)

    for (ip, user), group in groups_01.items():
        group.sort(key=lambda e: e.timestamp)

        for first in group:
            matching = [
                e for e in group
                if first.timestamp <= e.timestamp
                <= first.timestamp + timedelta(minutes=2)
            ]

            if len(matching) >= 5:
                alerts.append(
                    Alert(
                        rule_id="DET-01",
                        rule_name="Repeated Authentication Failures",
                        priority="medium",
                        description=(
                            f"Repeated login failures for {user} from {ip}."
                        ),
                        event_ids=[e.event_id for e in matching],
                        explanation=(
                            f"{len(matching)} failed login attempts for "
                            f"{user} from {ip} within 2 minutes."
                        ),
                        mitre_tactic="Credential Access",
                        mitre_technique="T1110 - Brute Force"
                    )
                )
                break

    # ==================================================
    # DET-02 : SSH User Enumeration
    # 5 utilisateurs inexistants distincts depuis la
    # même IP en 2 minutes.
    # ==================================================

    groups_02 = defaultdict(list)

    for event in valid_events:
        if event.event_type == "invalid_user":
            if event.source_ip and event.user:
                groups_02[event.source_ip].append(event)

    for ip, group in groups_02.items():
        group.sort(key=lambda e: e.timestamp)

        for first in group:
            matching = [
                e for e in group
                if first.timestamp <= e.timestamp
                <= first.timestamp + timedelta(minutes=2)
            ]

            distinct_users = {e.user for e in matching}

            if len(distinct_users) >= 5:
                alerts.append(
                    Alert(
                        rule_id="DET-02",
                        rule_name="SSH User Enumeration",
                        priority="high",
                        description=(
                            f"Multiple invalid usernames detected from {ip}."
                        ),
                        event_ids=[e.event_id for e in matching],
                        explanation=(
                            f"{len(distinct_users)} different invalid "
                            f"usernames attempted from {ip} within 2 minutes."
                        ),
                        mitre_tactic="Discovery",
                        mitre_technique="T1087 - Account Discovery"
                    )
                )
                break

    # ==================================================
    # DET-03 : Suspicious Successful Login
    # Une connexion réussie après au moins 5 échecs
    # pour le même utilisateur et la même IP en 5 min.
    # ==================================================

    groups_03 = defaultdict(list)

    for event in valid_events:
        if event.event_type in ("auth_failure", "auth_success"):
            if event.source_ip and event.user:
                groups_03[(event.source_ip, event.user)].append(event)

    for (ip, user), group in groups_03.items():
        group.sort(key=lambda e: e.timestamp)

        failures = [
            e for e in group if e.event_type == "auth_failure"
        ]

        successes = [
            e for e in group if e.event_type == "auth_success"
        ]

        for success in successes:
            previous_failures = [
                e for e in failures
                if success.timestamp - timedelta(minutes=5)
                <= e.timestamp < success.timestamp
            ]

            if len(previous_failures) >= 5:
                alerts.append(
                    Alert(
                        rule_id="DET-03",
                        rule_name="Suspicious Successful Login",
                        priority="high",
                        description=(
                            f"Successful login for {user} from {ip} "
                            "after repeated authentication failures."
                        ),
                        event_ids=(
                            [e.event_id for e in previous_failures]
                            + [success.event_id]
                        ),
                        explanation=(
                            f"A successful login for {user} from {ip} "
                            f"occurred after {len(previous_failures)} "
                            "failed attempts within the previous 5 minutes."
                        ),
                        mitre_tactic="Credential Access",
                        mitre_technique=(
                            "T1110 - Brute Force; T1078 - Valid Accounts"
                        )
                    )
                )
                break

    return alerts