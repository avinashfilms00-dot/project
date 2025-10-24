// index.js
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// Serve static frontend from /public
app.use(express.static(path.join(__dirname, 'public')));

// In-memory books array
let books = [
  { id: 1, title: "The Hobbit", author: "J.R.R. Tolkien" },
  { id: 2, title: "1984", author: "George Orwell" }
];
let nextId = books.length ? Math.max(...books.map(b => b.id)) + 1 : 1;

function findIndexById(id) {
  return books.findIndex(b => b.id === id);
}

/* ======= API endpoints ======= */

// GET /api/books - list all books
app.get('/api/books', (req, res) => {
  res.json(books);
});

// GET /api/books/:id - get one book
app.get('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
});

// POST /api/books - create new book
app.post('/api/books', (req, res) => {
  const { title, author } = req.body;
  if (!title || !author) return res.status(400).json({ error: 'title and author required' });

  const newBook = { id: nextId++, title: String(title), author: String(author) };
  books.push(newBook);
  res.status(201).json(newBook);
});

// PUT /api/books/:id - update book
app.put('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = findIndexById(id);
  if (idx === -1) return res.status(404).json({ error: 'Book not found' });

  const { title, author } = req.body;
  if (title) books[idx].title = String(title);
  if (author) books[idx].author = String(author);

  res.json(books[idx]);
});

// DELETE /api/books/:id - delete book
app.delete('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = findIndexById(id);
  if (idx === -1) return res.status(404).json({ error: 'Book not found' });

  const deleted = books.splice(idx, 1)[0];
  res.json({ message: 'Book deleted', book: deleted });
});

/* Fallback - serve index.html for any other route (so client-side routing could work) */
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* Start server */
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});