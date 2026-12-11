import { error } from '@sveltejs/kit';
import { pageSlice, totalPages } from '$lib/content';
import type { EntryGenerator, PageLoad } from './$types';

// Page 1 is served at `/`, so only pages 2..n exist under `/page/n/`.
export const entries: EntryGenerator = () =>
  Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({
    n: String(index + 2)
  }));

export const load: PageLoad = ({ params }) => {
  const page = Number(params.n);
  if (!Number.isInteger(page) || page < 2 || page > totalPages) {
    throw error(404, 'No such page');
  }
  return { page, posts: pageSlice(page) };
};
