import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Elige una imagen y la achica a JPEG en base64, para guardarla directo en Firestore
 * (sin Cloud Storage). Devuelve un data URL o null si se canceló.
 */
export async function elegirImagen({ ancho = 900, calidad = 0.6, cuadrada = false } = {}) {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: cuadrada,
    aspect: cuadrada ? [1, 1] : undefined,
    quality: 1,
  });
  if (res.canceled || !res.assets || !res.assets[0]) return null;
  const out = await ImageManipulator.manipulateAsync(
    res.assets[0].uri,
    [{ resize: { width: ancho } }],
    { compress: calidad, format: ImageManipulator.SaveFormat.JPEG, base64: true },
  );
  const dataUrl = `data:image/jpeg;base64,${out.base64}`;
  if (dataUrl.length > 700000) throw new Error('La imagen es demasiado grande.');
  return dataUrl;
}
