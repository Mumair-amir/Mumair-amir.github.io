
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { getCsrfToken } from "../api/csrf";

function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        if (password !== confirmPassword) {
            setError("De wachtwoorden komen niet overeen.");
            return;
        }
        setLoading(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": await getCsrfToken() //token tegen CSRF//
                },
                credentials: "include", //antiforgery cookie moet meekomen//
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            if (!response.ok) {
                const data = await response.json();

                const message = Array.isArray(data)
                    ? data.join(", ")
                    : "Registreren is mislukt.";

                throw new Error(message);
            }

            navigate("/login");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section>
            <h1>Registreren</h1>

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

                <div>
                    <label htmlFor="confirmPassword">
                        Herhaal wachtwoord
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) =>
                            setConfirmPassword(event.target.value)
                        }
                        required
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Bezig met registreren..." : "Registreren"}
                </button>
            </form>

            <p>
                Heb je al een account? <Link to="/login">Inloggen</Link>
            </p>
        </section>
    );
}

export default Register;
