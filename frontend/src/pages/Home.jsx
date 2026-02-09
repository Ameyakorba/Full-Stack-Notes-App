import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Home = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [notes, setNotes] = useState([]);
    const [editId, setEditId] = useState(null); // Track the note being edited
    const navigate = useNavigate();

    // Fetch existing notes on component mount
    const fetchNotes = async () => {
        try {
            const token = localStorage.getItem("token"); //
            const res = await axios.get("http://localhost:5000/api/note", {
                headers: { Authorization: token }
            });
            if (res.data.success) {
                setNotes(res.data.notes);
            }
        } catch (err) {
            console.error(err);
            navigate('/login'); // Redirect if unauthorized
        }
    };

    useEffect(() => {
        fetchNotes();
    }, []);

    const handleSaveNote = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        
        try {
            if (editId) {
                // UPDATE logic: Send PUT request with the editId
                const res = await axios.put(`http://localhost:5000/api/note/${editId}`, 
                { title, description },
                { headers: { Authorization: localStorage.getItem("token") } }
                );
                if (res.data.success) {
                    // Update state locally
                    setNotes(notes.map(n => n._id === editId ? res.data.note : n));
                    setEditId(null);
                }
            } else {
                // ADD logic: Send POST request
                const res = await axios.post("http://localhost:5000/api/note/add", 
                    { title, description },
                    { headers: { Authorization: token } }
                );
                if (res.data.success) {
                    setNotes([...notes, res.data.note]);
                }
            }
            // Clear form after action
            setTitle('');
            setDescription('');
        } catch (err) {
            console.error("Save error:", err);
        }
    };

    // Load note data into form for editing
    const editNote = (note) => {
        setTitle(note.title);
        setDescription(note.description);
        setEditId(note._id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const deleteNote = async (id) => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.delete(`http://localhost:5000/api/note/${id}`, {
                headers: { Authorization: token }
            });
            if (res.data.success) {
                setNotes(notes.filter(note => note._id !== id));
            }
        } catch (err) {
            console.error("Delete error:", err);
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-6 text-teal-700">Notes App</h1>
                
                <form onSubmit={handleSaveNote} className="bg-white p-6 shadow-md rounded mb-8 border-t-4 border-teal-600">
                    <input 
                        className="w-full border-b mb-4 p-2 outline-none text-lg font-semibold"
                        placeholder="Title" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)} 
                        required
                    />
                    <textarea 
                        className="w-full p-2 outline-none h-32 resize-none"
                        placeholder="Description..." 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />
                    <div className="flex gap-2">
                        <button className="flex-1 bg-teal-600 text-white py-2 rounded font-bold hover:bg-teal-700">
                            {editId ? "Update Note" : "Save Note"}
                        </button>
                        {editId && (
                            <button 
                                type="button" 
                                onClick={() => { setEditId(null); setTitle(''); setDescription(''); }}
                                className="bg-gray-300 px-4 py-2 rounded font-bold hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="grid gap-4">
                    {notes.map(note => (
                        <div key={note._id} className="bg-white p-5 shadow rounded flex justify-between border-l-4 border-teal-500">
                            <div className="flex-1">
                                <h3 className="font-bold text-xl mb-1">{note.title}</h3>
                                <p className="text-gray-600 whitespace-pre-wrap">{note.description}</p>
                            </div>
                            <div className="flex gap-4 ml-4">
                                <button onClick={() => editNote(note)} className="text-blue-600 font-semibold hover:underline">Edit</button>
                                <button onClick={() => deleteNote(note._id)} className="text-red-500 font-semibold hover:underline">Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;