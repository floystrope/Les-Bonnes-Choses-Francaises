# Les bonnes choses Françaises — kit de démarrage

Journal numérique français au design technologique. Le site public est statique ; les articles publiés sont stockés dans `articles.json`.

## Fichiers

- `index.html` : site public.
- `style.css` et `app.js` : design et affichage.
- `redaction.html` et `redaction.js` : outil de préparation/export.
- `articles.json` : articles publiés (vide au départ).
- `scripts/collect_rss.py` : collecte des titres/liens du flux RSS Service-Public.
- `.github/workflows/collect-rss.yml` : collecte programmée et demande de fusion.
- `PROMPT_IA.md` : consignes de rédaction à utiliser dans ChatGPT.
- `.nojekyll` : indique à GitHub Pages de servir les fichiers statiques sans traitement Jekyll.

## Hébergement gratuit avec GitHub Pages

GitHub Pages est gratuit avec GitHub Free pour les dépôts publics. Le dépôt et le site seront donc visibles publiquement : ne place aucune information privée ou secret dans ce dépôt.

1. Crée un dépôt public nommé `les-bonnes-choses-francaises`.
2. Ajoute tous les fichiers et dossiers du projet à la racine du dépôt.
3. Dans **Settings → Pages**, sous **Build and deployment**, choisis **Deploy from a branch**.
4. Choisis la branche `main` et le dossier `/(root)`, puis enregistre.
5. GitHub Pages publiera le site à une adresse du type `https://TON-PSEUDO.github.io/les-bonnes-choses-francaises/`.
6. Le premier déploiement peut prendre quelques minutes.

## Automatisation RSS

Le workflow `.github/workflows/collect-rss.yml` lance le collecteur à 06 h, 12 h et 18 h UTC et crée une demande de fusion contenant les nouveaux sujets du flux RSS Service-Public.

Pour que le workflow puisse créer cette demande de fusion :
1. Ouvre **Settings → Actions → General**.
2. Dans **Workflow permissions**, autorise les permissions de lecture et d'écriture.
3. Si le dépôt propose le réglage, active **Allow GitHub Actions to create and approve pull requests**.
4. Dans **Actions**, lance manuellement le workflow une première fois pour le tester.

Le robot collecte des titres, extraits courts et liens. Il ne rédige pas d'articles et ne les publie pas tout seul.

## Préparation et publication d'un article

L'outil `redaction.html` est une page de préparation publique, pas un espace privé ou protégé par mot de passe. Ne saisis aucune information confidentielle dedans. Il aide à préparer un export JSON.

Cycle éditorial :
1. Examiner les sujets reçus dans `inbox/`.
2. Ouvrir les sources originales et vérifier les informations.
3. Utiliser ChatGPT avec le prompt de `PROMPT_IA.md` pour préparer une proposition.
4. Relire, corriger et valider humainement le texte.
5. Ajouter l'article approuvé dans `articles.json`.
6. Envoyer la modification dans GitHub. GitHub Pages met le site à jour après le commit.

## Format d'un article publié

Ajouter un objet à la liste dans `articles.json` :

```json
[
  {
    "title": "Titre de l'article",
    "category": "Société",
    "summary": "Résumé original et factuel.",
    "source_url": "https://www.service-public.gouv.fr/",
    "date": "2026-12-07",
    "status": "published",
    "author": "Rédaction assistée par IA"
  }
]
```

Catégories prévues : Société, Économie, Technologie, Environnement, Culture, Sciences et Sport.

## Limites importantes

- La collecte RSS est automatisée ; la rédaction IA quotidienne ne l'est pas dans cette première version.
- ChatGPT n'est pas appelé automatiquement depuis GitHub.
- La validation humaine reste obligatoire avant publication.
- Le site est public et ne possède pas de compte rédacteur ni de système de connexion.
- Les limites et règles des offres gratuites peuvent évoluer.

## Sources et droits

Flux RSS utilisé :
https://www.service-public.gouv.fr/abonnements/rss/actu-actualites-particuliers.rss

Vérifie les conditions de réutilisation de chaque source. Un flux RSS n'autorise pas automatiquement la republication intégrale des articles ou de leurs images. Rédige des synthèses originales et renvoie vers les sources.

## Sécurité

Ne place jamais de mot de passe, clé API ou jeton dans le dépôt. Le dépôt étant public, tout fichier qui s'y trouve peut être consulté par n'importe qui.
