BEGIN;

-- Keep existing manual spells valid; catalog_id is an optional stable slug.
-- CREATE OR REPLACE preserves the function identity, CHECK dependency and grants.
CREATE OR REPLACE FUNCTION app_private.valid_spells(p_value jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE WHEN jsonb_typeof(p_value) = 'array' THEN
    jsonb_array_length(p_value) <= 100
    AND NOT EXISTS (
      SELECT 1
      FROM jsonb_array_elements(p_value) AS entry(spell)
      WHERE CASE WHEN jsonb_typeof(spell) IS DISTINCT FROM 'object' THEN true ELSE
        jsonb_typeof(spell->'english_name') IS DISTINCT FROM 'string'
        OR jsonb_typeof(spell->'czech_name') IS DISTINCT FROM 'string'
        OR jsonb_typeof(spell->'level') IS DISTINCT FROM 'number'
        OR jsonb_typeof(spell->'note') IS DISTINCT FROM 'string'
        OR (spell - 'english_name'::text - 'czech_name'::text - 'level'::text - 'note'::text - 'catalog_id'::text) <> '{}'::jsonb
        OR (spell->>'english_name') !~ '[^[:space:]]'
        OR (spell->>'czech_name') !~ '[^[:space:]]'
        OR char_length(spell->>'english_name') > 100
        OR char_length(spell->>'czech_name') > 100
        OR char_length(spell->>'note') > 2000
        OR (spell->>'level') NOT IN ('0','1','2','3','4','5','6','7','8','9')
        OR (spell ? 'catalog_id'::text AND (
          jsonb_typeof(spell->'catalog_id') IS DISTINCT FROM 'string'
          OR char_length(spell->>'catalog_id') NOT BETWEEN 1 AND 100
          OR (spell->>'catalog_id') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
        ))
      END
    )
  ELSE false END;
$$;

COMMIT;
