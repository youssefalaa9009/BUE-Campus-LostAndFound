import { ExpoConfig, ConfigContext } from "expo/config";

// adds the google maps key from .env to app.json so the key is never in the code - youssef241784
export default ({ config }: ConfigContext): ExpoConfig => ({
    ...config,
    name: config.name ?? "BUE-Lost-And-Found",
    slug: config.slug ?? "bue-lostandfound",
    android: {
        ...config.android,
        config: {
            googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY },
        },
    },
});
