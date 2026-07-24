# Challenge BTG PACTUAL — Posts

Aplicación de administración de posts: **React + Redux** en el frontend y una **API JSON con FastAPI** sobre **PostgreSQL**. Todo corre en Docker.

> El enunciado pedía Flask o Django. Se implementó con **FastAPI**, que cubre el mismo rol (framework web Python para APIs JSON) y aporta validación con Pydantic, soporte async nativo y documentación OpenAPI automática.

---

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18, TypeScript, Redux Toolkit, Vite, nginx |
| Backend | FastAPI, SQLAlchemy 2.0 (async), asyncpg, Pydantic v2 |
| Base de datos | PostgreSQL 15 |
| Orquestación | Docker Compose |

## Estructura

Monorepo con dos proyectos desacoplados: cada uno tiene sus propias dependencias y su propio `Dockerfile`, y podría extraerse a un repo aparte sin cambios.

```
challenge-btg-pactual/
├─ docker-compose.yml       # db + api + web
├─ .env                     # credenciales y puertos
├─ db/init/                 # DDL, ejecutado al crear la BD
│  ├─ 01_schema.sql
│  └─ 02_seed.sql
├─ backend/
│  ├─ Dockerfile
│  ├─ app/
│  │  ├─ main.py            # app FastAPI, CORS, manejo de errores
│  │  ├─ core/              # configuración y excepciones de dominio
│  │  ├─ db/                # engine y sesiones async
│  │  ├─ models/            # ORM (snake_case)
│  │  ├─ schemas/           # Pydantic (JSON camelCase)
│  │  ├─ repositories/      # acceso a datos
│  │  ├─ services/          # lógica de negocio
│  │  └─ api/v1/routes/     # endpoints HTTP
│  └─ tests/
└─ frontend/
   ├─ Dockerfile · nginx.conf
   └─ src/
      ├─ app/               # store y hooks tipados
      ├─ features/posts/    # slice, thunks, cliente HTTP, selectores
      ├─ components/        # PostFilter · PostTable · PostForm
      └─ styles/
```

## Cómo levantarlo

Requisito: Docker Desktop.

```bash
docker compose up -d --build
```

| Servicio | URL |
|---|---|
| Aplicación web | http://localhost:3000 |
| API | http://localhost:8000 |
| Documentación OpenAPI | http://localhost:8000/docs |
| PostgreSQL | `localhost:5432` |

Para detener: `docker compose down`. Para borrar también los datos: `docker compose down -v`.

## API

Base: `/api/v1`

| Método | Ruta | Descripción | Respuesta |
|---|---|---|---|
| `GET` | `/posts` | Lista completa de posts | `200` — array de posts |
| `POST` | `/posts` | Crea un post | `201` — **el post creado** |
| `DELETE` | `/posts/{id}` | Elimina un post | `200` — **el post eliminado** |

```bash
curl http://localhost:8000/api/v1/posts

curl -X POST http://localhost:8000/api/v1/posts \
  -H "Content-Type: application/json" \
  -d '{"name":"POST 1","description":"Hola como están"}'

curl -X DELETE http://localhost:8000/api/v1/posts/1
```

Respuesta:

```json
{
  "id": 1,
  "name": "POST 1",
  "description": "Hola como están",
  "createdAt": "2026-07-24T02:53:13.277939Z",
  "updatedAt": "2026-07-24T02:53:13.277939Z"
}
```

Errores: `404` si el post no existe, `422` si el payload es inválido (nombre o descripción vacíos o solo espacios).

## Base de datos

El DDL vive en [`db/init/01_schema.sql`](db/init/01_schema.sql) y el contenedor de Postgres lo ejecuta automáticamente la primera vez que se crea el volumen. [`02_seed.sql`](db/init/02_seed.sql) carga las filas de ejemplo del enunciado (se puede borrar para arrancar vacío).

Para aplicarlo a mano sobre una base existente:

```bash
psql -U btg_user -d "btg-challenger" -f db/init/01_schema.sql
```

Tabla `posts`: `id` (identity), `name` (varchar 120), `description` (text), `created_at`, `updated_at`. Incluye `CHECK` contra valores en blanco, índice por `created_at DESC` para el listado, índice por `lower(name)` y un trigger que mantiene `updated_at`.

## Decisiones de diseño

**Una sola llamada al listado por carga de vista.** Requisito explícito del enunciado. El thunk `fetchPosts` usa la opción `condition` de `createAsyncThunk`, que lo cancela si el listado ya fue solicitado. Eso lo hace inmune al doble render de `React.StrictMode` y a cualquier re-montaje. Crear y eliminar **no** recargan la lista: el reducer inserta o quita el post que devuelve el endpoint.

**Filtro local.** `selectFilteredPosts` es un selector memoizado con `createSelector` que filtra sobre el estado en el cliente. El botón *Buscar* del diseño se mantiene y aplica el mismo filtro local — nunca llama a la API.

**JSON camelCase / Python snake_case.** Buena práctica pedida en el enunciado. Los schemas Pydantic usan `alias_generator=to_camel` con `populate_by_name=True`, de modo que `created_at` viaja como `createdAt` sin mapeos manuales. El JS también es camelCase.

**Capas separadas en el backend.** Las rutas solo traducen HTTP; la lógica está en `services/` y el acceso a datos en `repositories/`. Los errores de dominio (`PostNotFoundError`) no conocen HTTP: un exception handler en `main.py` los traduce a códigos de estado.

**Mismo origen en producción.** nginx sirve el bundle y hace proxy de `/api` hacia el backend, así que no hay CORS ni URLs absolutas embebidas en el build. CORS queda configurado igualmente para el modo desarrollo con Vite.

## Desarrollo sin Docker

**Backend:**

```bash
cd backend
python -m venv .venv && .venv\Scripts\activate     # Windows
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Lee `DATABASE_URL` del `.env` de la raíz (apunta a `localhost:5432`). El contenedor `db` puede quedar corriendo solo: `docker compose up -d db`.

**Frontend:**

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173, con proxy /api → :8000
```

## Pruebas

```bash
cd backend
pytest
```

7 pruebas sobre los endpoints, contra SQLite en memoria: listado vacío, creación, serialización camelCase, rechazo de nombre en blanco, listado completo, eliminación con retorno del post eliminado y 404 en post inexistente.
