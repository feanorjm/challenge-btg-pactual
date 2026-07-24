-- ============================================================================
--  Challenge TCIT - Datos de ejemplo
-- ============================================================================

INSERT INTO posts (name, description)
SELECT * FROM (VALUES
    ('POST 1', 'Hola como estan'),
    ('POST 2', 'Hola como estanss'),
    ('POST 3', 'Hola como estansss'),
    ('POST 4', 'Hola como estanssss'),
    ('POST 5', 'Hola como estansssss')
) AS seed(name, description)
WHERE NOT EXISTS (SELECT 1 FROM posts);
