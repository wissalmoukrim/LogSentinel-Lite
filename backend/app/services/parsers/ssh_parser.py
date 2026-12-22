import re
from datetime import datetime
from typing import Optional, Dict

# Regex pour les lignes SSH classiques (auth.log / secure)
PATTERN_FAILED = re.compile(
    r"^(?P<timestamp>\w+\s+\d+\s+\d+:\d+:\d+)\s+\S+\s+sshd(?:-session)?\[\d+\]:\s+"
    r"Failed password for (?:invalid user )?(?P<user>\S+) from (?P<ip>[\da-fA-F:.]+) port (?P<port>\d+)"
)

PATTERN_ACCEPTED = re.compile(
    r"^(?P<timestamp>\w+\s+\d+\s+\d+:\d+:\d+)\s+\S+\s+sshd(?:-session)?\[\d+\]:\s+"
    r"Accepted (?:password|publickey) for (?P<user>\S+) from (?P<ip>[\da-fA-F:.]+) port (?P<port>\d+)"
)

PATTERN_INVALID = re.compile(
    r"^(?P<timestamp>\w+\s+\d+\s+\d+:\d+:\d+)\s+\S+\s+sshd(?:-session)?\[\d+\]:\s+"
    r"Invalid user (?P<user>\S+) from (?P<ip>[\da-fA-F:.]+) port (?P<port>\d+)"
)


def _parse_timestamp(ts_str: str) -> Optional[datetime]:
    """Convertit 'Dec 13 10:22:31' en datetime. Utilise l'année courante si absente."""
    try:
        # On ajoute l'année courante car syslog ne l'inclut pas
        current_year = datetime.now().year
        return datetime.strptime(f"{current_year} {ts_str}", "%Y %b %d %H:%M:%S")
    except ValueError:
        return None


def parse_ssh_line(line: str) -> Optional[Dict]:
    """
    Parse une ligne SSH. Retourne un dict ou None si la ligne n'est pas reconnue.
    """
    line = line.strip()
    if not line:
        return None

    # Failed password
    m = PATTERN_FAILED.match(line)
    if m:
        return {
            "timestamp": _parse_timestamp(m.group("timestamp")),
            "event_type": "auth_failure",
            "user": m.group("user"),
            "source_ip": m.group("ip"),
            "port": int(m.group("port")),
            "message": line,
        }

    # Accepted password / publickey
    m = PATTERN_ACCEPTED.match(line)
    if m:
        return {
            "timestamp": _parse_timestamp(m.group("timestamp")),
            "event_type": "auth_success",
            "user": m.group("user"),
            "source_ip": m.group("ip"),
            "port": int(m.group("port")),
            "message": line,
        }

    # Invalid user
    m = PATTERN_INVALID.match(line)
    if m:
        return {
            "timestamp": _parse_timestamp(m.group("timestamp")),
            "event_type": "invalid_user",
            "user": m.group("user"),
            "source_ip": m.group("ip"),
            "port": int(m.group("port")),
            "message": line,
        }

    return None