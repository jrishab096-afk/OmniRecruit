import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const setSession = (data, hours) => {
        const expires = new Date();
        expires.setTime(expires.getTime() + (hours * 60 * 60 * 1000));
        document.cookie = `placement_session=${JSON.stringify(data)};expires=${expires.toUTCString()};path=/`;
    };

    const getSession = () => {
        const name = "placement_session=";
        const decodedCookie = decodeURIComponent(document.cookie);
        const ca = decodedCookie.split(';');
        for(let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1);
            if (c.indexOf(name) === 0) {
                try {
                    return JSON.parse(c.substring(name.length));
                } catch(e) { return null; }
            }
        }
        return null;
    };

    useEffect(() => {
        const session = getSession();
        if (session) setUser(session);
    }, []);

    const login = (username, password) => {
        if (username === 'admin' && password === 'admin123') {
            const adminUser = { username: 'admin', role: 'superadmin' };
            setUser(adminUser);
            setSession(adminUser, 4);
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        document.cookie = "placement_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
