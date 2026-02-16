# Architecture technique - Test Mately

## Vue d'ensemble

Application temps réel avec architecture moderne basée sur:
- **Backend**: Node.js + Express + MongoDB + Socket.io
- **Frontend**: React Native + Redux + Axios + Socket.io Client

## Flux de données

### 1. Chargement initial

```
[Mobile App]
    |
    | dispatch(fetchTasks())
    |
    v
[Redux Action]
    |
    | axios.get('/api/tasks')
    |
    v
[Backend API]
    |
    | Task.find().sort().limit()
    |
    v
[MongoDB]
    |
    | return tasks[]
    |
    v
[Redux Reducer]
    |
    | UPDATE_TASKS
    |
    v
[React Component]
    |
    | re-render avec nouvelles données
```

### 2. Mise à jour temps réel

```
[Utilisateur A] -----> [Backend API] -----> [MongoDB]
                          |
                          | io.emit('task:created', task)
                          |
                          v
                    [Socket.io Server]
                          |
                          | broadcast
                          |
            +-------------+-------------+
            |                           |
            v                           v
    [Utilisateur B]              [Utilisateur C]
      Socket.io Client            Socket.io Client
            |                           |
            | dispatch(action)          | dispatch(action)
            |                           |
            v                           v
      Redux Store                 Redux Store
            |                           |
            v                           v
      UI Update                   UI Update
```

## Architecture Redux

### Store Structure

```javascript
{
  tasks: {
    tasks: [],              // Liste des tâches
    newTaskIds: [],         // IDs des tâches récentes
    loading: false,         // État de chargement
    error: null,            // Erreur éventuelle
    socketConnected: false, // État connexion Socket.io
    simulationRunning: false, // État simulation
    lastFetchDate: null,    // Dernière sync
    statistics: null        // Stats agrégées
  }
}
```

### Actions Flow

```
Component
   |
   | dispatch(asyncAction())
   |
   v
Middleware (thunk)
   |
   | async call (Axios ou Socket.io)
   |
   v
Reducer
   |
   | update state immutably
   |
   v
Store
   |
   | notify subscribers
   |
   v
Component (useSelector)
   |
   | re-render
```

### Async Actions Pattern

```javascript
// Pattern standard pour actions asynchrones
export const actionName = (params) => async (dispatch, getState) => {
  // 1. Action de début
  dispatch({ type: ACTION_REQUEST });
  
  try {
    // 2. Appel API
    const response = await API.method(params);
    
    // 3. Action de succès
    dispatch({
      type: ACTION_SUCCESS,
      payload: response.data
    });
    
    return response.data;
  } catch (error) {
    // 4. Action d'échec
    dispatch({
      type: ACTION_FAILURE,
      payload: error.message
    });
    
    throw error;
  }
};
```

## Architecture Socket.io

### Connexion et Lifecycle

```javascript
// Initialisation
socketService.connect()
   |
   | new Socket(url, options)
   |
   v
Socket Instance
   |
   +-- on('connect') -----> dispatch(SOCKET_CONNECTED)
   |
   +-- on('disconnect') --> dispatch(SOCKET_DISCONNECTED)
   |
   +-- on('error') -------> dispatch(SOCKET_ERROR)
   |
   +-- on('task:created') -> dispatch(TASK_CREATED_REALTIME)
```

### Event Handlers

**Backend:**
```javascript
// Émission lors d'une création
const task = await Task.create(data);
io.emit('task:created', task);
```

**Frontend:**
```javascript
// Réception et dispatch Redux
socketService.on('task:created', (task) => {
  dispatch({
    type: TASK_CREATED_REALTIME,
    payload: task
  });
});
```

### Reconnexion automatique

```
Socket.io Client
   |
   | connection lost
   |
   v
Reconnection Logic
   |
   +-- attempt 1 (delay: 1s)
   +-- attempt 2 (delay: 2s)
   +-- attempt 3 (delay: 4s)
   +-- attempt 4 (delay: 8s)
   +-- attempt 5 (delay: 16s)
   |
   | success ou failure
   |
   v
dispatch(SOCKET_RECONNECTED) ou dispatch(SOCKET_RECONNECT_FAILED)
```

## Architecture MongoDB

### Schema Design

```javascript
TaskSchema {
  _id: ObjectId,
  title: String (indexed),
  status: String (indexed),
  priority: String,
  tags: [String] (text indexed),
  assignedTo: String (indexed),
  estimatedTime: Number,
  createdAt: Date (indexed),
  updatedAt: Date (indexed),
  completedAt: Date
}

// Index composés
index({ status: 1, createdAt: -1 })  // Requêtes par statut triées
index({ assignedTo: 1, status: 1 })   // Tâches d'un user
index({ createdAt: -1 })              // Tâches récentes
```

### Query Optimization

```javascript
// Sans index: O(n) - full collection scan
Task.find({ status: 'todo' }).sort({ createdAt: -1 })

// Avec index: O(log n) - index scan
// Index utilisé: { status: 1, createdAt: -1 }

// Explain plan
Task.find({ status: 'todo' }).explain('executionStats')
/*
{
  executionStats: {
    executionTimeMillis: 2,  // 2ms au lieu de 200ms
    totalDocsExamined: 10,   // au lieu de 10000
    executionStages: {
      stage: 'IXSCAN',       // Index Scan
      indexName: 'status_1_createdAt_-1'
    }
  }
}
*/
```

### Aggregation Pipeline

```javascript
// Statistiques avancées
Task.aggregate([
  // Stage 1: Grouper par statut
  {
    $group: {
      _id: '$status',
      count: { $sum: 1 },
      avgTime: { $avg: '$estimatedTime' },
      tasks: { $push: '$$ROOT' }
    }
  },
  
  // Stage 2: Calculer pourcentages
  {
    $project: {
      status: '$_id',
      count: 1,
      avgTime: { $round: ['$avgTime', 2] },
      percentage: {
        $multiply: [
          { $divide: ['$count', { $sum: '$count' }] },
          100
        ]
      }
    }
  },
  
  // Stage 3: Trier par count
  { $sort: { count: -1 } }
]);
```

## Architecture Axios

### Instance Configuration

```javascript
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});
```

### Interceptors Chain

```
Request Flow:
   |
   v
[Request Interceptor] --> Add headers, logs, auth token
   |
   v
[Axios Core] -----------> HTTP Request
   |
   v
[Server Response]
   |
   v
[Response Interceptor] -> Handle errors, transform data
   |
   v
[Promise Resolution] ---> return data or throw error
   |
   v
[Caller]
```

### Error Handling Strategy

```javascript
try {
  const response = await TaskAPI.getTasks();
  // Success: response.data disponible
} catch (error) {
  if (error.response) {
    // Erreur serveur (4xx, 5xx)
    // error.response.status
    // error.response.data
  } else if (error.request) {
    // Pas de réponse (timeout, network error)
    // error.request
  } else {
    // Erreur de configuration
    // error.message
  }
}
```

## Performance Optimizations

### Backend

**1. Connection Pooling**
```javascript
mongoose.connect(uri, {
  maxPoolSize: 10,  // 10 connexions simultanées
  minPoolSize: 2    // 2 connexions minimum
});
```

**2. Query Performance**
```javascript
// Mauvais: charge tout en mémoire
const tasks = await Task.find();

// Bon: utilise curseur
const tasks = await Task.find().lean().limit(20);
// lean() = pas de méthodes Mongoose (plus rapide)
```

**3. Indexes**
```javascript
// Toujours créer index sur:
// - Champs de tri
// - Champs de filtrage fréquents
// - Champs de jointure

taskSchema.index({ createdAt: -1 });
```

### Frontend

**1. React Optimizations**
```javascript
// useCallback pour éviter re-créations
const handlePress = useCallback(() => {
  dispatch(action());
}, [dispatch]);

// useSelector avec égalité shallow
const tasks = useSelector(state => state.tasks.tasks);

// Mémoisation composants
const TaskItem = React.memo(TaskItemComponent);
```

**2. FlatList Optimizations**
```javascript
<FlatList
  data={tasks}
  initialNumToRender={10}      // Render initial: 10 items
  maxToRenderPerBatch={10}     // Batch size: 10
  windowSize={5}               // Viewport multiplier
  removeClippedSubviews={true} // Détacher vues hors écran
  updateCellsBatchingPeriod={50} // Batch updates: 50ms
/>
```

**3. Animations Natives**
```javascript
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 500,
  useNativeDriver: true  // IMPORTANT: utilise thread natif
});
```

## Security Considerations

### Backend

**1. Validation entrées**
```javascript
// Mongoose schema validation
title: {
  type: String,
  required: true,
  minlength: 3,
  maxlength: 200,
  trim: true
}
```

**2. Rate Limiting**
```javascript
// À implémenter
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // max 100 requêtes
});

app.use('/api', limiter);
```

**3. CORS Configuration**
```javascript
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
};
```

### Frontend

**1. Environnement Variables**
```javascript
// Ne JAMAIS commit d'API keys
const API_KEY = process.env.REACT_NATIVE_API_KEY;
```

**2. Input Sanitization**
```javascript
// Nettoyer les inputs utilisateur
const sanitizedTitle = title.trim().slice(0, 200);
```

## Testing Strategy

### Backend Tests

```javascript
// Unit tests (models)
describe('Task Model', () => {
  it('should validate required fields', () => {
    const task = new Task({});
    expect(task.validate()).toThrow();
  });
});

// Integration tests (API)
describe('POST /api/tasks', () => {
  it('should create a task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({ title: 'Test', status: 'todo' });
    
    expect(res.status).toBe(201);
    expect(res.body.task).toBeDefined();
  });
});
```

### Frontend Tests

```javascript
// Component tests
import { render, fireEvent } from '@testing-library/react-native';

describe('TaskItem', () => {
  it('should render task title', () => {
    const task = { title: 'Test', status: 'todo' };
    const { getByText } = render(<TaskItem task={task} />);
    expect(getByText('Test')).toBeDefined();
  });
});

// Redux tests
describe('taskReducer', () => {
  it('should handle FETCH_TASKS_SUCCESS', () => {
    const action = {
      type: FETCH_TASKS_SUCCESS,
      payload: [{ _id: '1', title: 'Test' }]
    };
    const newState = taskReducer(undefined, action);
    expect(newState.tasks).toHaveLength(1);
  });
});
```

## Monitoring & Logging

### Backend Logging

```javascript
// Winston logger
logger.info('Requête reçue', {
  method: req.method,
  path: req.path,
  ip: req.ip
});

logger.error('Erreur critique', {
  error: err.message,
  stack: err.stack
});
```

### Frontend Logging

```javascript
// Redux Logger (dev only)
const middleware = [thunk];
if (__DEV__) {
  middleware.push(logger);
}

// Console logs structurés
console.log('[Socket.io] Événement reçu:', {
  event: 'task:created',
  payload: task
});
```

## Scalability

### Horizontal Scaling

```
[Load Balancer]
      |
      +-- [Server 1] --> MongoDB
      +-- [Server 2] --> MongoDB
      +-- [Server 3] --> MongoDB
      
Socket.io avec Redis adapter:
- Pub/Sub pour broadcast cross-servers
- Session stickiness pour WebSocket
```

### Database Sharding

```javascript
// Sharding par date de création
// Shard 1: tasks created < 2024
// Shard 2: tasks created >= 2024

// Replica sets pour haute disponibilité
Primary --> Secondary 1
        --> Secondary 2
```

---

Architecture conçue pour:
- Performance maximale
- Scalabilité horizontale
- Maintenabilité long terme
- Debugging facilité
- Extensibilité future
