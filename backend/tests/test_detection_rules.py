
from datetime import datetime, timedelta

from app.models.event import NormalizedEvent
from app.services.rules import apply_rules


def create_event(
    user="root",
    source_ip="192.168.1.10",
    minutes=0,
    seconds=0,
    parse_status="ok",
    event_type="auth_failure"
):
    return NormalizedEvent(
        timestamp=datetime(2026, 12, 19, 10, 0, 0)
        + timedelta(minutes=minutes, seconds=seconds),
        source_type="ssh",
        source_file="test.log",
        line_number=1,
        raw_line="SSH test event",
        event_type=event_type,
        user=user,
        source_ip=source_ip,
        parse_status=parse_status,
    )


# =====================================
# DET-01 : Brute Force
# =====================================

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

    assert apply_rules(events) == []


def test_different_users_do_not_trigger_alert():
    events = [
        create_event(user="root"),
        create_event(user="admin", seconds=15),
        create_event(user="alice", seconds=30),
    ]

    assert apply_rules(events) == []


def test_failed_parsing_events_are_ignored():
    events = [
        create_event(
            seconds=i * 15,
            parse_status="failed"
        )
        for i in range(5)
    ]

    assert apply_rules(events) == []


# =====================================
# DET-02 : SSH User Enumeration
# =====================================

def test_five_distinct_invalid_users_trigger_det02():
    users = ["admin", "test", "root2", "guest", "support"]

    events = [
        create_event(
            user=user,
            seconds=i * 15,
            event_type="invalid_user"
        )
        for i, user in enumerate(users)
    ]

    alerts = apply_rules(events)
    det02 = [a for a in alerts if a.rule_id == "DET-02"]

    assert len(det02) == 1
    assert det02[0].priority == "high"
    assert len(det02[0].event_ids) == 5


def test_same_invalid_user_does_not_trigger_det02():
    events = [
        create_event(
            user="admin",
            seconds=i * 15,
            event_type="invalid_user"
        )
        for i in range(5)
    ]

    alerts = apply_rules(events)

    assert not any(a.rule_id == "DET-02" for a in alerts)


def test_invalid_users_from_different_ips_do_not_trigger_det02():
    users = ["admin", "test", "root2", "guest", "support"]

    events = [
        create_event(
            user=user,
            source_ip=f"192.168.1.{i + 1}",
            event_type="invalid_user"
        )
        for i, user in enumerate(users)
    ]

    alerts = apply_rules(events)

    assert not any(a.rule_id == "DET-02" for a in alerts)


# =====================================
# DET-03 : Suspicious Successful Login
# =====================================

def test_success_after_five_failures_triggers_det03():
    events = [
        create_event(seconds=i * 15)
        for i in range(5)
    ]

    events.append(
        create_event(
            seconds=90,
            event_type="auth_success"
        )
    )

    alerts = apply_rules(events)
    det03 = [a for a in alerts if a.rule_id == "DET-03"]

    assert len(det03) == 1
    assert det03[0].priority == "high"
    assert len(det03[0].event_ids) == 6


def test_success_without_previous_failures_does_not_trigger_det03():
    events = [
        create_event(event_type="auth_success")
    ]

    alerts = apply_rules(events)

    assert not any(a.rule_id == "DET-03" for a in alerts)


def test_failures_for_another_user_do_not_trigger_det03():
    events = [
        create_event(user="root", seconds=i * 10)
        for i in range(5)
    ]

    events.append(
        create_event(
            user="admin",
            seconds=60,
            event_type="auth_success"
        )
    )

    alerts = apply_rules(events)

    assert not any(a.rule_id == "DET-03" for a in alerts)
