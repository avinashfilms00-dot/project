// app.js - front-end logic to interact with API
const apiBase = '/api/books';

const form = document.getElementById('book-form');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const idInput = document.getElementById('book-id');
const booksBody = document.getElementById('books-body');
const emptyMsg = document.getElementById('empty');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

async function fetchBooks(){
  try {
    const res = await fetch(apiBase);
    const data = await res.json();
    renderTable(data);
  } catch (err) {
    console.error('Fetch error', err);
  }
}

function renderTable(books){
  booksBody.innerHTML = '';
  if (!books.length){
    emptyMsg.style.display = 'block';
    return;
  }
  emptyMsg.style.display = 'none';

  books.forEach((b, idx) => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${b.id}</td>
      <td>${escapeHtml(b.title)}</td>
      <td>${escapeHtml(b.author)}</td>
      <td class="actions-col">
        <button class="action-btn action-edit" data-id="${b.id}">Edit</button>
        <button class="action-btn action-delete" data-id="${b.id}">Delete</button>
      </td>
    `;

    booksBody.appendChild(tr);
  });

  // attach action handlers
  document.querySelectorAll('.action-edit').forEach(btn => {
    btn.addEventListener('click', () => startEdit(Number(btn.dataset.id)));
  });
  document.querySelectorAll('.action-delete').forEach(btn => {
    btn.addEventListener('click', () => doDelete(Number(btn.dataset.id)));
  });
}

function escapeHtml(s = ''){
  return String(s).replace(/[&<>"']/g, (m) => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"
  }[m]));
}

async function startEdit(id){
  try {
    const res = await fetch(`${apiBase}/${id}`);
    if (!res.ok) return alert('Book not found');
    const book = await res.json();
    idInput.value = book.id;
    titleInput.value = book.title;
    authorInput.value = book.author;
    saveBtn.textContent = 'Update';
  } catch (err) {
    console.error(err);
  }
}

async function doDelete(id){
  if (!confirm('Delete this book?')) return;
  try {
    const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
    if (!res.ok) return alert('Error deleting');
    await fetchBooks();
  } catch (err) {
    console.error(err);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  if (!title || !author) return alert('Provide title and author');

  const id = idInput.value;
  const payload = { title, author };

  try {
    if (id) {
      // update
      const res = await fetch(`${apiBase}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) return alert('Update failed');
    } else {
      // create
      const res = await fetch(apiBase, {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) return alert('Create failed');
    }

    resetForm();
    await fetchBooks();
  } catch (err) {
    console.error(err);
  }
});

cancelBtn.addEventListener('click', () => resetForm());

function resetForm(){
  idInput.value = '';
  titleInput.value = '';
  authorInput.value = '';
  saveBtn.textContent = 'Save';
}

/* initial load */
fetchBooks();