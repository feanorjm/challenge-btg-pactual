import type { FormEvent } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { filterChanged } from '@/features/posts/postsSlice';
import { selectFilter } from '@/features/posts/selectors';

/**
 * Filtro por nombre. El filtrado ocurre en el cliente mientras se escribe;
 * el boton "Buscar" del diseno se mantiene y aplica el mismo filtro local,
 * por lo que en ningun caso se vuelve a llamar a la API.
 */
export function PostFilter() {
  const dispatch = useAppDispatch();
  const filter = useAppSelector(selectFilter);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // evita el submit nativo; el filtro ya esta aplicado
  };

  return (
    <form className="filter-bar" onSubmit={handleSubmit} role="search">
      <label className="sr-only" htmlFor="post-filter">
        Filtro de Nombre
      </label>
      <input
        id="post-filter"
        className="field filter-bar__input"
        type="search"
        placeholder="Filtro de Nombre"
        value={filter}
        onChange={(event) => dispatch(filterChanged(event.target.value))}
        autoComplete="off"
      />
      <button className="button button--secondary" type="submit">
        Buscar
      </button>
    </form>
  );
}
