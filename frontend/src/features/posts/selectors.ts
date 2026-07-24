import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '@/app/store';

export const selectPosts = (state: RootState) => state.posts.items;
export const selectFilter = (state: RootState) => state.posts.filter;
export const selectStatus = (state: RootState) => state.posts.status;
export const selectError = (state: RootState) => state.posts.error;
export const selectIsSubmitting = (state: RootState) => state.posts.isSubmitting;
export const selectDeletingIds = (state: RootState) => state.posts.deletingIds;

/**
 * Filtro por nombre resuelto en el cliente: no dispara peticiones a la API.
 * `createSelector` memoiza el resultado para no recalcular en cada render.
 */
export const selectFilteredPosts = createSelector(
  [selectPosts, selectFilter],
  (posts, filter) => {
    const term = filter.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter((post) => post.name.toLowerCase().includes(term));
  },
);
