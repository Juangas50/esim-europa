-- Rellena users.email desde auth.users donde esté vacío.
--
-- Los administradores creados desde /admin/usuarios se guardaban sin email y no
-- podían recuperar la contraseña (la búsqueda es por users.email).
--
-- users.email tiene índice único parcial (idx_users_email_unique): si el email ya
-- lo usa otra fila, se deja vacío para no romper la migración. Se puede repetir.

WITH pendientes AS (
  SELECT DISTINCT ON (lower(trim(au.email)))
         u.id,
         lower(trim(au.email)) AS email
  FROM public.users u
  JOIN auth.users au ON au.id = u.id
  WHERE coalesce(trim(u.email), '') = ''
    AND coalesce(trim(au.email), '') <> ''
  ORDER BY lower(trim(au.email)), au.created_at, au.id
)
UPDATE public.users u
SET email = p.email
FROM pendientes p
WHERE u.id = p.id
  AND NOT EXISTS (
    SELECT 1
    FROM public.users o
    WHERE o.id <> u.id
      AND lower(trim(o.email)) = p.email
  );
