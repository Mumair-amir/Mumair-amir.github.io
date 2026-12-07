
export async function getBlogposts() {
    const response = await fetch("/api/Blogposts");

    if (!response.ok) {
        throw new Error("Blogposts ophalen is mislukt.");
    }

    return await response.json();
}

export async function getBlogpostById(id) {
    const response = await fetch(`/api/Blogposts/${id}`);

    if (response.status === 404) {
        throw new Error("Blogpost niet gevonden.");
    }

    if (!response.ok) {
        throw new Error("Blogpost ophalen is mislukt.");
    }

    return await response.json();
}
