"""Génère des journaux SSH synthétiques et étiquetés (dev et test)."""
import csv, random
from datetime import datetime, timedelta
from pathlib import Path

OUT = Path(__file__).parent / "dataset"
USERS = ["alice", "bob", "carol", "david", "emma", "root", "admin", "test", "oracle", "git"]

# type de cas -> (attaque réelle ?, règles attendues selon leur définition)
CASES = {
    "normal_succes":      (0, ""),
    "normal_faute":       (0, ""),               # 1-2 erreurs puis succès
    "negatif_4_echecs":   (0, ""),               # juste sous le seuil DET-01
    "negatif_2_comptes":  (0, ""),
    "oubli_mot_de_passe": (0, "DET-01 DET-02"),  # légitime : faux positif attendu
    "brute_force":        (1, "DET-01"),
    "brute_force_reussi": (1, "DET-01 DET-02"),
    "spraying":           (1, "DET-03"),         # un essai sur plusieurs comptes
    "brute_force_lent":   (1, ""),               # évasion : faux négatif attendu
}

def events(kind, rnd):
    """Retourne [(délai en secondes, succès ?, utilisateur)]."""
    u = rnd.choice(USERS)
    def fails(n, lo, hi):
        return [(rnd.randint(lo, hi), False, u) for _ in range(n)]
    if kind == "normal_succes":
        return [(1, True, u)]
    if kind == "normal_faute":
        return fails(rnd.randint(1, 2), 5, 20) + [(8, True, u)]
    if kind == "negatif_4_echecs":
        return fails(4, 5, 20)
    if kind == "oubli_mot_de_passe":
        return fails(rnd.randint(5, 6), 8, 18) + [(20, True, u)]
    if kind == "brute_force":
        return fails(rnd.randint(5, 15), 1, 8)
    if kind == "brute_force_reussi":
        return fails(rnd.randint(5, 12), 1, 8) + [(3, True, u)]
    if kind == "spraying":
        return [(rnd.randint(2, 15), False, x) for x in rnd.sample(USERS, rnd.randint(4, 7))]
    if kind == "negatif_2_comptes":
        return [(10, False, x) for x in rnd.sample(USERS, 2)]
    return fails(rnd.randint(8, 12), 180, 600)   # brute_force_lent

def build(split, seed, per_kind, network):
    rnd = random.Random(seed)
    kinds = [k for k in CASES for _ in range(per_kind)]
    rnd.shuffle(kinds)
    rows, cases = [], []
    for i, kind in enumerate(kinds, 1):
        ip, cid = f"{network}.{i}", f"{split}-{i:03d}"   # une IP par cas = cas indépendants
        t = datetime(2026, 12, 13, 8) + timedelta(seconds=rnd.randint(0, 36000))
        for delay, ok, user in events(kind, rnd):
            t += timedelta(seconds=delay)
            verb = "Accepted password" if ok else "Failed password"
            line = (f"{t:%b %d %H:%M:%S} srv-demo sshd[{rnd.randint(1000, 9999)}]: "
                    f"{verb} for {user} from {ip} port {rnd.randint(30000, 60000)} ssh2")
            rows.append((t, line, cid))
        attack, rules = CASES[kind]
        cases.append({"case_id": cid, "scenario": kind, "source_ip": ip,
                      "is_attack": attack, "expected_rules": rules})
    rows.sort(key=lambda r: r[0])
    (OUT / f"{split}.log").write_text("".join(r[1] + "\n" for r in rows), encoding="utf-8")
    write(OUT / f"{split}_lines.csv",
          [{"line_number": n, "case_id": r[2]} for n, r in enumerate(rows, 1)])
    write(OUT / f"{split}_cases.csv", cases)
    print(f"{split}: {len(cases)} cas, {len(rows)} lignes")

def write(path, data):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=data[0].keys())
        w.writeheader()
        w.writerows(data)

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    build("dev", seed=42, per_kind=6, network="192.0.2")      # pour régler
    build("test", seed=2026, per_kind=10, network="198.51.100")  # évaluation finale
