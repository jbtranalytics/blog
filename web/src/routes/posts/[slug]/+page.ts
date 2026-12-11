import { error } from '@sveltejs/kit';
import { postBySlug, posts } from '$lib/content';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => posts.map((post) => ({ slug: post.slug }));

export const load: PageLoad = ({ params }) => {
  const post = postBySlug(params.slug);
  if (!post) {
    throw error(404, 'Post not found');
  }
  const position = posts.findIndex((item) => item.slug === post.slug);
  return {
    post,
    newer: position > 0 ? posts[position - 1] : null,
    older: position + 1 < posts.length ? posts[position + 1] : null
  };
};
