"""Évalue les alertes. Usage : python evaluate.py dev [--api http://127.0.0.1:8000]"""
import argparse, csv, re
from collections import defaultdict
from datetime import datetime
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).parent

def read(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f))

def baseline(path):
    """Règles de référence locales -> {(règle, numéro de ligne)}."""
    pat = re.compile(r"^(\w{3} \d\d [\d:]{8}) .*?(Failed|Accepted) password for (\S+) from (\S+)")
    hist, hits = defaultdict(list), set()
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        m = pat.match(line)
        if not m:
            continue
        t = datetime.strptime("2026 " + m[1], "%Y %b %d %H:%M:%S")
        ok, user, ip = m[2] == "Accepted", m[3], m[4]
        past = [(x, u, s) for x, u, s in hist[ip] if (t - x).total_seconds() <= 300]
        same = [x for x, u, s in past if u == user and not s]
        if ok:
            if len(same) >= 3:
                hits.add(("DET-02", n))
        else:
            if sum((t - x).total_seconds() <= 120 for x in same) + 1 >= 5:
                hits.add(("DET-01", n))
            if len({u for x, u, s in past if not s} | {user}) >= 3:
                hits.add(("DET-03", n))
        hist[ip].append((t, user, ok))
    return hits

def from_api(path, url):
    import requests
    with open(path, "rb") as f:
        r = requests.post(url.rstrip("/") + "/api/analyze", files={"file": (path.name, f)}, timeout=60)
    r.raise_for_status()
    data = r.json()
    print(f"Backend : {data['parsed_events']}/{data['total_lines']} lignes lues, {data['failed_lines']} en échec")
    line_of = {e["event_id"]: e["line_number"] for e in data["events"]}
    return {(a["rule_id"], line_of[i]) for a in data["alerts"] for i in a["event_ids"]}

def metrics(pairs):
    tp = sum(t and p for t, p in pairs); fp = sum(p and not t for t, p in pairs)
    fn = sum(t and not p for t, p in pairs); tn = len(pairs) - tp - fp - fn
    pr = tp / (tp + fp) if tp + fp else 0
    rc = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * pr * rc / (pr + rc) if pr + rc else 0
    return dict(tp=tp, fp=fp, fn=fn, tn=tn, precision=round(pr, 3), rappel=round(rc, 3), f1=round(f1, 3))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("split", choices=["dev", "test"])
    ap.add_argument("--api")
    a = ap.parse_args()
    d, out = ROOT / "dataset", ROOT / "results" / a.split
    out.mkdir(parents=True, exist_ok=True)
    log = d / f"{a.split}.log"
    hits = from_api(log, a.api) if a.api else baseline(log)
    case_of = {int(r["line_number"]): r["case_id"] for r in read(d / f"{a.split}_lines.csv")}
    found = defaultdict(set)
    for rule, line in hits:
        found[case_of[line]].add(rule)
    cases = read(d / f"{a.split}_cases.csv")

    # 1) chaque règle respecte-t-elle sa définition ?  2) détecte-t-on les vraies attaques ?
    table = {r: metrics([(r in c["expected_rules"].split(), r in found[c["case_id"]]) for c in cases])
             for r in ["DET-01", "DET-02", "DET-03"]}
    table["GLOBAL (attaques)"] = metrics([(c["is_attack"] == "1", bool(found[c["case_id"]])) for c in cases])
    for name, m in table.items():
        print(f"{name:18} {m}")

    with open(out / "metrics.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["evaluation", *next(iter(table.values()))])
        w.writerows([n, *m.values()] for n, m in table.items())
    with open(out / "errors.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["case_id", "scenario", "erreur", "regles_declenchees"])
        for c in cases:
            truth, pred = c["is_attack"] == "1", bool(found[c["case_id"]])
            if truth != pred:
                w.writerow([c["case_id"], c["scenario"], "FN" if truth else "FP",
                            " ".join(sorted(found[c["case_id"]]))])

    g = table["GLOBAL (attaques)"]
    fig, (x, y) = plt.subplots(1, 2, figsize=(11, 4))
    matrix = [[g["tn"], g["fp"]], [g["fn"], g["tp"]]]
    x.imshow(matrix, cmap="Blues")
    for i in range(2):
        for j in range(2):
            x.text(j, i, matrix[i][j], ha="center", va="center", fontsize=16,
                   color="white" if matrix[i][j] > max(map(max, matrix)) / 2 else "black")
    x.set_xticks([0, 1], ["Pas d’alerte", "Alerte"]); x.set_yticks([0, 1], ["Normal", "Attaque"])
    x.set_title("Matrice de confusion (globale)")
    for k, key in enumerate(["precision", "rappel", "f1"]):
        y.bar([i + (k - 1) * .25 for i in range(len(table))], [m[key] for m in table.values()], .25, label=key)
    y.set_xticks(range(len(table)), ["DET-01", "DET-02", "DET-03", "Global"])
    y.set_ylim(0, 1.25); y.legend(ncol=3); y.set_title("Métriques")
    fig.tight_layout(); fig.savefig(out / "graphiques.png", dpi=150)

if __name__ == "__main__":
    main()
