import { getCsrfToken } from "./csrf";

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

// Controleert de reactie van de API bij wijzigingen
function checkResponse(response, action) {
    if (response.status === 401) {
        throw new Error("Je moet ingelogd zijn om dit te doen.");
    }

    if (response.status === 403) {
        throw new Error("Je hebt geen rechten. Je hebt de rol Editor of Admin nodig.");
    }

    if (!response.ok) {
        throw new Error(`Blogpost ${action} is mislukt.`);
    }
}

// Nieuwe blogpost aanmaken
export async function createBlogpost(blogpost) {
    const response = await fetch("/api/Blogposts", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": await getCsrfToken() //token tegen CSRF//
        },
        credentials: "include",
        body: JSON.stringify(blogpost)//zet blogpost om naar JSON
    });

    checkResponse(response, "aanmaken");
    return await response.json();
}

// Bestaande blogpost aanpassen
export async function updateBlogpost(id, blogpost) {
    const response = await fetch(`/api/Blogposts/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": await getCsrfToken() //token tegen CSRF//
        },
        credentials: "include",
        body: JSON.stringify(blogpost)
    });

    checkResponse(response, "aanpassen");
}

// Blogpost verwijderen
export async function deleteBlogpost(id) {
    const response = await fetch(`/api/Blogposts/${id}`, {
        method: "DELETE",
        headers: {
            "X-CSRF-TOKEN": await getCsrfToken()
        },
        credentials: "include"
    });

    checkResponse(response, "verwijderen");
}
