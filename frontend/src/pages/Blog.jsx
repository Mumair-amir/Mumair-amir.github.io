
import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getBlogposts } from "../api/blogpostApi";

function Blog() {
    // Bewaart de blogposts die de API terugstuurt.
    const [blogposts, setBlogposts] = useState([]);

    // Houdt bij of de blogposts nog worden geladen.
    const [loading, setLoading] = useState(true);

    // Bewaart eventuele foutmeldingen.
    const [error, setError] = useState("");

    useEffect(() => {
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

        loadBlogposts();
    }, []);

    if (loading) {
        return <p>Blogposts worden geladen...</p>;
    }

    if (error) {
        return <p role="alert">Fout: {error}</p>;
    }

    if (blogposts.length === 0) {
        return (
            <section>
                <h1>Mijn blog</h1>
                <p>Er zijn nog geen blogposts beschikbaar.</p>
            </section>
        );
    }

    return (
        <section>
            <h1>Mijn blog</h1>

            {blogposts.map((blogpost) => (
                <article key={blogpost.id}>
                    <h2>
                        <Link to={`/blog/${blogpost.id}`}>
                            {blogpost.titel}
                        </Link>
                    </h2>

                    <p>{blogpost.inhoud}</p>
                    <p>
                        Publicatiedatum: {blogpost.publicatiedatum}
                    </p>
                </article>
            ))}
        </section>
    );
}

export default Blog;
