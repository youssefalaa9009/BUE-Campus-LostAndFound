import { useRef, useState } from "react";
import { Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { MAX_PHOTOS } from "@/constants/photos";
import { addDraftPhoto, getDraftPhotos } from "@/services/photoDraftService";

export function useCameraViewModel() {
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<CameraView>(null);
    const [photos, setPhotos] = useState(getDraftPhotos());
    const [flashOn, setFlashOn] = useState(false);
    const [busy, setBusy] = useState(false);

    const isFull = photos.length >= MAX_PHOTOS;

    // saves the photo to the report draft and goes back when we have 3 - youssef241784
    function addPhoto(uri: string) {
        addDraftPhoto(uri);
        const updated = getDraftPhotos();
        setPhotos(updated);
        if (updated.length >= MAX_PHOTOS) router.back();
    }

    async function takePhoto() {
        if (busy || isFull || !cameraRef.current) return;
        setBusy(true);
        try {
            const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            addPhoto(photo.uri);
        } catch (error) {
            console.log(error);
            Alert.alert("Couldn't take the photo", "Something went wrong with the camera. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    async function pickFromGallery() {
        if (isFull) return;
        try {
            const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
            if (!result.canceled) addPhoto(result.assets[0].uri);
        } catch (error) {
            console.log(error);
            Alert.alert("Couldn't open your photos", "Please check the app has access to your photos and try again.");
        }
    }

    return {
        hasPermission: permission?.granted ?? false,
        requestPermission,
        cameraRef,
        photoLabel: isFull ? `${MAX_PHOTOS} of ${MAX_PHOTOS} photos` : `Photo ${photos.length + 1} of ${MAX_PHOTOS}`,
        lastPhoto: photos[photos.length - 1],
        flashOn,
        toggleFlash: () => setFlashOn(!flashOn),
        takePhoto,
        pickFromGallery,
        close: () => router.back(),
    };
}
