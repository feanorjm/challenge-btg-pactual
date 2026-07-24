import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { deletePost } from '@/features/posts/postsSlice';
import {
  selectDeletingIds,
  selectFilter,
  selectFilteredPosts,
  selectStatus,
} from '@/features/posts/selectors';

/** Listado de posts en tabla: Nombre | Descripcion | Accion. */
export function PostTable() {
  const dispatch = useAppDispatch();
  const posts = useAppSelector(selectFilteredPosts);
  const status = useAppSelector(selectStatus);
  const filter = useAppSelector(selectFilter);
  const deletingIds = useAppSelector(selectDeletingIds);

  const isLoading = status === 'loading' || status === 'idle';

  return (
    <div className="table-wrapper">
      <table className="posts-table">
        <thead>
          <tr>
            <th scope="col" className="posts-table__col-name">
              Nombre
            </th>
            <th scope="col">Descripción</th>
            <th scope="col" className="posts-table__col-action">
              Acción
            </th>
          </tr>
        </thead>
        <tbody>
          {isLoading && (
            <tr>
              <td className="posts-table__empty" colSpan={3}>
                Cargando posts…
              </td>
            </tr>
          )}

          {!isLoading && posts.length === 0 && (
            <tr>
              <td className="posts-table__empty" colSpan={3}>
                {filter.trim()
                  ? `No hay posts que coincidan con "${filter.trim()}"`
                  : 'Aún no hay posts. Crea el primero desde el formulario.'}
              </td>
            </tr>
          )}

          {!isLoading &&
            posts.map((post) => {
              const isDeleting = deletingIds.includes(post.id);

              return (
                <tr key={post.id} className={isDeleting ? 'is-deleting' : undefined}>
                  <td className="posts-table__name">{post.name}</td>
                  <td>{post.description}</td>
                  <td>
                    <button
                      type="button"
                      className="link-danger"
                      onClick={() => dispatch(deletePost(post.id))}
                      disabled={isDeleting}
                      aria-label={`Eliminar ${post.name}`}
                    >
                      {isDeleting ? 'Eliminando…' : 'Eliminar'}
                    </button>
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}
