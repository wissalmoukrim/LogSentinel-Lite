from typing import List
from app.models.event import NormalizedEvent, Alert


def apply_rules(events: List[NormalizedEvent]) -> List[Alert]:
    """
    STUB — À REMPLIR PAR SALMA GOUBAR (P2 Cybersécurité).

    Cette fonction reçoit la liste des événements normalisés et doit retourner
    une liste d'Alert selon les règles DET-01, DET-02, DET-03 définies
    dans le cahier des charges.

    Pour l'instant : retourne une liste vide.
    """
    alerts: List[Alert] = []
    return alerts