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

export type ItemStatus = "open" | "claimed" | "returned";

// an item with the extra columns that item details, my items and pickup need - youssef241784
export type ItemDetails = Item & {
    status: ItemStatus;
    reporterId: string;
    claimantId: string | null;
    securityQuestion: string | null;
    pickupCode: string | null;
};

// what the report form sends when posting an item - youssef241784
export type NewItem = Omit<Item, "id"> & {
    securityQuestion?: string;
    securityAnswer?: string;
};
