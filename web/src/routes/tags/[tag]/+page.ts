import { error } from '@sveltejs/kit';
import { postsFor, tagBySlug, tags } from '$lib/content';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => tags.map((tag) => ({ tag: tag.slug }));

export const load: PageLoad = ({ params }) => {
  const tag = tagBySlug(params.tag);
  if (!tag) {
    throw error(404, 'Tag not found');
  }
  return { tag, posts: postsFor(tag.posts) };
};
