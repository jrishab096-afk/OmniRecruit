import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, AuthContext } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

import Home from './pages/Home';
import Drives from './pages/Drives';
import AdminDashboard from './pages/AdminDashboard';
import InterviewersBoard from './pages/InterviewersBoard';
import Login from './pages/Login';
import HistoricalAudit from './pages/HistoricalAudit';

import './index.css';

const AppContent = () => {
    const { user } = React.useContext(AuthContext);
    
    return (
        <Router>
            <ScrollToTop />
            <Sidebar />
            <main style={{ 
                marginLeft: user ? 'var(--sidebar-width, 280px)' : '0', 
                minHeight: '100vh', 
                transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
            }}>
                <Routes>
                    <Route path="/" element={
                        <ProtectedRoute>
                            <Home />
                        </ProtectedRoute>
                    } />
                    <Route path="/drives" element={
                        <ProtectedRoute>
                            <Drives />
                        </ProtectedRoute>
                    } />
                    <Route path="/login" element={<Login />} />
                    <Route path="/history" element={
                        <ProtectedRoute>
                            <HistoricalAudit />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin" element={
                        <ProtectedRoute>
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/interviewers" element={
                        <ProtectedRoute>
                            <InterviewersBoard />
                        </ProtectedRoute>
                    } />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
        </Router>
    );
};

const App = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;
