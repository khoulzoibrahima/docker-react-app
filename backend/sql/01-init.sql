-- Créez le schéma et la table tasks
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Données d'exemple
INSERT INTO tasks (title, completed) VALUES
  ('Apprendre Docker', false),
  ('Créer une app React', false),
  ('Ajouter PostgreSQL', false),
  ('Déployer en production', false);
