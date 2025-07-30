import React, { useState, useEffect } from 'react';
import './App.css';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  category: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<'All' | 'Completed' | 'Pending'>('All');
  const [sortBy, setSortBy] = useState<'DueDate' | 'Priority'>('DueDate');

  useEffect(() => {
    const storedTodos = localStorage.getItem('todos');
    if (storedTodos) setTodos(JSON.parse(storedTodos));
  }, []);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text: string, category: string, dueDate: string, priority: 'Low' | 'Medium' | 'High') => {
    const newTodo: Todo = {
      id: Date.now(),
      text,
      completed: false,
      category,
      dueDate,
      priority,
    };
    setTodos([...todos, newTodo]);
  };

  const toggleTodo = (id: number) => {
    setTodos(
      todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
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
            <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;