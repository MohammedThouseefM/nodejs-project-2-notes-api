const express = require('express');
const pool = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Create a note (POST)
app.post('/api/notes', async (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    try {
        const [result] = await pool.query(
            'INSERT INTO notes (title, content) VALUES (?, ?)',
            [title, content]
        );
        res.status(201).json({ id: result.insertId, title, content });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error while creating note' });
    }
});

// Get all notes (GET)
app.get('/api/notes', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM notes ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error while fetching notes' });
    }
});

// Get a specific note by ID (GET)
app.get('/api/notes/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Note not found' });
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error while fetching note' });
    }
});

// Update a note (PUT)
app.put('/api/notes/:id', async (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) {
        return res.status(400).json({ error: 'Title and content are required' });
    }
    try {
        const [result] = await pool.query(
            'UPDATE notes SET title = ?, content = ? WHERE id = ?',
            [title, content, req.params.id]
        );
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Note not found' });
        res.json({ id: req.params.id, title, content });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error while updating note' });
    }
});

// Delete a note (DELETE)
app.delete('/api/notes/:id', async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM notes WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Note not found' });
        res.json({ message: 'Note deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error while deleting note' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
