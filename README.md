# GED Intelligence — Frontend (Assistant documentaire RAG)

Interface web de démonstration du système RAG de **GED Consulting**. Elle met face à face les deux moteurs de recherche de la GED :

- **RAG simple** — recherche vectorielle top-5 par similarité cosinus.
- **RAG enrichi** — recherche vectorielle *filtrée par métadonnées* détectées dans la question (département, type de document, tag, année, version en vigueur).

L'objectif est de montrer visuellement que le RAG enrichi trouve le bon document quand le RAG simple se trompe.

---

## 1. Prérequis

- **Node.js ≥ 18** (testé avec Node 24)
- Backend Spring Boot démarré sur **`http://localhost:8080`**

## 2. Lancer le backend

Depuis le dossier du backend (non fourni ici) :

```bash
mvn spring-boot:run
# ou
java -jar ged-backend.jar
```

Vérifier : `curl http://localhost:8080/rag/index` → `{"indexed":17}`

> **CORS :** le backend n'a pas de config CORS. Ce frontend s'en affranchit via un **proxy de dev Vite** : toutes les requêtes partent vers `/rag/*` en origine identique et sont redirigées vers `localhost:8080`. Aucune modification backend n'est nécessaire.

## 3. Lancer le frontend

```bash
npm install
npm run dev
```

Puis ouvrir **http://localhost:5173** (le serveur de dev écoute aussi sur le réseau via `host: true`).

> Le dev server étant déjà lancé au moment du build, une page peut répondre à cette URL directement.

### Production (optionnel)

```bash
npm run build && npm run preview
```

> ⚠️ `npm run preview` ne gère **pas** le proxy. En production il faut soit activer le CORS côté backend, soit servir les fichiers statiques derrière un reverse-proxy qui route `/rag/*` vers `:8080`.

## 4. Endpoints consommés

| Page | Endpoint | Utilisation |
|---|---|---|
| Question | `GET /rag/ask/compare?question=…&minScore=0.0` | Réponses comparées Simple vs Enrichi (une requête = les deux moteurs) |
| Résumé | `GET /rag/summarize/compare?question=…` | Résumés comparés |
| Ingestion | `GET /rag/documents` | Liste des documents et métadonnées |
| Ingestion | `POST /rag/document` | Ajout d'un document (texte libre) |
| Ingestion | `GET /rag/index` | Réindexation → `{indexed: N}` |
| Ingestion | `DELETE /rag/documents` | Suppression totale (avec confirmation) |
| Évaluation | `GET /rag/evaluate?max=5&mode=simple\|metadata` | Métriques Recall@5, Recall@1, Precision@5, Faithfulness |
| Évaluation | `GET /rag/evaluate/chart?mode=simple\|metadata` | Rapport HTML du backend (onglet ou iframe) |

## 5. Notes techniques

- **Timeout généreux :** le LLM local (LM Studio, phi-3.1-mini) met 60 à 120 s. Toutes les requêtes ont un timeout de **200 s** (AbortController) et l'UI affiche un loader *« Le modèle réfléchit… »* avec temps écoulé, sans bloquer la navigation.
- **Encodage :** les paramètres sont encodés via `encodeURIComponent` (accents, espaces). Les réponses UTF-8 sont décodées par `res.json()` — aucun ré-encodage manuel.
- **Comparaison mise en avant :** panneau **RAG enrichi** surligné en vert avec badge `✓ Filtre appliqué — confiance 0.90` et affichage de la trace du filtre (`strategy`, `filter`, `confidence`, `filterApplied`, `fallback`). La trace est `null` en mode simple, ce qui matérialise la valeur ajoutée du RAG enrichi.

## 6. Architecture

```
src/
├── api.js                 # wrapper fetch (timeout 200 s, encodeURIComponent, erreurs en français)
├── format.jsx             # formatage (score %, dates FR) + mini-renderer Markdown + parsing métriques
├── App.jsx                # shell : sidebar, topbar, thème sombre/clair, onglets
├── components/            # Loader, QuestionForm, CompareView, AnswerPanel, SourceCard, MetricChart
└── pages/                 # QuestionPage, ResumePage, IngestionPage, EvaluationPage
```

Stack : **Vite 6 + React 18 + Tailwind CSS v4** (dark par défaut, toggle clair), icônes `lucide-react`. Aucune lib de routage ni de graphique — tout est en CSS.
# ged-intelligent-frontend
# ged-intelligent-frontend
