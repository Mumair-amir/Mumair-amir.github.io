import { Link } from "react-router"; //met link navigeer je tussen paginas zonder full reload

function Navbar() {
    return (
        <nav>
            <Link to="/">Home</Link>{" | "}
            <Link to="/projects">Projecten</Link>{" | "}
            <Link to="/blog">Blog</Link>{" | "}
            <Link to="/login">Inloggen</Link>{" | "}
            <Link to="/register">Registreren</Link>
        </nav>
    );
}

export default Navbar;