
import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
    getBlogposts,
    createBlogpost,
    updateBlogpost,
    deleteBlogpost
} from "../api/blogpostApi";
import { useAuth } from "../context/AuthContext";

function Blog() {
    // Bewaart de blogposts die de API terugstuurt.
    const [blogposts, setBlogposts] = useState([]);

    // Houdt bij of de blogposts nog worden geladen.
    const [loading, setLoading] = useState(true);

    // Bewaart eventuele foutmeldingen.
    const [error, setError] = useState("");

    // Bewaart eventuele succesmeldingen.
    const [message, setMessage] = useState("");

    // Haalt de ingelogde gebruiker op.
    const { user } = useAuth();

    // Bewaart welk blogbericht wordt aangepast.
    const [editingId, setEditingId] = useState(null);

    // Controleert of de gebruiker blogposts mag beheren.
    const canManage = user?.roles?.some(
        role => role === "Editor" || role === "Admin"
    );

    // Bewaart de ingevulde bloggegevens.
    const [titel, setTitel] = useState("");
    const [inhoud, setInhoud] = useState("");
    const [publicatiedatum, setPublicatiedatum] = useState("");

    // Haalt alle blogposts op uit de API.
    async function loadBlogposts() {
        try {
            const data = await getBlogposts();
            setBlogposts(data);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBlogposts();
    }, []);

    // Maakt een nieuwe blogpost aan.
    async function handleCreate(event) { //verwerkt formulier en stuurt alles door naar api
        event.preventDefault(); //voorkomt reload wnr formulier wordt ingeleverd
        setError("");
        setMessage("");

        try {
            await createBlogpost({
                titel,
                inhoud,
                publicatiedatum
            });

            // Maakt de invoervelden leeg.
            setTitel("");
            setInhoud("");
            setPublicatiedatum("");

            setMessage("Blogpost is aangemaakt.");

            // Haalt de bijgewerkte blogposts op.
            await loadBlogposts();
        } catch (error) {
            setError(error.message);
        }
    }

    // Slaat de wijzigingen van een blogpost op.
    async function handleUpdate(event) {
        event.preventDefault();
        setError("");
        setMessage("");

        try {
            await updateBlogpost(editingId, {
                titel,
                inhoud,
                publicatiedatum
            });

            setEditingId(null);
            setTitel("");
            setInhoud("");
            setPublicatiedatum("");

            setMessage("Blogpost is aangepast.");

            // Haalt de bijgewerkte blogposts op.
            await loadBlogposts();
        } catch (error) {
            setError(error.message);
        }
    }

    // Vult het formulier met de gegevens van de gekozen blogpost.
    function handleEdit(blogpost) {
        setEditingId(blogpost.id);
        setTitel(blogpost.titel);
        setInhoud(blogpost.inhoud);
        setPublicatiedatum(
            blogpost.publicatiedatum
                ? blogpost.publicatiedatum.substring(0, 10)
                : ""
        );
    }

    // Annuleert het aanpassen van een blogpost.
    function handleCancel() {
        setEditingId(null);
        setTitel("");
        setInhoud("");
        setPublicatiedatum("");
    }

    // Verwijdert een blogpost.
    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Weet je zeker dat je deze blogpost wilt verwijderen?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await deleteBlogpost(id);

            setMessage("Blogpost is verwijderd.");

            // Haalt de bijgewerkte blogposts op.
            await loadBlogposts();
        } catch (error) {
            setError(error.message);
        }
    }

    // Toon een melding zolang de API-aanvraag bezig is.
    if (loading) {
        return <p>Blogposts worden geladen...</p>;
    }

    return (
        <section>
            <h1>Mijn blog</h1>

            {/* Toon eventuele fout- en succesmeldingen. */}
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}

            {/* Alleen Editors en Admins kunnen blogposts beheren. */}
            {canManage && (
                <section>
                    <h2>
                        {editingId ? "Blogpost aanpassen" : "Nieuwe blogpost toevoegen"}
                    </h2>

                    <form onSubmit={editingId ? handleUpdate : handleCreate}>
                        <div>
                            <label htmlFor="titel">Titel</label>
                            <input
                                id="titel"
                                value={titel}
                                onChange={event => setTitel(event.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="inhoud">Inhoud</label>
                            <textarea
                                id="inhoud"
                                value={inhoud}
                                onChange={event => setInhoud(event.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="publicatiedatum">Publicatiedatum</label>
                            <input
                                id="publicatiedatum"
                                type="date"
                                value={publicatiedatum}
                                onChange={event => setPublicatiedatum(event.target.value)}
                                required //api verwacht altijd een datum//
                            />
                        </div>

                        <button type="submit">
                            {editingId ? "Wijzigingen opslaan" : "Blogpost aanmaken"}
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

            {/* Toon een melding als er geen blogposts zijn. */}
            {blogposts.length === 0 ? (
                <p>Er zijn nog geen blogposts beschikbaar.</p>
            ) : (
                // Toon alle blogposts die de API heeft teruggestuurd.
                blogposts.map((blogpost) => (
                    <article key={blogpost.id}>
                        <h3>
                            <Link to={`/blog/${blogpost.id}`}>
                                {blogpost.titel}
                            </Link>
                        </h3>

                        <p>{blogpost.inhoud}</p>
                        <p>Publicatiedatum: {blogpost.publicatiedatum}</p>

                        {/* Alleen Editors en Admins zien deze knoppen. */}
                        {canManage && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => handleEdit(blogpost)}
                                >
                                    Bewerken
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(blogpost.id)}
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

export default Blog;
