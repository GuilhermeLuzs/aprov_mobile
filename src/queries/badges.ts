import { useQuery } from '@tanstack/react-query';
import { apiBadges, apiCustomerCollection, apiFeatureBadge, type ApiBadgeCollection, type ApiCustomerCollection } from '../api';
import type { BadgeCollection } from '../types';
import { queryClient, queryKeys } from './client';
import { badgeCompanyFromApi, badgeFromApi } from './mappers';

function toCollection(api: ApiBadgeCollection): BadgeCollection {
  return {
    featured: api.featured.map(badgeFromApi),
    platform: api.platform.map(badgeFromApi),
    companies: api.companies.map((entry) => ({
      company: badgeCompanyFromApi(entry.company),
      badges: entry.badges.map(badgeFromApi),
    })),
  };
}

export function useBadgeCollection(enabled = true) {
  return useQuery({ queryKey: queryKeys.badges, queryFn: apiBadges, select: toCollection, enabled });
}

export async function featureBadge(badgeId: string, featured: boolean): Promise<string | null> {
  try {
    queryClient.setQueryData(queryKeys.badges, await apiFeatureBadge(badgeId, featured));
    void queryClient.invalidateQueries({ queryKey: ['profile'] });
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : 'Não deu para concluir agora. Tente de novo.';
  }
}

export type CustomerCollection = Omit<BadgeCollection, 'featured'> & { ownedAccessoryIds: string[] };

function toCustomerCollection(api: ApiCustomerCollection): CustomerCollection {
  const collection = toCollection({ ...api, featured: [] });
  return { platform: collection.platform, companies: collection.companies, ownedAccessoryIds: api.ownedAccessoryIds };
}

export function useCustomerCollection(customerId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.customerCollection(customerId),
    queryFn: () => apiCustomerCollection(customerId),
    select: toCustomerCollection,
    enabled,
  });
}
