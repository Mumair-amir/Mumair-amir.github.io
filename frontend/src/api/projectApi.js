import { getCsrfToken } from "./csrf";

export async function getProjects() { // Haalt alle projecten op
    const response = await fetch("/api/Projects");

    if (!response.ok) {
        throw new Error("Projecten ophalen is mislukt.");
    }

    return await response.json();
}

export async function getProjectById(id) { // Haalt een specifiek project op basis van het ID
    const response = await fetch(`/api/Projects/${id}`); //fetch haalt gegevens op van de API

    if (response.status === 404) {
        throw new Error("Project niet gevonden.");
    }

    if (!response.ok) {
        throw new Error("Project ophalen is mislukt.");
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
        throw new Error(`Project ${action} is mislukt.`);
    }
}

// Nieuw project aanmaken
export async function createProject(project) {
    const response = await fetch("/api/Projects", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": await getCsrfToken() //token tegen CSRF//
        },
        credentials: "include",
        body: JSON.stringify(project) 
    });

    checkResponse(response, "aanmaken");
    return await response.json();
}

// Bestaand project aanpassen
export async function updateProject(id, project) {
    const response = await fetch(`/api/Projects/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": await getCsrfToken() //token tegen CSRF//
        },
        credentials: "include",
        body: JSON.stringify(project)
    });

    checkResponse(response, "aanpassen");
}

// Project verwijderen
export async function deleteProject(id) {
    const response = await fetch(`/api/Projects/${id}`, {
        method: "DELETE",
        headers: {
            "X-CSRF-TOKEN": await getCsrfToken()
        },
        credentials: "include"
    });

    checkResponse(response, "verwijderen");
}
