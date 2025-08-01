import React, { useState, useEffect } from 'react';
import './App.css';
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api/todos';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  createdAt: string;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<'All' | 'Completed' | 'Pending'>('All');
  const [sortBy, setSortBy] = useState<'DueDate' | 'Priority'>('DueDate');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load todos from the API or use sample data if API is not available
  useEffect(() => {
    const loadTodos = async () => {
      try {
        setIsLoading(true);
        // First try to fetch from the API
        try {
          const data = await fetchTodos();
          setTodos(data);
          return; // If successful, return early
        } catch (apiError) {
          console.warn('API not available, using sample data:', apiError);
          // If API fails, use sample data
          const sampleTodos: Todo[] = [
            {
              id: '1',
              text: 'Complete the todo app',
              completed: false,
              category: 'Work',
              dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
              priority: 'High',
              createdAt: new Date().toISOString()
            },
            {
              id: '2',
              text: 'Add more features',
              completed: false,
              category: 'Work',
              dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days from now
              priority: 'Medium',
              createdAt: new Date().toISOString()
            },
            {
              id: '3',
              text: 'Test the application',
              completed: true,
              category: 'Testing',
              dueDate: new Date().toISOString().split('T')[0], // Today
              priority: 'Low',
              createdAt: new Date().toISOString()
            }
          ];
          setTodos(sampleTodos);
        }
      } catch (err) {
        setError('Failed to load todos. Using sample data instead.');
        console.error('Error loading todos:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadTodos();
  }, []);

  const addTodo = async (text: string, category: string, dueDate: string, priority: 'Low' | 'Medium' | 'High') => {
    try {
      setIsLoading(true);
      try {
        // Try to create todo via API
        const newTodo = await createTodo({
          text,
          category,
          dueDate,
          priority,
          completed: false,
        });
        setTodos([...todos, newTodo]);
      } catch (apiError) {
        console.warn('API not available, adding todo locally:', apiError);
        // If API fails, add to local state
        const newTodo: Todo = {
          id: Date.now().toString(),
          text,
          category,
          dueDate,
          priority,
          completed: false,
          createdAt: new Date().toISOString()
        };
        setTodos([...todos, newTodo]);
      }
    } catch (err) {
      setError('Failed to create todo. Please try again.');
      console.error('Error creating todo:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTodo = async (id: string) => {
    try {
      setIsLoading(true);
      const todo = todos.find(t => t.id === id);
      if (todo) {
        try {
          // Try to update via API
          const updatedTodo = await updateTodo(id, { completed: !todo.completed });
          setTodos(todos.map(t => (t.id === id ? updatedTodo : t)));
        } catch (apiError) {
          console.warn('API not available, updating todo locally:', apiError);
          // If API fails, update local state
          setTodos(todos.map(t => 
            t.id === id ? { ...t, completed: !t.completed } : t
          ));
        }
      }
    } catch (err) {
      setError('Failed to update todo. Please try again.');
      console.error('Error toggling todo:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      setIsLoading(true);
      try {
        // Try to delete via API
        await deleteTodo(id);
      } catch (apiError) {
        console.warn('API not available, deleting todo locally:', apiError);
        // Continue with local state update even if API fails
      }
      // Update local state in either case
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      setError('Failed to delete todo. Please try again.');
      console.error('Error deleting todo:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'All') return true;
    return filter === 'Completed' ? todo.completed : !todo.completed;
  });

  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sortBy === 'DueDate') return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    const priorityMap = { High: 1, Medium: 2, Low: 3 };
    return priorityMap[a.priority] - priorityMap[b.priority];
  });

  if (isLoading) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error">{error}</div>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="app">
      <h1>Todo List with Features</h1>
      <div className="controls">
        <input
          type="text"
          placeholder="Add todo text..."
          id="todoText"
        />
        <input
          type="text"
          placeholder="Category"
          id="todoCategory"
        />
        <input
          type="date"
          id="todoDueDate"
        />
        <select id="todoPriority">
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <button
          onClick={() => {
            const text = (document.getElementById('todoText') as HTMLInputElement).value.trim();
            const category = (document.getElementById('todoCategory') as HTMLInputElement).value;
            const dueDate = (document.getElementById('todoDueDate') as HTMLInputElement).value;
            const priority = (document.getElementById('todoPriority') as HTMLSelectElement).value as 'Low' | 'Medium' | 'High';
            if (text) {
              addTodo(text, category, dueDate, priority);
              (document.getElementById('todoText') as HTMLInputElement).value = '';
              (document.getElementById('todoCategory') as HTMLInputElement).value = '';
              (document.getElementById('todoDueDate') as HTMLInputElement).value = '';
              (document.getElementById('todoPriority') as HTMLSelectElement).value = 'Low';
            }
          }}
        >
          Add Todo
        </button>
        <div className="filters">
          <label>Filter: </label>
          <select onChange={(e) => setFilter(e.target.value as any)}>
            <option value="All">All</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
          <label>Sort by: </label>
          <select onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="DueDate">Due Date</option>
            <option value="Priority">Priority</option>
          </select>
        </div>
      </div>
      <ul className="todo-list">
        {sortedTodos.map(todo => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <div>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
              />
              <span className="todo-text">{todo.text}</span> - 
              <span className="todo-meta">{todo.category}, due {todo.dueDate}, {todo.priority} priority</span>
            </div>
            <button className="delete-btn" onClick={() => handleDeleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;