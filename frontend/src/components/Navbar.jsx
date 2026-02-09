import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate('/login');
    };

    return (
        <nav className="bg-teal-600 p-4 text-white flex justify-between items-center shadow-md">
            <Link to="/" className="text-xl font-bold">NoteApp</Link>
            <div className="flex items-center gap-4">
                {user && <span className="font-medium">Welcome, {user.name}</span>}
                <button 
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded transition-colors"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;