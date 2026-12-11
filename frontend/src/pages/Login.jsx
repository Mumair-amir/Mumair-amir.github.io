
import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getCsrfToken } from "../api/csrf";

function Login() {
    const [email, setEmail] = useState(""); //gegv van gebruiker
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { loadUser } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/auth/login", { //API aanvraag
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": await getCsrfToken() //token tegen CSRF//
                },
                credentials: "include", //authcoockies kunnen ontvangen worden en meeverzonden worden
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            if (response.status === 401) {
                throw new Error("E-mailadres of wachtwoord is onjuist.");
            }

            if (!response.ok) {
                throw new Error("Inloggen is mislukt.");
            }

            await loadUser(); //na inlog gebruikersrol opnieuw ophalen via authcontext

            navigate("/");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section>
            <h1>Inloggen</h1>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">E-mailadres</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="password">Wachtwoord</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Bezig met inloggen..." : "Inloggen"}
                </button>
            </form>

            <p>
                Nog geen account? <Link to="/register">Registreren</Link>
            </p>
        </section>
    );
}

export default Login;
