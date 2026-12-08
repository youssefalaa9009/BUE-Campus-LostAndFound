export type CampusLocation = {
    id: string;
    name: string;
    detail: string;
    latitude: number;
    longitude: number;
};

// middle of the bue campus, the map opens here - youssef241784
export const CAMPUS_CENTER = { latitude: 30.11865, longitude: 31.61145 };

// coordinates are from google maps - youssef241784
export const CAMPUS_LOCATIONS: CampusLocation[] = [
    { id: "A", name: "Building A", detail: "Engineering", latitude: 30.118585, longitude: 31.608079 },
    { id: "B", name: "Building B", detail: "Engineering", latitude: 30.118007, longitude: 31.608198 },
    { id: "D", name: "Building D", detail: "School of Continuing Education (SCE)", latitude: 30.117550, longitude: 31.606546 },
    { id: "E", name: "Building E", detail: "Central Departments & Admissions", latitude: 30.118278, longitude: 31.606250 },
    { id: "G", name: "Building G", detail: "BAEPS (Business, Economics & Political Science)", latitude: 30.118722, longitude: 31.609238 },
    { id: "H", name: "Building H", detail: "ICS (Informatics & Computer Science)", latitude: 30.118183, longitude: 31.609404 },
    { id: "10", name: "Building 10", detail: "Art & Design", latitude: 30.119454, longitude: 31.614738 },
    { id: "12", name: "Building 12", detail: "Dentistry & Dental Hospital", latitude: 30.118600, longitude: 31.611221 },
    { id: "13", name: "Building 13", detail: "Mass Communication", latitude: 30.119238, longitude: 31.612011 },
    { id: "14", name: "Building 14", detail: "Dentistry & Law", latitude: 30.118751, longitude: 31.612214 },
    { id: "15", name: "Building 15", detail: "Energy", latitude: 30.119147, longitude: 31.612525 },
    { id: "17", name: "Building 17", detail: "Nursing", latitude: 30.119783, longitude: 31.616604 },
    { id: "K", name: "Building K", detail: "", latitude: 30.119000, longitude: 31.610972 },

    { id: "library", name: "Library", detail: "", latitude: 30.118853, longitude: 31.610147 },
    { id: "SLC", name: "SLC", detail: "", latitude: 30.118403, longitude: 31.610263 },
    { id: "food-court", name: "Food Court", detail: "Food & restaurants", latitude: 30.119172, longitude: 31.613546 },
    { id: "auditorium", name: "Auditorium", detail: "Events & conferences", latitude: 30.118028, longitude: 31.606889 },
    { id: "sports", name: "Sports Area", detail: "Courts & swimming pool", latitude: 30.116985, longitude: 31.606612 },
];

export function findLocation(id: string): CampusLocation | undefined {
    return CAMPUS_LOCATIONS.find((place) => place.id === id);
}
