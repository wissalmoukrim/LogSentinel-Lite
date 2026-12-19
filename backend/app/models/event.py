from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class NormalizedEvent(BaseModel):
    """
    Schéma commun d'un événement normalisé.
    C'est LE contrat partagé entre :
    - le backend (Salma Guerbaz) qui produit ces événements
    - les règles de détection (Salma Goubar) qui les consomment
    - l'IA (Majdouline) qui calcule les scores d'anomalie
    - le mobile (Wissal) qui les affiche
    """

    event_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: Optional[datetime] = None
    source_type: str  # "ssh", "windows", "firewall", "demo"
    source_file: str
    line_number: int
    raw_line: str
    event_type: str  # "auth_failure", "auth_success", "invalid_user", "connection", "error", "unknown"
    user: Optional[str] = None
    source_ip: Optional[str] = None
    destination_ip: Optional[str] = None
    hostname: Optional[str] = None
    port: Optional[int] = None
    severity: Optional[str] = None
    message: Optional[str] = None
    parse_status: str = "ok"  # "ok", "partial", "failed"
    parse_warnings: List[str] = Field(default_factory=list)


class PreAnalysisReport(BaseModel):
    """Rapport de pré-analyse retourné avant de lancer l'analyse complète."""

    filename: str
    detected_format: str  # "ssh", "windows_csv", "firewall", "unknown"
    total_lines: int
    estimated_events: int
    encoding_used: str
    warnings: List[str] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)
class Alert(BaseModel):
    """
    Alerte générée par une règle de détection.
    Le stub apply_rules() retourne une liste vide pour l'instant ;
    Salma Goubar remplira la logique plus tard.
    """
    alert_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    rule_id: str          # ex: "DET-01"
    rule_name: str        # ex: "Échecs d'authentification répétés"
    priority: str         # "low", "medium", "high", "critical"
    description: str
    event_ids: List[str] = Field(default_factory=list)  # événements associés
    mitre_tactic: Optional[str] = None
    mitre_technique: Optional[str] = None
    explanation: Optional[str] = None


class AnalysisResult(BaseModel):
    """Résultat complet d'une analyse."""
    analysis_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    source_type: str
    total_lines: int
    parsed_events: int
    failed_lines: int
    events: List[NormalizedEvent] = Field(default_factory=list)
    alerts: List[Alert] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)