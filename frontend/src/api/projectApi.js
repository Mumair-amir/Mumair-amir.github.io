
export async function getProjects() { //haalt alle projecten op van de backend
    const response = await fetch("/api/Projects");

    if (!response.ok) {
        throw new Error("Projecten ophalen is mislukt.");
    }

    return await response.json();
}

export async function getProjectById(id) { //haalt een specifiek project op van de backend
    const response = await fetch(`/api/Projects/${id}`);

    if (response.status === 404) {
        throw new Error("Project niet gevonden.");
    }

    if (!response.ok) {
        throw new Error("Project ophalen is mislukt.");
    }

    return await response.json();
}
