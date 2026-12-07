
import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { getBlogpostById } from "../api/blogpostApi";

function BlogDetails() {
    // Haalt het ID uit de URL, bijvoorbeeld /blog/3.
    const { id } = useParams();

    const [blogpost, setBlogpost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadBlogpost() {
            setLoading(true);
            setError("");
            setBlogpost(null);

            try {
                const data = await getBlogpostById(id);

                if (!cancelled) {
                    setBlogpost(data);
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

        loadBlogpost();

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return <p>Blogpost wordt geladen...</p>;
    }

    if (error) {
        return <p role="alert">Fout: {error}</p>;
    }

    if (!blogpost) {
        return <p>Blogpost niet gevonden.</p>;
    }

    return (
        <article>
            <h1>{blogpost.titel}</h1>

            <p>
                Publicatiedatum: {blogpost.publicatiedatum}
            </p>

            <p>{blogpost.inhoud}</p>
        </article>
    );
}

export default BlogDetails;
