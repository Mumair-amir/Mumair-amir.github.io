
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getProjects } from "../api/projectApi";

function Projects() {
    // Bewaart de projecten die de API terugstuurt.
    const [projects, setProjects] = useState([]);

    // Houdt bij of de projecten nog worden geladen.
    const [loading, setLoading] = useState(true);

    // Bewaart eventuele foutmeldingen
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadProjects() {
            try {
                const data = await getProjects();
                setProjects(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadProjects();
    }, []);

    // Toon een melding zolang de API-aanvraag bezig is.
    if (loading) {
        return <p>Projecten worden geladen...</p>;
    }

    // Toon een foutmelding als het ophalen mislukt.
    if (error) {
        return <p role="alert">Fout: {error}</p>;
    }

    // Toon een melding als er geen projecten zijn.
    if (projects.length === 0) {
        return (
            <section>
                <h1>Mijn projecten</h1>
                <p>Er zijn nog geen projecten beschikbaar.</p>
            </section>
        );
    }

    // Toon alle projecten die de API heeft teruggestuurd.
    return (
        <section>
            <h1>Mijn projecten</h1>

            {projects.map((project) => (
                <article key={project.id}>
                    <h2>
                        <Link to={`/projects/${project.id}`}>
                            {project.titel}
                        </Link>
                    </h2>

                    <p>{project.beschrijving}</p>
                    <p>Categorie: {project.categorie}</p>
                    <p>Datum: {project.datum}</p>

                    {project.gitHubUrl && (
                        <a
                            href={project.gitHubUrl}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Bekijk op GitHub
                        </a>
                    )}
                </article>
            ))}
        </section>
    );
}

export default Projects;
