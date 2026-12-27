# LogSentinel Lite — partie Data

## Utilisation
    pip install matplotlib requests
    python generate_dataset.py
    python evaluate.py dev                                  # règles de référence locales
    python evaluate.py dev --api http://127.0.0.1:8000      # backend de l’équipe
    python evaluate.py test --api http://127.0.0.1:8000     # évaluation finale

## Guide d’étiquetage
L’unité étiquetée est le **cas** : toutes les lignes d’une même IP source.
- `is_attack` : intention réelle du scénario (1 = attaque simulée), indépendante des règles.
- `expected_rules` : règles qui doivent se déclencher d’après leur définition.

| Scénario | is_attack | Règles attendues | Pourquoi |
|---|---|---|---|
| normal_succes | 0 | aucune | connexion ordinaire |
| normal_faute | 0 | aucune | 1 à 2 erreurs puis succès |
| negatif_4_echecs | 0 | aucune | sous le seuil (cas limite) || negatif_2_comptes | 0 | aucune | 2 comptes, sous le seuil de DET-03 |
| oubli_mot_de_passe | 0 | DET-01, DET-02 | ambigu : utilisateur légitime qui insiste |
| brute_force | 1 | DET-01 | au moins 5 échecs rapides |
| brute_force_reussi | 1 | DET-01, DET-02 | échecs puis succès |
| spraying | 1 | DET-03 | plusieurs comptes, une source |
| brute_force_lent | 1 | aucune | attaque espacée qui échappe aux seuils |

## Seuils utilisés
- DET-01 : 5 échecs, même utilisateur et même IP, 2 min (implémenté par l’équipe).
- DET-02 : succès après 3 échecs, même utilisateur et IP, 5 min (**hypothèse à valider**).
- DET-03 : 3 comptes distincts en échec depuis une IP, 5 min (**hypothèse à valider**).

## Règles de travail
- Régler les seuils et le modèle sur `dev` uniquement ; lancer `test` à la fin.
- Données 100 % synthétiques, IP réservées à la documentation.

## Limites
Corpus petit, équilibré artificiellement, SSH uniquement (format `sshd[pid]`, mot de passe),
un seul cas par IP. Les scores ne représentent pas les performances en conditions réelles.
