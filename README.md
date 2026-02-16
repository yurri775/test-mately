# Test Mately - Gestionnaire de tâches collaboratif temps réel

Application mobile professionnelle de gestion de tâches avec mises à jour en temps réel.

## Stack technique

### Backend
- **Node.js** + **Express** - Serveur API REST
- **MongoDB** + **Mongoose** - Base de données NoSQL
- **Socket.io** - Communication temps réel bidirectionnelle
- **Winston** - Logging professionnel

### Frontend
- **React Native** (Expo) - Application mobile cross-platform
- **Redux** - Gestion d'état centralisée
- **Axios** - Client HTTP avec intercepteurs
- **Socket.io Client** - Réception événements temps réel

## Architecture

### Backend

```
backend/
├── config/
│   └── database.js          # Configuration MongoDB avancée
├── controllers/
│   └── taskController.js    # Logique métier
├── models/
│   └── Task.js              # Modèle Mongoose avec méthodes statiques
├── routes/
│   └── tasks.js             # Routes API avec Socket.io
├── utils/
│   └── logger.js            # Logger Winston
└── server.js                # Serveur Express + Socket.io
```

### Frontend

```
mobile/
├── src/
│   ├── components/
│   │   ├── TaskItem.js      # Composant tâche avec animations
│   │   └── TaskList.js      # FlatList optimisée
│   ├── redux/
│   │   ├── actions/
│   │   │   ├── types.js     # Types d'actions
│   │   │   └── taskActions.js # Actions avec Axios + Socket.io
│   │   ├── reducers/
│   │   │   ├── taskReducer.js # Reducer immutable
│   │   │   └── index.js     # Root reducer
│   │   └── store/
│   │       └── index.js     # Store Redux avec middleware
│   ├── screens/
│   │   └── HomeScreen.js    # Écran principal avec hooks Redux
│   └── services/
│       ├── api.js           # Service Axios avec intercepteurs
│       └── socket.js        # Service Socket.io singleton
├── App.js                   # Provider Redux
└── index.js                 # Point d'entrée
```

## Fonctionnalités techniques avancées

### MongoDB

**Modèle Task sophistiqué:**
- Schema avec validation complète
- Indexes composés pour performances optimales
- Méthodes statiques personnalisées (findAfterDate, getStatistics, advancedSearch)
- Méthodes d'instance (complete)
- Middlewares pre-save
- Virtuals pour calculs dynamiques

**Exemples d'optimisations:**
```javascript
// Index composé
taskSchema.index({ status: 1, createdAt: -1 });

// Index text pour recherche full-text
taskSchema.index({ title: 'text', tags: 'text' });

// Méthode statique avec agrégation
taskSchema.statics.getStatistics = async function() {
  return await this.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
};
```

### Redux

**Architecture Flux moderne:**
- Actions asynchrones avec redux-thunk
- État immutable avec spread operators
- Selectors avec useSelector
- Dispatch optimisé avec useDispatch
- Redux Logger pour le debugging

**Gestion des événements temps réel:**
```javascript
// Action qui écoute Socket.io
export const initializeSocket = () => (dispatch) => {
  socketService.on('task:created', (task) => {
    dispatch({ type: TASK_CREATED_REALTIME, payload: task });
  });
};
```

### Axios

**Configuration professionnelle:**
- Instance centralisée avec baseURL
- Intercepteurs de requêtes (logs, headers, auth)
- Intercepteurs de réponses (erreurs centralisées)
- Timeout configuré
- Gestion des erreurs HTTP

**Exemple d'intercepteur:**
```javascript
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Rediriger vers login
    }
    return Promise.reject(error);
  }
);
```

### Socket.io

**Communication bidirectionnelle:**
- Connexion/déconnexion automatique
- Reconnexion avec retry
- Événements métier (task:created, task:updated, task:deleted)
- Événements système (connected, disconnected, error)
- Singleton pattern pour instance unique

**Événements temps réel:**
```javascript
Backend émet:
- task:created → Frontend met à jour Redux
- task:updated → Frontend met à jour Redux
- task:deleted → Frontend met à jour Redux
- simulation:completed → Frontend notifie utilisateur
```

## Installation

### Prérequis
- Node.js >= 16
- MongoDB >= 5.0
- npm ou yarn
- Expo CLI: `npm install -g expo-cli`

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Éditer .env si nécessaire
npm start
```

Le serveur démarre sur `http://localhost:3000`

### Mobile

```bash
cd mobile
npm install
npm start
```

**Configuration importante:**
Modifier `mobile/src/services/api.js` et `mobile/src/services/socket.js`:
```javascript
const API_BASE_URL = 'http://192.168.1.XXX:3000/api'; // Votre IP
const SOCKET_URL = 'http://192.168.1.XXX:3000';
```

## API REST

### Endpoints

**GET /api/tasks**
- Query params: `after`, `limit`, `status`, `priority`
- Retourne les tâches avec filtres

**POST /api/tasks**
- Body: `{ title, status, priority, tags, estimatedTime }`
- Crée une tâche et émet `task:created` via Socket.io

**PUT /api/tasks/:id**
- Body: Updates
- Met à jour une tâche et émet `task:updated`

**DELETE /api/tasks/:id**
- Supprime une tâche et émet `task:deleted`

**DELETE /api/tasks**
- Supprime toutes les tâches et émet `tasks:cleared`

**GET /api/statistics**
- Retourne les statistiques agrégées

**POST /api/simulate**
- Lance la simulation (10 tâches / 5s)

### Exemples

```bash
# Récupérer les tâches
curl http://localhost:3000/api/tasks

# Créer une tâche
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Ma tâche","status":"todo","priority":"high"}'

# Lancer la simulation
curl -X POST http://localhost:3000/api/simulate
```

## Événements Socket.io

### Côté serveur (émission)

- **task:created** - Nouvelle tâche créée
- **task:updated** - Tâche modifiée
- **task:deleted** - Tâche supprimée
- **tasks:cleared** - Toutes les tâches supprimées
- **simulation:completed** - Simulation terminée
- **connected** - Confirmation de connexion

### Côté client (réception)

L'application mobile écoute ces événements et met à jour le store Redux automatiquement.

## Points techniques clés

### 1. Temps réel avec Socket.io

**Avantages vs polling:**
- Latence quasi-nulle (< 100ms)
- Pas de requêtes HTTP répétitives
- Économie de bande passante
- Vraie communication bidirectionnelle
- Reconnexion automatique

**Implémentation:**
```javascript
// Backend
io.emit('task:created', task);

// Frontend Redux action
socketService.on('task:created', (task) => {
  dispatch({ type: TASK_CREATED_REALTIME, payload: task });
});
```

### 2. Redux pour gestion d'état

**Pourquoi Redux:**
- État global accessible partout
- Flux de données prévisible
- Time-travel debugging
- Middleware pour asynchrone
- Séparation concerns (actions/reducers)

**Pattern utilisé:**
```javascript
// Action asynchrone
export const fetchTasks = () => async (dispatch) => {
  dispatch({ type: FETCH_TASKS_REQUEST });
  try {
    const data = await TaskAPI.getTasks();
    dispatch({ type: FETCH_TASKS_SUCCESS, payload: data });
  } catch (error) {
    dispatch({ type: FETCH_TASKS_FAILURE, payload: error });
  }
};
```

### 3. Axios pour HTTP

**Avantages vs fetch:**
- Syntaxe plus simple
- Transformation automatique JSON
- Timeout built-in
- Intercepteurs puissants
- Annulation de requêtes
- Protection XSRF

**Configuration:**
```javascript
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});
```

### 4. MongoDB optimisé

**Optimisations:**
- Index composés sur queries fréquentes
- Méthodes statiques pour logique réutilisable
- Aggregation framework pour statistiques
- Lean queries pour performances
- Connection pooling

**Exemple d'agrégation:**
```javascript
const stats = await Task.aggregate([
  { $group: { _id: '$status', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);
```

## Performances

### Backend
- Index MongoDB pour requêtes < 10ms
- Connection pooling (10 connexions max)
- Logs asynchrones avec Winston
- Gestion mémoire avec event emitters

### Frontend
- FlatList avec virtualisation
- Redux avec useSelector optimisé
- Animations natives (useNativeDriver: true)
- Mémoisation avec useCallback
- Évitement re-renders inutiles

## Tests

### Backend
```bash
cd backend
npm test  # À implémenter
```

### Mobile
```bash
cd mobile
npm test  # À implémenter
```

## Déploiement

### Backend
- Heroku, AWS EC2, DigitalOcean
- MongoDB Atlas pour production
- Variables d'environnement sécurisées
- PM2 pour process management

### Mobile
- Expo EAS Build pour APK/IPA
- TestFlight (iOS) / Google Play Internal Testing
- CodePush pour OTA updates

## Évolutions possibles

### Court terme
- Tests unitaires (Jest) + intégration
- Authentification JWT
- Permissions par rôle
- Filtres avancés

### Long terme
- Notifications push (Firebase)
- Mode offline (AsyncStorage + sync queue)
- Websocket fallback (polling graceful)
- Pagination infinie
- Multi-projets

## Troubleshooting

### Erreur de connexion MongoDB
```bash
# Vérifier que MongoDB tourne
mongosh --eval "db.adminCommand('ping')"
```

### Socket.io ne se connecte pas
- Vérifier l'URL dans `mobile/src/services/socket.js`
- Sur appareil physique, utiliser IP (pas localhost)
- Vérifier le firewall

### Redux DevTools
```bash
npm install --save-dev redux-devtools-extension
# Ajouter au store configuration
```

## Auteur

Développé avec expertise en:
- React Native
- JavaScript ES6+
- NoSQL (MongoDB)
- Redux
- Axios
- Socket.io

## Licence

MIT
