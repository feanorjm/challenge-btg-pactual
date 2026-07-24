/** Contrato de datos con la API. JSON en camelCase, igual que el JS. */
export interface Post {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

/** Payload de creacion: el backend genera id y timestamps. */
export type NewPost = Pick<Post, 'name' | 'description'>;

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
