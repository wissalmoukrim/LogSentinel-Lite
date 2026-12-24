import uuid
from pydantic import BaseModel
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.event import PreAnalysisReport
from app.services.parsers.ssh_parser import parse_ssh_line

router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 Mo
SUPPORTED_EXTENSIONS = {".log", ".txt", ".csv"}


def detect_format(first_lines: list[str]) -> str:
    """Détecte le format probable à partir des premières lignes."""
    sample = " ".join(first_lines).lower()
    if "sshd[" in sample or "failed password" in sample or "accepted password" in sample:
        return "ssh"
    if "eventid" in sample or "windows" in sample:
        return "windows_csv"
    return "unknown"


@router.post("/pre-analyze", response_model=PreAnalysisReport)
async def pre_analyze(file: UploadFile = File(...)):
    """Reçoit un fichier, vérifie sa validité et retourne un rapport de pré-analyse."""
    # 1. Vérifier extension
    filename = file.filename or "unknown"
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(415, f"Format '{ext}' non pris en charge. Formats acceptés : {', '.join(SUPPORTED_EXTENSIONS)}")

    # 2. Lire contenu
    content = await file.read()
    if len(content) == 0:
        raise HTTPException(422, "Le fichier est vide.")
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(413, f"Fichier trop volumineux (max {MAX_FILE_SIZE // (1024*1024)} Mo).")

    # 3. Décoder (utf-8 puis fallback latin-1)
    encoding_used = "utf-8"
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        text = content.decode("latin-1")
        encoding_used = "latin-1"

    # 4. Découper en lignes
    lines = [ln for ln in text.splitlines() if ln.strip()]
    if not lines:
        raise HTTPException(422, "Aucune ligne exploitable dans le fichier.")

    # 5. Détecter format
    detected = detect_format(lines[:5])

    # 6. Compter les événements parsables (uniquement SSH pour l'instant)
    estimated = 0
    warnings = []
    if detected == "ssh":
        for i, line in enumerate(lines, 1):
            if parse_ssh_line(line) is not None:
                estimated += 1
            elif len(warnings) < 5:  # limiter à 5 warnings affichés
                warnings.append(f"Ligne {i} non reconnue : {line[:80]}")
    else:
        warnings.append(f"Format '{detected}' détecté mais pas encore supporté par le parser.")

    return PreAnalysisReport(
        filename=filename,
        detected_format=detected,
        total_lines=len(lines),
        estimated_events=estimated,
        encoding_used=encoding_used,
        warnings=warnings,
        errors=[],
    )
from app.models.event import AnalysisResult
from app.services.analysis import analyze_ssh_content


@router.post("/analyze", response_model=AnalysisResult)
async def analyze(file: UploadFile = File(...)):
    """Analyse complète : parsing + normalisation + règles (stub) + réponse JSON."""
    filename = file.filename or "unknown"
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(415, f"Format '{ext}' non pris en charge.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(422, "Le fichier est vide.")
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(413, "Fichier trop volumineux.")

    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        text = content.decode("latin-1")

    result = analyze_ssh_content(text, filename)

    if result.parsed_events == 0 and result.failed_lines > 0:
        raise HTTPException(422, "Aucune ligne analysable dans le fichier.")

    return result
# ===== Authentification (FR-01) =====

class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    token: str
    username: str


# Comptes de démonstration (à remplacer par une vraie base plus tard)
DEMO_USERS = {
    "demo": "demo123",
    "admin": "admin123",
    "salma": "salma123",
}


@router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    """Authentification simple (FR-01). Retourne un token de démonstration."""
    if request.username not in DEMO_USERS:
        raise HTTPException(401, "Identifiants invalides")

    if DEMO_USERS[request.username] != request.password:
        raise HTTPException(401, "Identifiants invalides")

    token = f"demo-token-{request.username}-{uuid.uuid4().hex[:8]}"
    return LoginResponse(token=token, username=request.username)