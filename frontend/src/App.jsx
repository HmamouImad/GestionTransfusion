import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// 💡 CORRECTION ICI : On indique à React d'aller chercher Login dans le dossier components !
import Login from './components/Login.jsx';
import Dashboard from './Dashboard.jsx';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/tableau-de-bord" element={<Dashboard />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;