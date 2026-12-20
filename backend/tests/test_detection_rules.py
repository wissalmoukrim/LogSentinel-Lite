
from datetime import datetime, timedelta

from app.models.event import NormalizedEvent
from app.services.rules import apply_rules


def create_event(
    user="root",
    source_ip="192.168.1.10",
    minutes=0,
    seconds=0,
    parse_status="ok"
):
    return NormalizedEvent(
        timestamp=datetime(2026, 12, 19, 10, 0, 0)
        + timedelta(minutes=minutes, seconds=seconds),
        source_type="ssh",
        source_file="test.log",
        line_number=1,
        raw_line="Failed password test",
        event_type="auth_failure",
        user=user,
        source_ip=source_ip,
        parse_status=parse_status,
    )


def test_five_failures_trigger_alert():
    events = [
        create_event(seconds=i * 15)
        for i in range(5)
    ]

    alerts = apply_rules(events)

    assert len(alerts) == 1
    assert alerts[0].rule_id == "DET-01"
    assert alerts[0].priority == "medium"
    assert len(alerts[0].event_ids) == 5


def test_three_failures_do_not_trigger_alert():
    events = [
        create_event(seconds=i * 15)
        for i in range(3)
    ]

    alerts = apply_rules(events)

    assert len(alerts) == 0


def test_different_users_do_not_trigger_alert():
    events = [
        create_event(user="root"),
        create_event(user="admin", seconds=15),
        create_event(user="alice", seconds=30),
    ]

    alerts = apply_rules(events)

    assert len(alerts) == 0


def test_failed_parsing_events_are_ignored():
    events = [
        create_event(seconds=i * 15, parse_status="failed")
        for i in range(5)
    ]

    alerts = apply_rules(events)

    assert len(alerts) == 0
