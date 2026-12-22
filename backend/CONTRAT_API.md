# Contrat API — LogSentinel Lite Backend

**Base URL locale** : `http://127.0.0.1:8000`
**Émulateur Android** : `http://10.0.2.2:8000`
**Téléphone réel (même WiFi)** : `http://<ton_ip_locale>:8000` (trouve ton IP avec `ipconfig`)

**Headers** : `Content-Type: multipart/form-data` pour les uploads.

---

## 1. POST /api/auth/login

Authentification utilisateur (FR-01).

**Request** (`application/json`) :
```json
{
  "username": "demo",
  "password": "demo123"
}
```

**Réponse 200 :**
```json
{
  "token": "demo-token-abc123",
  "username": "demo"
}
```

**Réponse 401** (identifiants invalides) :
```json
{"detail": "Identifiants invalides"}
```

> ⚠️ **Version prototype** : le token est un faux token de démonstration (pas un vrai JWT signé). Le stockage sécurisé côté mobile est à la charge de Wissal.

---

## 2. GET /api/health

Vérifie que l'API tourne.

**Réponse 200 :**
```json
{"status": "ok", "service": "LogSentinel Lite API", "version": "0.1.0"}
```

---

## 3. POST /api/pre-analyze

Upload un fichier de logs → rapport de pré-analyse (avant l'analyse complète).

**Request** : `multipart/form-data` avec champ `file`
**Formats** : `.log`, `.txt`, `.csv` — Max 5 Mo

**Réponse 200 :**
```json
{
  "filename": "ssh_auth.log",
  "detected_format": "ssh",
  "total_lines": 9,
  "estimated_events": 9,
  "encoding_used": "utf-8",
  "warnings": [],
  "errors": []
}
```

**Erreurs :**
- `413` — Fichier trop volumineux (> 5 Mo)
- `415` — Format non supporté
- `422` — Fichier vide ou aucune ligne exploitable

---

## 4. POST /api/analyze

Analyse complète : parsing + normalisation + règles de détection.

**Request** : `multipart/form-data` avec champ `file`

**Réponse 200 :**
```json
{
  "analysis_id": "b20604a8-5f50-44ad-8f4d-bf70f2773586",
  "filename": "ssh_bruteforce.log",
  "source_type": "ssh",
  "total_lines": 5,
  "parsed_events": 5,
  "failed_lines": 0,
  "events": [
    {
      "event_id": "80cd230e-eb6c-4010-947f-ce3e52dafa39",
      "timestamp": "2026-12-13T10:22:31",
      "source_type": "ssh",
      "source_file": "ssh_bruteforce.log",
      "line_number": 1,
      "raw_line": "Dec 13 10:22:31 server sshd[1234]: Failed password for root from 192.168.1.10 port 22 ssh2",
      "event_type": "auth_failure",
      "user": "root",
      "source_ip": "192.168.1.10",
      "destination_ip": null,
      "hostname": null,
      "port": 22,
      "severity": null,
      "message": "Dec 13 10:22:31 server sshd[1234]: Failed password for root from 192.168.1.10 port 22 ssh2",
      "parse_status": "ok",
      "parse_warnings": []
    }
  ],
  "alerts": [
    {
      "alert_id": "uuid",
      "rule_id": "DET-01",
      "rule_name": "Repeated Authentication Failures",
      "priority": "medium",
      "description": "...",
      "event_ids": ["80cd230e-..."],
      "mitre_tactic": "Credential Access",
      "mitre_technique": "T1110",
      "explanation": "..."
    }
  ],
  "errors": []
}
```

### Valeurs possibles

- **`event_type`** : `"auth_failure"`, `"auth_success"`, `"invalid_user"`, `"unknown"`
- **`parse_status`** : `"ok"`, `"partial"`, `"failed"`
- **`priority`** (alertes) : `"low"`, `"medium"`, `"high"`, `"critical"`
- **`source_type`** : `"ssh"` (Windows CSV et firewall à venir)

### Gestion des erreurs

Format standard FastAPI :
```json
{"detail": "Message explicite"}
```

- `413` — Fichier trop volumineux
- `415` — Format non supporté
- `422` — Fichier vide / aucune ligne analysable
- `500` — Erreur serveur

---

## Fichiers de test

Dans `backend/data/samples/` :
- `ssh_auth.log` — 9 événements variés
- `ssh_bruteforce.log` — 5 échecs root → déclenche **DET-01**
- `malformed.log` — lignes cassées (test FR-05)
- `redhat_secure.log` — à venir (logs Red Hat)