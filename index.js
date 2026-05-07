/**
 * RESTful API for Managing Users
 * Built with Node.js and Express
 * 
 * Routes:
 *   GET    /users        - Fetch all users
 *   GET    /users/:id    - Fetch a specific user by ID
 *   POST   /user         - Add a new user
 *   PUT    /user/:id     - Update an existing user
 *   DELETE /user/:id     - Delete a user by ID
 */

//google docs
// 



// (https://docs.google.com/document/d/13IfDZz2nXe5O-iCX6SwXBTkqxVUmhIxrWovQYBF7-2I/edit?usp=sharing)







const express = require('express');
const app = express();
const PORT = 3000;

// ─────────────────────────────────────────────
// Middleware: Parse incoming JSON request bodies
// ─────────────────────────────────────────────
app.use(express.json());

// ─────────────────────────────────────────────
// In-Memory Data Store
// Stores user objects; acts as our "database"
// ─────────────────────────────────────────────
let users = [
  { id: "1", firstName: "Anshika", lastName: "Agarwal",  hobby: "Teaching"  },
  { id: "2", firstName: "Ravi",    lastName: "Sharma",   hobby: "Gaming"    },
  { id: "3", firstName: "Priya",   lastName: "Mehta",    hobby: "Painting"  },
];

// Counter used to generate unique IDs for new users
let nextId = 4;

// ─────────────────────────────────────────────
// Middleware 1: Request Logger
// Logs method, URL, and status code for every
// incoming request. Uses res.on('finish') so the
// status code is captured after the response ends.
// ─────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`
    );
  });

  next(); // Pass control to the next middleware/route
});

// ─────────────────────────────────────────────
// Middleware 2: Validation for POST / PUT routes
// Checks that all required fields (firstName,
// lastName, hobby) are present in the request body.
// Returns 400 Bad Request if any field is missing.
// ─────────────────────────────────────────────
const validateUserFields = (req, res, next) => {
  const { firstName, lastName, hobby } = req.body;

  const missingFields = [];
  if (!firstName) missingFields.push('firstName');
  if (!lastName)  missingFields.push('lastName');
  if (!hobby)     missingFields.push('hobby');

  if (missingFields.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      message: `Missing required field(s): ${missingFields.join(', ')}`,
    });
  }

  next(); // All fields present – continue to route handler
};

// ═════════════════════════════════════════════
//  ROUTES
// ═════════════════════════════════════════════

// ─────────────────────────────────────────────
// GET /users
// Returns the full list of users (200 OK)
// ─────────────────────────────────────────────
app.get('/users', (req, res) => {
  res.status(200).json({
    message: 'Users fetched successfully',
    count: users.length,
    data: users,
  });
});

// ─────────────────────────────────────────────
// GET /users/:id
// Returns a single user matching the given ID.
// Returns 404 if the user is not found.
// ─────────────────────────────────────────────
app.get('/users/:id', (req, res) => {
  const { id } = req.params;
  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({
      error: 'Not Found',
      message: `User with id "${id}" does not exist`,
    });
  }

  res.status(200).json({
    message: 'User fetched successfully',
    data: user,
  });
});

// ─────────────────────────────────────────────
// POST /user
// Creates a new user and adds them to the array.
// Validation middleware runs first to ensure all
// required fields are supplied.
// Returns 201 Created on success.
// ─────────────────────────────────────────────
app.post('/user', validateUserFields, (req, res) => {
  const { firstName, lastName, hobby } = req.body;

  // Build the new user object with an auto-incremented ID
  const newUser = {
    id: String(nextId++),
    firstName,
    lastName,
    hobby,
  };

  users.push(newUser); // Add to the in-memory store

  res.status(201).json({
    message: 'User created successfully',
    data: newUser,
  });
});

// ─────────────────────────────────────────────
// PUT /user/:id
// Updates an existing user identified by ID.
// Validation middleware ensures required fields
// are present in the request body.
// Returns 404 if the user is not found.
// ─────────────────────────────────────────────
app.put('/user/:id', validateUserFields, (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, hobby } = req.body;

  const userIndex = users.findIndex((u) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      error: 'Not Found',
      message: `User with id "${id}" does not exist`,
    });
  }

  // Merge updated fields while preserving the original ID
  users[userIndex] = { id, firstName, lastName, hobby };

  res.status(200).json({
    message: 'User updated successfully',
    data: users[userIndex],
  });
});

// ─────────────────────────────────────────────
// DELETE /user/:id
// Removes the user with the given ID from the array.
// Returns 404 if the user is not found.
// ─────────────────────────────────────────────
app.delete('/user/:id', (req, res) => {
  const { id } = req.params;
  const userIndex = users.findIndex((u) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({
      error: 'Not Found',
      message: `User with id "${id}" does not exist`,
    });
  }

  const deletedUser = users.splice(userIndex, 1)[0]; // Remove from array

  res.status(200).json({
    message: 'User deleted successfully',
    data: deletedUser,
  });
});

// ─────────────────────────────────────────────
// 404 Handler – Catches unknown routes
// ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: 'Route Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// ─────────────────────────────────────────────
// Global Error Handler
// Catches any unexpected errors thrown in routes
// ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

// ─────────────────────────────────────────────
// Start the server
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Users API server running at http://localhost:${PORT}`);
  console.log(`   Available routes:`);
  console.log(`   GET    http://localhost:${PORT}/users`);
  console.log(`   GET    http://localhost:${PORT}/users/:id`);
  console.log(`   POST   http://localhost:${PORT}/user`);
  console.log(`   PUT    http://localhost:${PORT}/user/:id`);
  console.log(`   DELETE http://localhost:${PORT}/user/:id`);
});
