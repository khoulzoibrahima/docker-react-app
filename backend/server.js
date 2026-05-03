const express = require('express');
const path = require('path');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();

// ============ MIDDLEWARE ============
app.use(cors());
app.use(express.json());

// ============ DATABASE CONNECTION ============
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:dev_password@localhost:5432/myapp_dev'
});

// Vérifiez la connexion à la base de données
pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
});

// Test de connexion
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection error:', err);
    } else {
        console.log('✅ PostgreSQL connected:', res.rows[0]);
    }
});

// ============ SERVIR FRONTEND (Production seulement) ============
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../frontend/dist')));
}

// ============ API ROUTES ============

// Test route
app.get('/api/message', (req, res) => {
    res.json({
        message: '✅ Bonjour depuis le serveur Node.js + PostgreSQL!'
    });
});

// ============ TASKS CRUD ============

// GET - Récupérer tous les tasks
app.get('/api/tasks', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, title, completed, created_at FROM tasks ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (err) {
        console.error('GET /api/tasks error:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET - Récupérer un task par ID
app.get('/api/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT id, title, completed, created_at FROM tasks WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('GET /api/tasks/:id error:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST - Créer un nouveau task
app.post('/api/tasks', async (req, res) => {
    try {
        const { title } = req.body;

        if (!title || title.trim() === '') {
            return res.status(400).json({ error: 'Le titre est requis' });
        }

        const result = await pool.query(
            'INSERT INTO tasks (title, completed) VALUES ($1, $2) RETURNING id, title, completed, created_at',
            [title, false]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('POST /api/tasks error:', err);
        res.status(500).json({ error: err.message });
    }
});

// PUT - Mettre à jour un task
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, completed } = req.body;

        // Au minimum, un des deux doit être fourni
        if (!title && completed === undefined) {
            return res.status(400).json({ error: 'Title ou completed requis' });
        }

        let query = 'UPDATE tasks SET updated_at = CURRENT_TIMESTAMP';
        const values = [];
        let paramCount = 1;

        if (title) {
            query += `, title = $${paramCount}`;
            values.push(title);
            paramCount++;
        }

        if (completed !== undefined) {
            query += `, completed = $${paramCount}`;
            values.push(completed);
            paramCount++;
        }

        query += ` WHERE id = $${paramCount} RETURNING id, title, completed, updated_at`;
        values.push(id);

        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('PUT /api/tasks/:id error:', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE - Supprimer un task
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM tasks WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json({ message: 'Task supprimé', id: result.rows[0].id });
    } catch (err) {
        console.error('DELETE /api/tasks/:id error:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============ FALLBACK POUR REACT ROUTER (Production seulement) ============
if (process.env.NODE_ENV === 'production') {
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    });
}

// ============ DÉMARRAGE DU SERVEUR ============
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Database: ${process.env.DATABASE_URL ? 'PostgreSQL' : 'Local'}\n`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down gracefully...');
    await pool.end();
    process.exit(0);
});
