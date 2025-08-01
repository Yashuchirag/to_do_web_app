const faunadb = require('faunadb');
const q = faunadb.query;

// Initialize FaunaDB client
const client = new faunadb.Client({
  secret: process.env.FAUNADB_SECRET,
  domain: process.env.FAUNADB_DOMAIN || 'db.fauna.com',
  scheme: process.env.FAUNADB_SCHEME || 'https',
  port: process.env.FAUNADB_PORT || 443,
});

exports.handler = async (event, context) => {
  // Set CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  try {
    // Handle different HTTP methods
    switch (event.httpMethod) {
      case 'GET':
        // Get all todos
        const result = await client.query(
          q.Map(
            q.Paginate(q.Documents(q.Collection('todos'))),
            q.Lambda('ref', q.Get(q.Var('ref')))
          )
        );
        return {
          statusCode: 200,
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(result.data),
        };

      case 'POST':
        // Create a new todo
        const data = JSON.parse(event.body);
        const newTodo = await client.query(
          q.Create(q.Collection('todos'), {
            data: {
              ...data,
              createdAt: new Date().toISOString(),
              completed: false,
            },
          })
        );
        return {
          statusCode: 201,
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newTodo),
        };

      case 'PUT':
        // Update a todo
        const { id, ...updates } = JSON.parse(event.body);
        const updatedTodo = await client.query(
          q.Update(q.Ref(q.Collection('todos'), id), {
            data: updates,
          })
        );
        return {
          statusCode: 200,
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedTodo),
        };

      case 'DELETE':
        // Delete a todo
        const { id: deleteId } = JSON.parse(event.body);
        await client.query(q.Delete(q.Ref(q.Collection('todos'), deleteId)));
        return {
          statusCode: 200,
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ success: true }),
        };

      default:
        return {
          statusCode: 405,
          headers,
          body: JSON.stringify({ error: 'Method Not Allowed' }),
        };
    }
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ error: error.message }),
    };
  }
};
