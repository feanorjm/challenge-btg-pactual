import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '@/app/store';
import { postsApi } from './postsApi';
import type { NewPost, Post, RequestStatus } from './types';

interface PostsState {
  items: Post[];
  /** Estado del listado. Actua ademas como guarda de "ya se cargo la vista". */
  status: RequestStatus;
  error: string | null;
  /** Texto del filtro por nombre. Se aplica localmente, sin llamar a la API. */
  filter: string;
  isSubmitting: boolean;
  deletingIds: number[];
}

const initialState: PostsState = {
  items: [],
  status: 'idle',
  error: null,
  filter: '',
  isSubmitting: false,
  deletingIds: [],
};

/**
 * Carga el listado completo de posts.
 *
 * Requisito del enunciado: este endpoint debe llamarse una sola vez por cada
 * carga de la vista. La opcion `condition` cancela el thunk si el listado ya
 * se pidio, de modo que el doble render de React.StrictMode (o cualquier
 * re-montaje accidental) no produce una segunda peticion.
 */
export const fetchPosts = createAsyncThunk<Post[], void, { state: RootState }>(
  'posts/fetchPosts',
  () => postsApi.list(),
  {
    condition: (_arg, { getState }) => getState().posts.status === 'idle',
  },
);

/** Crea un post. El reducer inserta la respuesta sin recargar el listado. */
export const createPost = createAsyncThunk<Post, NewPost>('posts/createPost', (payload) =>
  postsApi.create(payload),
);

/** Elimina un post. El reducer quita la respuesta sin recargar el listado. */
export const deletePost = createAsyncThunk<Post, number>('posts/deletePost', (id) =>
  postsApi.remove(id),
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    filterChanged(state, action: PayloadAction<string>) {
      state.filter = action.payload;
    },
    errorDismissed(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- listado ---
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'No se pudo cargar el listado de posts';
      })

      // --- creacion ---
      .addCase(createPost.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.items.unshift(action.payload); // mismo orden que la API: recientes primero
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.error.message ?? 'No se pudo crear el post';
      })

      // --- eliminacion ---
      .addCase(deletePost.pending, (state, action) => {
        state.deletingIds.push(action.meta.arg);
        state.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== action.payload.id);
        state.items = state.items.filter((post) => post.id !== action.payload.id);
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== action.meta.arg);
        state.error = action.error.message ?? 'No se pudo eliminar el post';
      });
  },
});

export const { filterChanged, errorDismissed } = postsSlice.actions;
export default postsSlice.reducer;
