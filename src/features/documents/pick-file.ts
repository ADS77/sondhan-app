import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import type { LocalFile } from '@/api/documents-api';

import { REPORT_FILE_TYPES } from './document-rules';

const PROFILE_PHOTO_QUALITY = 0.7;
/** High enough to keep small print readable. */
const REPORT_PHOTO_QUALITY = 0.9;

/** The pickers return null when the user closes them without choosing anything. */
async function pickImage(options: ImagePicker.ImagePickerOptions): Promise<LocalFile | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], ...options });
  if (result.canceled) return null;
  const [image] = result.assets;
  return {
    uri: image.uri,
    name: image.fileName ?? 'photo.jpg',
    type: image.mimeType ?? 'image/jpeg',
    sizeBytes: image.fileSize,
  };
}

export function pickProfilePhoto(): Promise<LocalFile | null> {
  return pickImage({ allowsEditing: true, aspect: [1, 1], quality: PROFILE_PHOTO_QUALITY });
}

export function pickReportPhoto(): Promise<LocalFile | null> {
  return pickImage({ quality: REPORT_PHOTO_QUALITY });
}

export async function pickReportFile(): Promise<LocalFile | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: REPORT_FILE_TYPES, copyToCacheDirectory: true });
  if (result.canceled) return null;
  const [file] = result.assets;
  return {
    uri: file.uri,
    name: file.name,
    type: file.mimeType ?? 'application/octet-stream',
    sizeBytes: file.size,
  };
}
