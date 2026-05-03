import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('Chargement...')
  const [tasks, setTasks] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Au chargement, récupérez les données du backend
  useEffect(() => {
    fetchMessage()
    fetchTasks()
  }, [])

  // Récupérez le message du serveur
  const fetchMessage = async () => {
    try {
      const res = await fetch('/api/message')
      const data = await res.json()
      setMessage(data.message)
    } catch (err) {
      setMessage('❌ Erreur de connexion au serveur')
      console.error('Erreur:', err)
    }
  }

  // Récupérez tous les tasks
  const fetchTasks = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/tasks')
      if (!res.ok) throw new Error('Erreur lors de la récupération des tasks')
      const data = await res.json()
      setTasks(data)
    } catch (err) {
      setError('Erreur: ' + err.message)
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  // Ajouter un nouveau task
  const addTask = async () => {
    if (!inputValue.trim()) {
      setError('Le titre ne peut pas être vide')
      return
    }

    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: inputValue })
      })

      if (!res.ok) throw new Error('Erreur lors de l\'ajout du task')

      setInputValue('')
      await fetchTasks()
    } catch (err) {
      setError('Erreur: ' + err.message)
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  // Supprimer un task
  const deleteTask = async (id) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erreur lors de la suppression du task')
      await fetchTasks()
    } catch (err) {
      setError('Erreur: ' + err.message)
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  // Marquer un task comme complété
  const toggleTask = async (id, completed) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      })

      if (!res.ok) throw new Error('Erreur lors de la mise à jour du task')
      await fetchTasks()
    } catch (err) {
      setError('Erreur: ' + err.message)
      console.error('Erreur:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="App">
      <header>
        <h1>React + Docker + PostgreSQL</h1>
        <p className="message">{message}</p>
      </header>

      <main>
        <div className="todo-section">
          <h2>📝 Ma Liste de Tâches (Base de Données)</h2>

          {error && <div className="error-box">{error}</div>}

          <div className="input-group">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              placeholder="Ajouter une tâche..."
              disabled={loading}
            />
            <button onClick={addTask} disabled={loading}>
              {loading ? '⏳ Ajout...' : '➕ Ajouter'}
            </button>
          </div>

          {loading && <p className="loading">Chargement...</p>}

          {tasks.length === 0 && !loading ? (
            <p className="empty-state">Aucune tâche. Commencez par en ajouter une! 🚀</p>
          ) : (
            <ul className="todo-list">
              {tasks.map((task) => (
                <li key={task.id} className={task.completed ? 'completed' : ''}>
                  <input
                    type="checkbox"
                    checked={task.completed || false}
                    onChange={() => toggleTask(task.id, task.completed)}
                    disabled={loading}
                  />
                  <span>{task.title}</span>
                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                    disabled={loading}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="task-count">
            {tasks.length} tâche{tasks.length !== 1 ? 's' : ''}
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
