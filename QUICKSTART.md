# Démarrage rapide - Test Mately

Guide pour lancer l'application en moins de 5 minutes.

## Prérequis

- Node.js >= 16
- MongoDB >= 5.0
- Expo CLI: `npm install -g expo-cli`

## Installation

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

### 2. Mobile

```bash
cd mobile
npm install
```

### 3. Configuration

**Important:** Modifier les URLs dans le mobile pour pointer vers votre serveur.

**Fichier: `mobile/src/services/api.js`**
```javascript
const API_BASE_URL = 'http://192.168.1.XXX:3000/api';
```

**Fichier: `mobile/src/services/socket.js`**
```javascript
const SOCKET_URL = 'http://192.168.1.XXX:3000';
```

Remplacer `192.168.1.XXX` par votre IP locale:
- macOS/Linux: `ifconfig | grep inet`
- Windows: `ipconfig`

## Démarrage

### Terminal 1: MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

### Terminal 2: Backend

```bash
cd backend
npm start
```

Serveur démarré sur: `http://localhost:3000`

### Terminal 3: Mobile

```bash
cd mobile
npm start
```

Ensuite:
- Presser `a` pour Android
- Presser `i` pour iOS  
- Scanner le QR code avec Expo Go

## Test rapide

1. Ouvrir l'application mobile
2. Vérifier que "Connecté" s'affiche en haut
3. Appuyer sur "Simuler des ajouts"
4. Observer les tâches apparaître en temps réel
5. Tester le pull-to-refresh

## Vérifications

### Backend fonctionne

```bash
curl http://localhost:3000/health
```

Réponse attendue:
```json
{
  "status": "OK",
  "connections": {
    "database": "connected",
    "socketio": 1
  }
}
```

### Créer une tâche manuellement

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Ma première tâche",
    "status": "todo",
    "priority": "high",
    "tags": ["test"]
  }'
```

### Lancer la simulation

```bash
curl -X POST http://localhost:3000/api/simulate
```

10 tâches seront créées (1 toutes les 5 secondes).

## Troubleshooting

### Erreur "Cannot connect to MongoDB"

```bash
# Vérifier que MongoDB tourne
mongosh --eval "db.adminCommand('ping')"

# Si non démarré, lancer MongoDB
mongod
```

### Erreur "Network request failed" sur mobile

1. Vérifier que le backend tourne
2. Vérifier l'IP dans `api.js` et `socket.js`
3. Sur appareil physique, utiliser l'IP locale (pas localhost)
4. Désactiver le firewall temporairement

### Socket.io ne se connecte pas

1. Vérifier l'URL dans `socket.js`
2. Vérifier les logs backend
3. Tester la connexion:
```bash
curl http://192.168.1.XXX:3000/health
```

### Redux DevTools (optionnel)

```bash
cd mobile
npm install --save-dev redux-devtools-extension
```

Puis dans `src/redux/store/index.js`:
```javascript
import { composeWithDevTools } from 'redux-devtools-extension';

const store = createStore(
  rootReducer,
  composeWithDevTools(applyMiddleware(...middleware))
);
```

## Endpoints disponibles

### REST API

- `GET /api/tasks` - Liste des tâches
- `POST /api/tasks` - Créer une tâche
- `PUT /api/tasks/:id` - Modifier une tâche
- `DELETE /api/tasks/:id` - Supprimer une tâche
- `DELETE /api/tasks` - Tout supprimer
- `GET /api/statistics` - Statistiques
- `POST /api/simulate` - Simulation
- `GET /health` - Santé du serveur

### Socket.io Events

**Serveur émet:**
- `task:created` - Nouvelle tâche
- `task:updated` - Tâche modifiée
- `task:deleted` - Tâche supprimée
- `tasks:cleared` - Toutes supprimées
- `simulation:completed` - Simulation finie

**Client écoute:**
Ces événements mettent à jour Redux automatiquement.

## Fonctionnalités à tester

### Temps réel
1. Ouvrir l'app sur 2 appareils
2. Sur l'appareil 1, créer une tâche
3. Observer l'appareil 2 se mettre à jour instantanément

### Redux
1. Activer Redux DevTools
2. Observer les actions dispatched
3. Inspecter l'état du store

### Axios
1. Observer les logs console
2. Voir les requêtes HTTP
3. Tester la gestion d'erreurs (couper le backend)

### MongoDB
1. Ouvrir MongoDB Compass
2. Se connecter à `mongodb://localhost:27017`
3. Observer la collection `tasks`

## Logs

### Backend
```bash
# Logs en temps réel
tail -f logs/combined.log

# Erreurs seulement
tail -f logs/error.log
```

### Mobile
Les logs Redux apparaissent dans la console Metro.

## Prochaines étapes

Consulter:
- `README.md` - Documentation complète
- `ARCHITECTURE.md` - Architecture technique détaillée

---

Bon développement!
