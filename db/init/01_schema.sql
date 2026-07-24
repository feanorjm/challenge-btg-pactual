-- ============================================================================
--  Challenge TCIT - Esquema de base de datos
--  Motor: PostgreSQL 15
--
--  Este script se ejecuta automaticamente la primera vez que se levanta el
--  contenedor `db` (docker-compose lo monta en /docker-entrypoint-initdb.d/).
--  Tambien puede ejecutarse a mano:
--      psql -U btg_user -d "btg-challenger" -f db/init/01_schema.sql
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tabla: posts
-- Convencion snake_case en la capa de datos; la API expone camelCase.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
    id          INTEGER      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    description TEXT         NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT posts_name_not_blank        CHECK (length(btrim(name)) > 0),
    CONSTRAINT posts_description_not_blank CHECK (length(btrim(description)) > 0)
);

COMMENT ON TABLE  posts             IS 'Posts administrados por la aplicacion React/Redux';
COMMENT ON COLUMN posts.name        IS 'Nombre del post (usado por el filtro local del frontend)';
COMMENT ON COLUMN posts.description IS 'Descripcion libre del post';

-- Ordenamiento por defecto del listado: mas recientes primero.
CREATE INDEX IF NOT EXISTS ix_posts_created_at ON posts (created_at DESC);

-- El filtro por nombre es local (en el cliente), pero se indexa en minusculas
-- para dejar preparada una busqueda case-insensitive en servidor si se escala.
CREATE INDEX IF NOT EXISTS ix_posts_name_lower ON posts (lower(name));

-- ----------------------------------------------------------------------------
-- Trigger: mantiene updated_at sincronizado en cada UPDATE
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_posts_set_updated_at ON posts;

CREATE TRIGGER trg_posts_set_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
