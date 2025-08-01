interface Todo {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  createdAt: string;
}

const API_URL = 'http://localhost:5000/todos'; // Default local development URL

export const fetchTodos = async (): Promise<Todo[]> => {
  try {
    console.log('Fetching todos from:', API_URL);
    const response = await fetch(API_URL);
    console.log('Response status:', response.status);
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      throw new Error(`Failed to fetch todos: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    console.log('Fetched todos:', data);
    return data;
  } catch (error) {
    console.error('Error in fetchTodos:', error);
    throw error;
  }
};

export const createTodo = async (todo: Omit<Todo, 'id' | 'createdAt'>): Promise<Todo> => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(todo),
  });
  if (!response.ok) {
    throw new Error('Failed to create todo');
  }
  return response.json();
};

export const updateTodo = async (id: string, updates: Partial<Todo>): Promise<Todo> => {
  const response = await fetch(API_URL, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id, ...updates }),
  });
  if (!response.ok) {
    throw new Error('Failed to update todo');
  }
  return response.json();
};

export const deleteTodo = async (id: string): Promise<void> => {
  const response = await fetch(API_URL, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id }),
  });
  if (!response.ok) {
    throw new Error('Failed to delete todo');
  }
};
