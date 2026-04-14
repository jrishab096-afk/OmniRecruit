import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { user, login } = useContext(AuthContext);
    const navigate = useNavigate();

    React.useEffect(() => {
        if (user) navigate('/');
    }, [user, navigate]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (login(username, password)) {
            navigate('/');
        } else {
            setError('Invalid credentials. Use admin / admin123');
        }
    };

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '480px', paddingTop: '6rem' }}>
            <div className="glass-card" style={{ borderRadius: 'var(--radius-xl)' }}>
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <div style={{ background: 'var(--primary-glow)', width: '72px', height: '72px', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', transform: 'rotate(-5deg)' }}>
                        <Lock size={32} color="var(--primary)" />
                    </div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Admin Portal</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>Authenticate to manage the placement pipeline.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input className="form-input" value={username} onChange={e => setUsername(e.target.value)} required placeholder="admin" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
                    </div>
                    {error && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1.5rem', textAlign: 'center', fontWeight: 500 }}>{error}</p>}
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.125rem' }}>
                        Access Management Suite
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
