
import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
    getProjects,
    createProject,
    deleteProject,
    updateProject
} from "../api/projectApi";
import { useAuth } from "../context/AuthContext";

function Projects() { //react component die de projectenpagina weergeeft
    // Bewaart de projecten die de API terugstuurt
    const [projects, setProjects] = useState([]);

    // Houdt bij of de projecten nog worden geladen
    const [loading, setLoading] = useState(true);
    // Bewaart eventuele foutmeldingen
    const [error, setError] = useState("");

    // Bewaart eventuele succesmeldingen
    const [message, setMessage] = useState("");

    // Haalt de ingelogde gebruiker op
    const { user } = useAuth();
    // Bewaart welk project wordt aangepast
    const [editingId, setEditingId] = useState(null);
    // Controleert of de gebruiker projecten mag beheren
    const canManage = user?.roles?.some(
        role => role === "Editor" || role === "Admin"
    );

    // Bewaart de ingevulde projectgegevens
    const [titel, setTitel] = useState("");
    const [beschrijving, setBeschrijving] = useState("");
    const [categorie, setCategorie] = useState("");
    const [gitHubUrl, setGitHubUrl] = useState("");
    const [datum, setDatum] = useState("");

    // Haalt alle projecten op uit de API
    async function loadProjects() {
        try {
            const data = await getProjects();
            setProjects(data); //zet de opgehaalde projecten in de state 
            //opgeslagen in react met usestate
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { //voert code uit onder omstandigheden (verandering)
        loadProjects(); //uitvoeren wnr pagina voor t eerst wordt geladen
    }, []);

    // Maakt een nieuw project aan.
    async function handleCreate(event) { //verwerkt formulier en stuurt alles door naar api
        event.preventDefault(); //voorkomt reload wnr formulier wordt ingeleverd
        setError("");
        setMessage("");

        try {
            await createProject({
                titel,
                beschrijving,
                categorie,
                gitHubUrl, //lege tekst i.p.v. null, de api verwacht een string//
                datum
            });

            // Maakt de invoervelden leeg.
            setTitel("");
            setBeschrijving("");
            setCategorie("");
            setGitHubUrl("");
            setDatum("");

            setMessage("Project is aangemaakt.");

            // Haalt de bijgewerkte projecten op.
            await loadProjects();
        } catch (error) {
            setError(error.message);
        }
    }

    // Slaat de wijzigingen van een project op.
    async function handleUpdate(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        try {
            await updateProject(editingId, {
                titel,
                beschrijving,
                categorie,
                gitHubUrl,
                datum
            });

            setEditingId(null);
            setTitel("");
            setBeschrijving("");
            setCategorie("");
            setGitHubUrl("");
            setDatum("");

            setMessage("Project is aangepast.");

            // Haalt de bijgewerkte projecten op.
            await loadProjects();
        } catch (error) {
            setError(error.message);
        }
    }

    // Vult het formulier met de gegevens van het gekozen project.
    function handleEdit(project) {
        setEditingId(project.id);
        setTitel(project.titel);
        setBeschrijving(project.beschrijving);
        setCategorie(project.categorie);
        setGitHubUrl(project.gitHubUrl || "");
        setDatum(project.datum ? project.datum.substring(0, 10) : "");
    }

    // Annuleert het aanpassen van een project.
    function handleCancel() {
        setEditingId(null);
        setTitel("");
        setBeschrijving("");
        setCategorie("");
        setGitHubUrl("");
        setDatum("");
    }

    // Verwijdert een project.
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Weet je zeker dat je dit project wilt verwijderen?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await deleteProject(id);

            setMessage("Project is verwijderd.");

            // Haalt de bijgewerkte projecten op.
            await loadProjects();
        } catch (error) {
            setError(error.message);
        }
    }

    // Toon een melding zolang de API-aanvraag bezig is.
    if (loading) {
        return <p>Projecten worden geladen...</p>;
    }

    return (
        <section>
            <h1>Mijn projecten</h1>

            {/* Toon fout en succesmeldingen. */}
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {/* Alleen Editors en Admins kunnen projecten beheren. */}
            {canManage && (
                <section>
                    <h2>
                        {editingId ? "Project aanpassen" : "Nieuw project toevoegen"}
                    </h2>

                    <form onSubmit={editingId ? handleUpdate : handleCreate}> 
                        <div>
                            <label htmlFor="titel">Titel</label>
                            <input
                                id="titel"
                                value={titel}
                                onChange={event => setTitel(event.target.value)} //react veranderd waarde wnr gebr iets invult
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="beschrijving">Beschrijving</label>
                            <textarea
                                id="beschrijving"
                                value={beschrijving}
                                onChange={event => setBeschrijving(event.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="categorie">Categorie</label>
                            <input
                                id="categorie"
                                value={categorie}
                                onChange={event => setCategorie(event.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="gitHubUrl">GitHub URL</label>
                            <input
                                id="gitHubUrl"
                                type="url"
                                value={gitHubUrl}
                                onChange={event => setGitHubUrl(event.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="datum">Datum</label>
                            <input
                                id="datum"
                                type="date"
                                value={datum}
                                onChange={event => setDatum(event.target.value)}
                                required //api verwacht altijd een datum//
                            />
                        </div>

                        <button type="submit">
                            {editingId ? "Wijzigingen opslaan" : "Project aanmaken"}
                        </button>

                        {/* Annuleerknop is alleen zichtbaar tijdens het aanpassen. */}
                        {editingId && (
                            <button type="button" onClick={handleCancel}>
                                Annuleren
                            </button>
                        )}
                    </form>
                </section>
            )}

            <h2>Overzicht</h2>

            {/* Toon een melding als er geen projecten zijn. */}
            {projects.length === 0 ? (
                <p>Er zijn nog geen projecten beschikbaar.</p>
            ) : (
                // Toon alle projecten die de API heeft teruggestuurd.
                projects.map((project) => (
                    <article key={project.id}>
                        <h3>
                            <Link to={`/projects/${project.id}`}>
                                {project.titel}
                            </Link>
                        </h3>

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

                        {/* Alleen Editors en Admins zien deze knoppen. */}
                        {canManage && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => handleEdit(project)}
                                >
                                    Bewerken
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(project.id)}
                                >
                                    Verwijderen
                                </button>
                            </>
                        )}
                    </article>
                ))
            )}
        </section>
    );
}

export default Projects;
