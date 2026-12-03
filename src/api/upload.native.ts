import { File } from 'expo-file-system';
import type { UploadFile } from './upload';

export type { UploadFile } from './upload';

export async function appendUpload(form: FormData, field: string, file: UploadFile): Promise<void> {
  form.append(field, new File(file.uri) as unknown as Blob);
}
