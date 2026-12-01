import { useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFollowList, apiFollowSuggestions, apiPeople, apiProfile, apiSetFollowing, type ApiProfile, type FollowListKind } from '../api';
import type { CollectionVisibility, User } from '../types';
import { queryClient, queryKeys } from './client';
import { userFromProfile } from './mappers';

export type Person = { user: User; followerCount: number; isFollowing: boolean };

export type Profile = Person & {
  followingCount: number;
  equipped: { skinId: string | null; frameId: string | null };
  collectionVisibility: CollectionVisibility;
  canViewCollection: boolean;
};

function toPerson(api: ApiProfile): Person {
  return {
    user: userFromProfile(api),
    followerCount: api.followerCount ?? 0,
    isFollowing: api.isFollowing ?? false,
  };
}

function toProfile(api: ApiProfile): Profile {
  return {
    ...toPerson(api),
    followingCount: api.followingCount ?? 0,
    equipped: api.equipped ?? { skinId: null, frameId: null },
    collectionVisibility: api.collectionVisibility ?? 'public',
    canViewCollection: api.canViewCollection ?? false,
  };
}

function nextPage(last: { page: number; pageCount: number }): number | undefined {
  return last.page < last.pageCount ? last.page + 1 : undefined;
}

function usePeoplePages(queryKey: readonly unknown[], fetchPage: (page: number) => ReturnType<typeof apiPeople>, enabled = true) {
  const query = useInfiniteQuery({
    queryKey,
    enabled,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
  const people = useMemo(
    () => (query.data?.pages ?? []).flatMap((page) => page.people.map(toPerson)),
    [query.data],
  );
  return { ...query, people };
}

export function usePeople(search: string) {
  return usePeoplePages(queryKeys.people(search), (page) => apiPeople(search, page), search !== '');
}

export type Suggestion = Person & { reason: string };

export function useFollowSuggestions(enabled: boolean) {
  return useQuery({
    queryKey: ['follow-suggestions'],
    queryFn: apiFollowSuggestions,
    enabled,
    select: (list): Suggestion[] => list.map((api) => ({ ...toPerson(api), reason: api.suggestionReason ?? '' })),
  });
}

export function useFollowList(customerId: string, kind: FollowListKind) {
  return usePeoplePages(queryKeys.followList(customerId, kind), (page) => apiFollowList(customerId, kind, page));
}

export function useProfile(customerId: string) {
  return useQuery({
    queryKey: queryKeys.profile(customerId),
    queryFn: () => apiProfile(customerId),
    select: toProfile,
  });
}

export async function setFollowing(customerId: string, following: boolean): Promise<void> {
  queryClient.setQueryData(queryKeys.profile(customerId), (data: ApiProfile | undefined) =>
    data && {
      ...data,
      isFollowing: following,
      followerCount: Math.max(0, (data.followerCount ?? 0) + (following ? 1 : -1)),
    },
  );
  try {
    await apiSetFollowing(customerId, following);
  } finally {
    void queryClient.invalidateQueries({ queryKey: queryKeys.profile(customerId) });
    void queryClient.invalidateQueries({ queryKey: ['profile'] });
    void queryClient.invalidateQueries({ queryKey: ['people'] });
    void queryClient.invalidateQueries({ queryKey: ['follow-list'] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.customerCollection(customerId) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.feed('following') });
  }
}
