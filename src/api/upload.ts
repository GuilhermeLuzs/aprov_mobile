export type UploadFile = { uri: string; name: string; type: string };

export async function appendUpload(form: FormData, field: string, file: UploadFile): Promise<void> {
  const blob = await fetch(file.uri).then((response) => response.blob());
  form.append(field, blob, file.name);
}
