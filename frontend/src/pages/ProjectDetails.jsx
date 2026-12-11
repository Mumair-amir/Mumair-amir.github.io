
import { useState, useEffect } from "react";
import { useParams } from "react-router"; //leest React Router de parameter uit de URL 
import { getProjectById } from "../api/projectApi";

function ProjectDetails() {
    const { id } = useParams();  

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
//cancelled voorkomtd dat een oud verzoek de state aanpast nadat het is opgeruimd
    useEffect(() => {
        let cancelled = false;

        async function loadProject() {
            setLoading(true);
            setError("");
            setProject(null);

            try {
                const data = await getProjectById(id);

                if (!cancelled) {
                    setProject(data);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProject();

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return <p>Project wordt geladen...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    if (!project) {
        return <p>Project niet gevonden.</p>;
    }

    return (
        <section>
            <h1>{project.titel}</h1>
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
        </section>
    );
}

export default ProjectDetails;
