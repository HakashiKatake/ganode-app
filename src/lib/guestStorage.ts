// Guest project storage using localStorage
// Allows users to create projects without signing up

export interface GuestProject {
    id: string;
    name: string;
    description?: string;
    nodes: any[];
    edges: any[];
    createdAt: string;
    updatedAt: string;
}

const STORAGE_PREFIX = 'ganode-guest-project-';
const PROJECTS_LIST_KEY = 'ganode-guest-projects';

export function saveGuestProject(project: GuestProject): void {
    if (typeof window === 'undefined') return;

    // Save the project data
    localStorage.setItem(STORAGE_PREFIX + project.id, JSON.stringify(project));

    // Update projects list
    const projectsList = getGuestProjectsList();
    const exists = projectsList.some(p => p.id === project.id);

    if (!exists) {
        projectsList.push({
            id: project.id,
            name: project.name,
            description: project.description,
            createdAt: project.createdAt,
            updatedAt: project.updatedAt,
        });
    } else {
        const index = projectsList.findIndex(p => p.id === project.id);
        projectsList[index] = {
            ...projectsList[index],
            name: project.name,
            description: project.description,
            updatedAt: project.updatedAt,
        };
    }

    localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(projectsList));
}

export function loadGuestProject(id: string): GuestProject | null {
    if (typeof window === 'undefined') return null;

    const data = localStorage.getItem(STORAGE_PREFIX + id);
    if (!data) return null;

    try {
        return JSON.parse(data) as GuestProject;
    } catch {
        return null;
    }
}

export function getGuestProjectsList(): Array<Omit<GuestProject, 'nodes' | 'edges'>> {
    if (typeof window === 'undefined') return [];

    const data = localStorage.getItem(PROJECTS_LIST_KEY);
    if (!data) return [];

    try {
        return JSON.parse(data);
    } catch {
        return [];
    }
}

export function deleteGuestProject(id: string): void {
    if (typeof window === 'undefined') return;

    // Remove project data
    localStorage.removeItem(STORAGE_PREFIX + id);

    // Update projects list
    const projectsList = getGuestProjectsList().filter(p => p.id !== id);
    localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(projectsList));
}

export function generateGuestProjectId(): string {
    return 'guest-' + Math.random().toString(36).substring(2, 10);
}
