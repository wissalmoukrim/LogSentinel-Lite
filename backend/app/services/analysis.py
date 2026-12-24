from typing import Tuple
from app.models.event import NormalizedEvent, AnalysisResult
from app.services.parsers.ssh_parser import parse_ssh_line
from app.services.normalizer import normalize_event
from app.services.rules import apply_rules


def analyze_ssh_content(content: str, filename: str) -> AnalysisResult:
    """
    Analyse complète d'un fichier de logs SSH :
    - découpage en lignes
    - parsing
    - normalisation
    - appel des règles (stub pour l'instant)
    """
    lines = [ln for ln in content.splitlines() if ln.strip()]
    events: list[NormalizedEvent] = []
    errors: list[str] = []
    parsed_count = 0
    failed_count = 0

    for idx, raw_line in enumerate(lines, start=1):
        parsed = parse_ssh_line(raw_line)
        if parsed is None:
            failed_count += 1
            if len(errors) < 10:
                errors.append(f"Ligne {idx} non reconnue : {raw_line[:80]}")
            event = normalize_event(
                parsed=None,
                raw_line=raw_line,
                source_type="ssh",
                source_file=filename,
                line_number=idx,
            )
        else:
            parsed_count += 1
            event = normalize_event(
                parsed=parsed,
                raw_line=raw_line,
                source_type="ssh",
                source_file=filename,
                line_number=idx,
            )
        events.append(event)

    # Appel des règles de détection (stub — Salma Goubar remplira plus tard)
    alerts = apply_rules(events)

    return AnalysisResult(
        filename=filename,
        source_type="ssh",
        total_lines=len(lines),
        parsed_events=parsed_count,
        failed_lines=failed_count,
        events=events,
        alerts=alerts,
        errors=errors,
    )