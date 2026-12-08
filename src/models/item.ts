export type ItemMode = "lost" | "found";

export type HeldAt = "finder" | "security";

export type Item = {
    id: string;
    mode: ItemMode;
    category: string;
    name: string;
    description: string;
    locationId: string;
    happenedAt: Date;
    heldAt?: HeldAt;
    photos: string[];
};

// what the report form sends when posting an item - youssef241784
export type NewItem = Omit<Item, "id"> & {
    securityQuestion?: string;
    securityAnswer?: string;
};
