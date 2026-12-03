import type { CollectionVisibility } from '../types';
import type { ApiCustomer } from './auth';
import { apiRequest } from './client';
import { appendUpload } from './upload';

export async function apiUpdateProfile(profile: { name: string; username: string; bio: string }): Promise<ApiCustomer> {
  return apiRequest('me/profile', { method: 'PATCH', body: profile });
}

export async function apiUpdatePrivacy(collectionsVisibility: CollectionVisibility): Promise<ApiCustomer> {
  return apiRequest('me/privacy', { method: 'PUT', body: { collectionsVisibility } });
}

export async function apiUploadAvatar(uri: string): Promise<ApiCustomer> {
  const form = new FormData();
  await appendUpload(form, 'avatar', { uri, name: 'avatar.jpg', type: 'image/jpeg' });
  return apiRequest('me/avatar', { method: 'POST', body: form });
}

export async function apiRemoveAvatar(): Promise<ApiCustomer> {
  return apiRequest('me/avatar', { method: 'DELETE' });
}

export async function apiDeactivate(): Promise<void> {
  await apiRequest('me/deactivate', { method: 'POST' });
}
