# 🚗 InspectAuto — Application de vérification d'immatriculation

Application complète (NestJS + React) pour vérifier si un véhicule doit être inspecté ou non, basée sur une liste Excel.

---

## Architecture du projet

```
vehicle-inspection/
├── backend/                        # API NestJS (port 3001)
│   ├── src/
│   │   ├── main.ts                 # Point d'entrée, CORS, validation
│   │   ├── app.module.ts           # Module racine
│   │   └── vehicles/
│   │       ├── vehicles.module.ts  # Module + config Multer
│   │       ├── vehicles.controller.ts  # Routes REST
│   │       ├── vehicles.service.ts     # Logique métier + lecture Excel
│   │       └── vehicles.dto.ts         # DTOs & interfaces TypeScript
│   ├── uploads/                    # Fichier Excel stocké ici
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                       # App React (port 5173)
│   ├── src/
│   │   ├── main.tsx               # Entrée React
│   │   ├── App.tsx                # Navigation tabs
│   │   ├── types/index.ts         # Types TypeScript
│   │   ├── services/api.ts        # Appels Axios
│   │   ├── hooks/useOcr.ts        # OCR avec Tesseract.js
│   │   ├── components/
│   │   │   ├── CameraScanner.tsx  # Scanner caméra + OCR
│   │   │   └── ResultCard.tsx     # Affichage résultat (rouge/vert)
│   │   └── pages/
│   │       ├── CheckPage.tsx      # Page de vérification
│   │       └── ManagePage.tsx     # Page gestion Excel
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── generate_sample.py             # Génère un flex.xlsm de démo
└── README.md
```

---

## Installation

### Prérequis
- **Node.js** ≥ 18
- **npm** ≥ 9

### 1. Backend NestJS

```bash
cd vehicle-inspection/backend
npm install
```

### 2. Frontend React

```bash
cd vehicle-inspection/frontend
npm install
```

---

## Lancement du projet

### Terminal 1 — Backend (port 3001)

```bash
cd vehicle-inspection/backend
npm run start:dev
```

### Terminal 2 — Frontend (port 5173)

```bash
cd vehicle-inspection/frontend
npm run dev
```

Ouvrez **http://localhost:5173**

---

## Générer un fichier Excel de démonstration

```bash
# Depuis la racine du projet
python3 generate_sample.py
```

Ensuite, soit :
- Copiez `flex.xlsm` dans `backend/uploads/` → chargé automatiquement au démarrage
- Ou uploadez-le via l'interface web (**onglet "Gestion Excel"**)

---

## API REST

### POST `/vehicles/check`
Vérifie si un véhicule est dans la liste des interdits.

```bash
curl -X POST http://localhost:3001/vehicles/check \
  -H "Content-Type: application/json" \
  -d '{"immatriculation": "HD-796-KH"}'
```

**Réponse (interdit) :**
```json
{
  "inspect": false,
  "message": "VOITURE À NE PAS INSPECTER",
  "vehicle": {
    "marque": "RENAULT",
    "modele": "KANGOO",
    "immatriculation": "HD-796-KH"
  }
}
```

**Réponse (autorisé) :**
```json
{
  "inspect": true,
  "message": "VOITURE À INSPECTER",
  "vehicle": null
}
```

### GET `/vehicles`
Retourne toute la liste des véhicules interdits.

```bash
curl http://localhost:3001/vehicles
```

### POST `/vehicles/upload`
Upload d'un nouveau fichier Excel.

```bash
curl -X POST http://localhost:3001/vehicles/upload \
  -F "file=@/chemin/vers/flex.xlsm"
```

---

## Format du fichier Excel attendu

Le fichier doit contenir une feuille avec ces colonnes (ligne 1 = en-têtes) :

| Marque   | Modele  | Immatriculation |
|----------|---------|-----------------|
| TOYOTA   | AVENSIS | CP-157-MF       |
| RENAULT  | KANGOO  | HD-796-KH       |
| RENAULT  | KANGOO  | HD-998-GR       |

**Règles de normalisation automatique des immatriculations :**
- Conversion en MAJUSCULES
- Suppression des espaces
- Conservation des tirets
- Formats reconnus : `AB-123-CD`, `CP-157-MF`, anciens formats

---

## Fonctionnalités

### ✅ Page "Vérification"
- Saisie manuelle de l'immatriculation (touche Entrée ou bouton)
- Résultat **VERT** "VOITURE À INSPECTER"
- Résultat **ROUGE** "VOITURE À NE PAS INSPECTER" avec détails du véhicule
- Scanner caméra avec OCR (Tesseract.js)
- Lancement automatique de la vérification après scan

### ✅ Page "Gestion Excel"
- Upload drag & drop du fichier `.xlsm/.xlsx/.xls`
- Affichage du nombre de véhicules chargés
- Date de dernière mise à jour
- Tableau avec tous les véhicules interdits
- Filtre/recherche en temps réel

---

## Améliorations pour la production

### Sécurité
- [ ] Authentification JWT (agents autorisés uniquement)
- [ ] Rate limiting sur les endpoints
- [ ] Validation et sanitization renforcées
- [ ] HTTPS obligatoire

### Performance
- [ ] Base de données (PostgreSQL/SQLite) au lieu de la mémoire
- [ ] Cache Redis pour les requêtes fréquentes
- [ ] Pagination du tableau pour de grandes listes

### OCR / Scanner
- [ ] Intégration d'une API OCR cloud (Google Vision, AWS Rekognition)
- [ ] Recadrage auto de la plaque avant OCR
- [ ] Scan vidéo continu (sans bouton "capturer")
- [ ] Feedback sonore pour indiquer le résultat

### Déploiement
- [ ] Docker + Docker Compose
- [ ] Variables d'environnement (.env)
- [ ] CI/CD (GitHub Actions)
- [ ] Monitoring (logs centralisés, alertes)

### UX
- [ ] Historique des dernières vérifications (sessionStorage)
- [ ] Mode hors-ligne (PWA + service worker)
- [ ] Export CSV de la liste
- [ ] Notifications push pour mises à jour de la liste

---

## Dépannage

**Port déjà utilisé :**
```bash
# Changer le port backend dans backend/src/main.ts (ligne PORT)
# Changer le proxy dans frontend/vite.config.ts
```

**Erreur CORS :**
Vérifiez que le frontend tourne bien sur `http://localhost:5173`

**Fichier Excel non reconnu :**
- Vérifiez que les colonnes s'appellent bien `Marque`, `Modele`, `Immatriculation`
- Le service cherche aussi des variantes : `Brand`, `Make`, `Model`, `Plaque`, etc.
# vehicle-inspection
