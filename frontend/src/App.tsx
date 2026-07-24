import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { PostFilter } from '@/components/PostFilter';
import { PostForm } from '@/components/PostForm';
import { PostTable } from '@/components/PostTable';
import { errorDismissed, fetchPosts } from '@/features/posts/postsSlice';
import { selectError } from '@/features/posts/selectors';

export default function App() {
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectError);

  // Unica llamada al listado por carga de la vista. El thunk ademas trae una
  // guarda (`condition`) que descarta cualquier despacho posterior.
  useEffect(() => {
    void dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <main className="page">
      <section className="card">
        <header className="card__header">
          <h1 className="card__title">Posts</h1>
          <p className="card__subtitle">Administra tus posts: crea, filtra y elimina.</p>
        </header>

        {error && (
          <div className="alert" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="alert__close"
              onClick={() => dispatch(errorDismissed())}
              aria-label="Cerrar aviso"
            >
              ×
            </button>
          </div>
        )}

        <PostFilter />
        <PostTable />
        <PostForm />
      </section>
    </main>
  );
}
