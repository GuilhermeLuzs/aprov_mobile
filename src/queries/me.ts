import { useQuery } from '@tanstack/react-query';
import { apiMe, apiSavePreferences, apiUpdatePrivacy, type ApiCustomer } from '../api';
import type { Category, CollectionVisibility, DiscoverySource } from '../types';
import { queryClient, queryKeys } from './client';

export type MyInterests = { categories: Category[]; companyIds: string[] };

function toInterests(api: ApiCustomer): MyInterests {
  return {
    categories: (api.preferredCategories ?? []) as Category[],
    companyIds: api.followedCompanyIds.map(String),
  };
}

export function useMyInterests() {
  return useQuery({ queryKey: queryKeys.me, queryFn: apiMe, select: toInterests });
}

export async function saveInterests(interests: MyInterests, discoverySource?: DiscoverySource): Promise<void> {
  const customer = await apiSavePreferences({
    categories: interests.categories,
    companyIds: interests.companyIds.map(Number),
    discoverySource,
  });
  queryClient.setQueryData(queryKeys.me, customer);
  void queryClient.invalidateQueries({ queryKey: queryKeys.allHomePages });
  void queryClient.invalidateQueries({ queryKey: ['feed'] });
}

export function useMyCollectionVisibility(): CollectionVisibility {
  const query = useQuery({ queryKey: queryKeys.me, queryFn: apiMe, select: (api: ApiCustomer) => api.collectionsVisibility });
  return query.data ?? 'public';
}

export async function saveCollectionVisibility(visibility: CollectionVisibility): Promise<string | null> {
  try {
    queryClient.setQueryData(queryKeys.me, await apiUpdatePrivacy(visibility));
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : 'Não deu para salvar agora. Tente de novo.';
  }
}
