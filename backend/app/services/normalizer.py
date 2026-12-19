from typing import Optional, Dict
from app.models.event import NormalizedEvent


def normalize_event(
    parsed: Optional[Dict],
    raw_line: str,
    source_type: str,
    source_file: str,
    line_number: int,
) -> NormalizedEvent:
    """
    Convertit un dict issu d'un parser en NormalizedEvent.
    Si parsed est None -> événement 'failed' (mais on ne perd pas la ligne).
    """
    if parsed is None:
        return NormalizedEvent(
            source_type=source_type,
            source_file=source_file,
            line_number=line_number,
            raw_line=raw_line,
            event_type="unknown",
            parse_status="failed",
            parse_warnings=["Ligne non reconnue par le parser"],
        )

    warnings = []
    parse_status = "ok"

    if parsed.get("timestamp") is None:
        warnings.append("Timestamp manquant ou non interprétable")
        parse_status = "partial"

    return NormalizedEvent(
        timestamp=parsed.get("timestamp"),
        source_type=source_type,
        source_file=source_file,
        line_number=line_number,
        raw_line=raw_line,
        event_type=parsed.get("event_type", "unknown"),
        user=parsed.get("user"),
        source_ip=parsed.get("source_ip"),
        destination_ip=parsed.get("destination_ip"),
        hostname=parsed.get("hostname"),
        port=parsed.get("port"),
        severity=parsed.get("severity"),
        message=parsed.get("message"),
        parse_status=parse_status,
        parse_warnings=warnings,
    )