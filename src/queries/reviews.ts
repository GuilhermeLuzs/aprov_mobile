import { useMemo } from 'react';
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  apiCustomerReviews,
  apiFeed,
  apiItemReviews,
  apiReview,
  apiVoteOnReview,
  type ApiReview,
  type ApiReviewPage,
  type FeedTab,
} from '../api';
import { useCurrentUser } from '../store/session';
import type { Company, Product, Review, User, Vote } from '../types';
import { patchReview, queryClient, queryKeys, refreshReviewLists } from './client';
import { authorFromApi, companyFromSummary, productFromReviewItem, reviewFromApi, reviewIdOf } from './mappers';

export type ReviewEntry = {
  review: Review;
  author: User;
  product: Product;
  company: Company | undefined;
};

export type ReviewSource =
  | { kind: 'feed'; tab: FeedTab }
  | { kind: 'customer'; customerId: string }
  | { kind: 'item'; itemId: string; page: number }
  | { kind: 'single'; reviewId: string };

export type ReviewEntryPage = { page: number; pageCount: number; total: number; entries: ReviewEntry[] };

export type ReviewDisplay = {
  review: Review;
  vote: Vote | null;
  onVote?: (choice: Vote) => void;
};

function useEntryFromApi(): (api: ApiReview) => ReviewEntry {
  const me = useCurrentUser();
  return useMemo(
    () => (api: ApiReview) => {
      const fromApi = authorFromApi(api.author ?? null);
      const author = fromApi.id === me.id ? me : fromApi;
      const item = api.item ?? { id: api.itemId, companyId: 0, kind: 'product' as const, title: '' };
      return {
        review: reviewFromApi(api),
        author,
        product: productFromReviewItem(item),
        company: item.company ? companyFromSummary(item.company) : undefined,
      };
    },
    [me],
  );
}

const STALE = 0;

function seedReviews(page: ApiReviewPage): ApiReviewPage {
  page.reviews.forEach((review) => {
    const key = queryKeys.review(review.id);
    if (queryClient.getQueryData(key) === undefined) queryClient.setQueryData(key, review, { updatedAt: STALE });
  });
  return page;
}

function nextPage(last: { page: number; pageCount: number }): number | undefined {
  return last.page < last.pageCount ? last.page + 1 : undefined;
}

export function useItemReviews(itemId: string, page: number) {
  const toEntry = useEntryFromApi();
  const query = useQuery({
    queryKey: queryKeys.itemReviews(itemId, page),
    queryFn: () => apiItemReviews(itemId, page).then(seedReviews),
    placeholderData: keepPreviousData,
  });
  const data = useMemo<ReviewEntryPage | undefined>(
    () =>
      query.data && {
        page: query.data.page,
        pageCount: query.data.pageCount,
        total: query.data.total,
        entries: query.data.reviews.map(toEntry),
      },
    [query.data, toEntry],
  );
  return { ...query, data };
}

type PageOptions = { firstPage?: number; enabled?: boolean };

function useReviewPages(
  queryKey: readonly unknown[],
  fetchPage: (page: number) => Promise<ApiReviewPage>,
  { firstPage = 1, enabled = true }: PageOptions = {},
) {
  const toEntry = useEntryFromApi();
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam).then(seedReviews),
    initialPageParam: firstPage,
    enabled,
    getNextPageParam: (last: ApiReviewPage) => nextPage(last),
  });
  const entries = useMemo(
    () => (query.data?.pages ?? []).flatMap((page) => page.reviews.map(toEntry)),
    [query.data, toEntry],
  );
  const total = query.data?.pages[0]?.total ?? 0;
  return { ...query, entries, total };
}

export function useFeed(tab: FeedTab) {
  return useReviewPages(queryKeys.feed(tab), (page) => apiFeed(tab, page));
}

export function useCustomerReviews(customerId: string) {
  return useReviewPages(queryKeys.customerReviews(customerId), (page) => apiCustomerReviews(customerId, page));
}

export function useReview(reviewId: string | null) {
  const toEntry = useEntryFromApi();
  const id = reviewId === null ? 0 : reviewIdOf(reviewId);
  const query = useQuery({
    queryKey: queryKeys.review(id),
    queryFn: () => apiReview(id),
    enabled: reviewId !== null,
  });
  const data = useMemo(() => (query.data ? toEntry(query.data) : undefined), [query.data, toEntry]);
  return { ...query, data };
}

export function useReviewSource(reviewId: string | null) {
  const id = reviewId === null ? 0 : reviewIdOf(reviewId);
  return useQuery({
    queryKey: queryKeys.review(id),
    queryFn: () => apiReview(id),
    enabled: reviewId !== null,
  });
}

function sourcePages(source: ReviewSource): { key: readonly unknown[]; fetchPage: (page: number) => Promise<ApiReviewPage>; firstPage: number } {
  switch (source.kind) {
    case 'feed':
      return { key: queryKeys.feed(source.tab), fetchPage: (page) => apiFeed(source.tab, page), firstPage: 1 };
    case 'customer':
      return { key: queryKeys.customerReviews(source.customerId), fetchPage: (page) => apiCustomerReviews(source.customerId, page), firstPage: 1 };
    case 'item':
      return { key: queryKeys.itemReviewsFrom(source.itemId, source.page), fetchPage: (page) => apiItemReviews(source.itemId, page), firstPage: source.page };
    case 'single':
      return { key: ['single-review-pages', source.reviewId], fetchPage: () => Promise.reject(new Error('single')), firstPage: 1 };
  }
}

export function useSourceReviews(source: ReviewSource) {
  const { key, fetchPage, firstPage } = sourcePages(source);
  const pages = useReviewPages(key, fetchPage, { firstPage, enabled: source.kind !== 'single' });
  const single = useReview(source.kind === 'single' ? source.reviewId : null);

  if (source.kind === 'single') {
    return {
      entries: single.data ? [single.data] : [],
      loading: single.isPending,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: () => undefined,
    };
  }
  return {
    entries: pages.entries,
    loading: pages.isPending,
    hasNextPage: pages.hasNextPage,
    isFetchingNextPage: pages.isFetchingNextPage,
    fetchNextPage: () => void pages.fetchNextPage(),
  };
}

function withVote(review: ApiReview, next: Vote | null): ApiReview {
  const previous = review.myVote ?? null;
  const shift = (vote: Vote) => (next === vote ? 1 : 0) - (previous === vote ? 1 : 0);
  return {
    ...review,
    myVote: next,
    agreements: (review.agreements ?? 0) + shift('agree'),
    disagreements: (review.disagreements ?? 0) + shift('disagree'),
  };
}

async function voteOnReview(review: Review, choice: Vote): Promise<void> {
  const id = reviewIdOf(review.id);
  const next = review.myVote === choice ? null : choice;
  patchReview(id, (api) => withVote(api, next));
  try {
    const result = await apiVoteOnReview(id, next);
    patchReview(id, (api) => ({ ...api, ...result }));
  } catch {
    refreshReviewLists();
  }
}

export function useReviewDisplay(): (review: Review) => ReviewDisplay {
  const me = useCurrentUser();
  return (review: Review) => ({
    review,
    vote: review.myVote,
    onVote: review.authorId === me.id ? undefined : (choice: Vote) => void voteOnReview(review, choice),
  });
}
