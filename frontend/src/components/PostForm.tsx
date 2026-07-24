import { useState, type FormEvent } from 'react';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { createPost } from '@/features/posts/postsSlice';
import { selectIsSubmitting } from '@/features/posts/selectors';

/** Formulario de creacion: Nombre, Descripcion y boton Crear. */
export function PostForm() {
  const dispatch = useAppDispatch();
  const isSubmitting = useAppSelector(selectIsSubmitting);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const isValid = name.trim().length > 0 && description.trim().length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid || isSubmitting) return;

    const result = await dispatch(
      createPost({ name: name.trim(), description: description.trim() }),
    );

    // El formulario solo se limpia si la creacion fue efectiva.
    if (createPost.fulfilled.match(result)) {
      setName('');
      setDescription('');
    }
  };

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="post-name">
        Nombre
      </label>
      <input
        id="post-name"
        className="field post-form__name"
        type="text"
        placeholder="Nombre"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={120}
        autoComplete="off"
      />

      <label className="sr-only" htmlFor="post-description">
        Descripción
      </label>
      <input
        id="post-description"
        className="field post-form__description"
        type="text"
        placeholder="Descripción"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={5000}
        autoComplete="off"
      />

      <button className="button button--primary" type="submit" disabled={!isValid || isSubmitting}>
        {isSubmitting ? 'Creando…' : 'Crear'}
      </button>
    </form>
  );
}
