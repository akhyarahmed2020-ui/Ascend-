import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

// Pick a picture from the phone gallery and keep a private copy inside the app,
// so it still shows even if the original is deleted from the gallery.
export async function pickImage(aspect?: [number, number]): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: !!aspect,
    aspect,
    quality: 0.85,
  });
  if (res.canceled || !res.assets?.length) return null;
  const src = res.assets[0].uri;
  if (Platform.OS === 'web') return src;
  try {
    const dir = new Directory(Paths.document, 'images');
    dir.create({ idempotent: true, intermediates: true });
    const ext = (src.split('?')[0].split('.').pop() || 'jpg').toLowerCase().slice(0, 4);
    const dest = new File(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`);
    await new File(src).copy(dest);
    return dest.uri;
  } catch {
    return src;
  }
}

export function deleteImage(uri: string) {
  if (Platform.OS === 'web' || !uri.includes('/images/')) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // ignore
  }
}
