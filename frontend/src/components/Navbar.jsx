
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
            navigate("/");
        } catch (error) {
            console.error(error);
            alert("Uitloggen is mislukt. Probeer het opnieuw.");
        }
    }

    if (loading) {
        return <nav>Laden...</nav>;
    }

    return (
        <nav>
            <Link to="/">Home</Link>{" | "}
            <Link to="/projects">Projecten</Link>{" | "}
            <Link to="/blog">Blog</Link>{" | "}

            {user ? (
                <>
                    <span>Ingelogd als: {user.email}</span>{" | "}
                    <button type="button" onClick={handleLogout}>
                        Uitloggen
                    </button>
                </>
            ) : (
                <>
                    <Link to="/login">Inloggen</Link>{" | "}
                    <Link to="/register">Registreren</Link>
                </>
            )}
        </nav>
    );
}

export default Navbar;
