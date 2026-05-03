# PostgreSQL + Docker Compose - Guide Complet

## 📋 Fichiers Modifiés

### 1. `docker-compose.dev.yml` ✅
- Ajout du service PostgreSQL
- Database URL dans le backend
- Volume pour les données persistantes
- Health checks pour la DB

### 2. `backend/server.js` ✅
- Connexion PostgreSQL avec pool
- CRUD complet pour tasks
- GET /api/tasks - Récupérer tous les tasks
- POST /api/tasks - Créer un task
- PUT /api/tasks/:id - Mettre à jour un task
- DELETE /api/tasks/:id - Supprimer un task

### 3. `frontend/src/App.jsx` ✅
- Appels API pour les tasks
- Interface complète (ajouter, supprimer, cocher)
- Gestion des erreurs
- États de chargement

### 4. `backend/package.json` ✅
- Ajouté: `pg` (driver PostgreSQL)

### 5. `backend/sql/01-init.sql` ✅
- Crée la table `tasks`
- Insère des données d'exemple

---

## 🚀 Lancer le Projet

### Prérequis
```bash
# Assurez-vous que Docker est installé
docker --version
docker-compose --version
```

### Démarrer Tout (Frontend + Backend + PostgreSQL)

```bash
# Arrêtez l'ancien setup (s'il tourne)
docker-compose -f docker-compose.dev.yml down

# Installez les dépendances backend (nouveau package pg)
cd backend
npm install
cd ..

# Lancez tout
docker-compose -f docker-compose.dev.yml --env-file .env.development up -d

# Regardez les logs
docker-compose -f docker-compose.dev.yml --env-file .env.development logs -f
```

### Attendez que Tout Soit Prêt

Vous devriez voir:
```
docker-react-app-db  | database system is ready to accept connections
docker-react-app-backend | ✅ PostgreSQL connected: 2024-...
docker-react-app-backend | 🚀 Serveur démarré sur http://localhost:3000
docker-react-app-frontend | ➜  Local:   http://localhost:5173/
```

---

## 🧪 Testez l'Application

### Frontend
```
http://localhost:5173
```

Vous devriez voir:
- ✅ Le titre "React + Docker + PostgreSQL"
- ✅ Le message du serveur
- ✅ La liste des tasks depuis la BD
- ✅ Pouvoir ajouter/supprimer des tasks

### Backend (API directement)

```bash
# Récupérer tous les tasks
curl http://localhost:3000/api/tasks

# Ajouter un task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Mon nouveau task"}'

# Marquer comme complété
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Supprimer un task
curl -X DELETE http://localhost:3000/api/tasks/1
```

### Base de Données Directement

```bash
# Accédez à PostgreSQL
docker-compose -f docker-compose.dev.yml exec db psql -U postgres -d myapp_dev

# À l'intérieur de psql:
SELECT * FROM tasks;
INSERT INTO tasks (title) VALUES ('Un nouveau task');
UPDATE tasks SET completed = true WHERE id = 1;
DELETE FROM tasks WHERE id = 1;
\q  # Pour quitter
```

---

## 🔍 Architecture

```
┌─────────────────────────────┐
│  Frontend (React)           │
│  http://localhost:5173      │
└────────────┬────────────────┘
             │ (fetch /api/tasks)
             ↓
┌─────────────────────────────┐
│  Backend (Express)          │
│  http://localhost:3000      │
│  - GET /api/tasks           │
│  - POST /api/tasks          │
│  - PUT /api/tasks/:id       │
│  - DELETE /api/tasks/:id    │
└────────────┬────────────────┘
             │ (SQL queries)
             ↓
┌─────────────────────────────┐
│  PostgreSQL                 │
│  localhost:5432             │
│  - Table: tasks             │
│  - Données persistantes      │
└─────────────────────────────┘
```

---

## 📊 Structure de la Table

```sql
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔄 Hot Reload

- ✅ Modifiez `frontend/src/App.jsx` → Rafraîchissement immédiat (Vite HMR)
- ✅ Modifiez `backend/server.js` → Redémarrage automatique (Nodemon)
- ✅ Modifiez le SQL → Relancez le conteneur DB

---

## 🛑 Arrêter Tout

```bash
docker-compose -f docker-compose.dev.yml --env-file .env.development down

# Avec suppression de la base de données
docker-compose -f docker-compose.dev.yml --env-file .env.development down -v
```

---

## 📝 Commandes Utiles

```bash
# Voir tous les logs
docker-compose -f docker-compose.dev.yml --env-file .env.development logs -f

# Logs d'un service spécifique
docker-compose -f docker-compose.dev.yml --env-file .env.development logs -f backend
docker-compose -f docker-compose.dev.yml --env-file .env.development logs -f db
docker-compose -f docker-compose.dev.yml --env-file .env.development logs -f frontend

# Accéder au shell backend
docker-compose -f docker-compose.dev.yml --env-file .env.development exec backend bash

# Accéder à PostgreSQL
docker-compose -f docker-compose.dev.yml --env-file .env.development exec db psql -U postgres -d myapp_dev

# Redémarrer un service
docker-compose -f docker-compose.dev.yml --env-file .env.development restart backend
```

---

## 🎯 Checklist

✅ docker-compose.dev.yml avec PostgreSQL  
✅ backend/server.js avec CRUD PostgreSQL  
✅ frontend/src/App.jsx avec interface complète  
✅ backend/sql/01-init.sql pour créer la table  
✅ backend/package.json avec `pg`  
✅ Hot reload fonctionne  
✅ Données persistantes dans PostgreSQL  

---

## 🚀 Prochaines Étapes

1. ✅ **PostgreSQL Setup** (ce guide)
2. ⬜ Heroku Deployment
3. ⬜ AWS Deployment
4. ⬜ Kubernetes
5. ⬜ CI/CD

**Prêt pour Heroku ?** 🚀
