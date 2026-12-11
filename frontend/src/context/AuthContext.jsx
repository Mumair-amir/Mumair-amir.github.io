
import { createContext, useContext, useState, useEffect } from "react";
import { getCsrfToken } from "../api/csrf";

const AuthContext = createContext(null); //maakt gedeelde plek voor gebruikersgegevens

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null); // usestate om gegevens op te slaan die kunnen veranderen
    const [loading, setLoading] = useState(true);

    async function loadUser() {
        try {
            const response = await fetch("/api/auth/me", {
                credentials: "include"
            });

            if (!response.ok) {
                throw new Error("Gebruiker ophalen mislukt.");
            }

            const data = await response.json();

            if (data.isAuthenticated) {
                setUser(data);
            } else {
                setUser(null);
            }
        } catch (error) {
            console.error(error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

async function logout() {
    const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
            "X-CSRF-TOKEN": await getCsrfToken() //ook uitloggen is een schrijfactie//
        },
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error("Uitloggen is mislukt.");
    }

    setUser(null);
}

    useEffect(() => { //useeffect laadt gegevens op na rederen van de component 
        loadUser();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                loadUser,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
