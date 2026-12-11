import { error } from '@sveltejs/kit';
import { pages } from '$lib/content';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => pages.map((page) => ({ slug: page.slug }));

export const load: PageLoad = ({ params }) => {
  const page = pages.find((item) => item.slug === params.slug);
  if (!page) {
    throw error(404, 'Page not found');
  }
  return { page };
};
