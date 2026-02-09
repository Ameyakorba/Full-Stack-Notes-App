import express from 'express';
import Note from '../models/Note.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ success: false, message: "No token provided" });

    jwt.verify(token, "secretkeyofnoteapp123@#", (err, decoded) => {
        if (err) return res.status(500).json({ success: false, message: "Failed to authenticate" });
        req.userId = decoded.id;
        next();
    });
};

router.post('/add', verifyToken, async (req, res) => {
    try {
        const { title, description } = req.body;
        const newNote = new Note({ title, description, userId: req.userId });
        await newNote.save();
        res.status(200).json({ success: true, note: newNote });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.get('/', verifyToken, async (req, res) => {
    try {
        const notes = await Note.find({ userId: req.userId });
        res.status(200).json({ success: true, notes });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.delete('/:id', verifyToken, async (req, res) => {
    try {
        await Note.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Note deleted" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params; // Captures the ID from the URL
        const { title, description } = req.body;

        const updatedNote = await Note.findByIdAndUpdate(
            id, 
            { title, description }, 
            { new: true } 
        );

        if (!updatedNote) {
            return res.status(404).json({ success: false, message: "Note not found" });
        }

        res.status(200).json({ success: true, note: updatedNote });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
});
export default router;