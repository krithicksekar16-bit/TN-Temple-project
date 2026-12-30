import { defaultTemples } from './templeData.js';

export const templeRegistry = defaultTemples.map(t => ({
    id: t.id,
    name: t.name,
    district: t.district,
    state: "Tamil Nadu",
    country: "India"
}));

export function getTempleById(id) {
    // Return the full rich data object for the UI
    return defaultTemples.find(temple => temple.id === id) || null;
}
