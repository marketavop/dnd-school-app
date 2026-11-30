-- ONLY an already available EMPTY isolated database; never production.
-- psql -X -v ON_ERROR_STOP=1 -f tests/skill-expertise-migration.sql
\set ON_ERROR_STOP on
\ir spell-slot-state-migration.sql
-- Fixtures exercise all legacy shapes; snapshot every other character field.
UPDATE public.characters SET skill_proficiencies = '{"stealth":true,"perception":false}' WHERE id = '20000000-0000-0000-0000-000000000001';
UPDATE public.characters SET skill_proficiencies = (SELECT jsonb_object_agg(code, true) FROM unnest(ARRAY[
  'acrobatics','animal_handling','arcana','athletics','deception','history','insight','intimidation','investigation','medicine','nature','perception','performance','persuasion','religion','sleight_of_hand','stealth','survival']) code)
WHERE id = '20000000-0000-0000-0000-000000000003';
INSERT INTO public.characters(id,name,skill_proficiencies) VALUES ('20000000-0000-0000-0000-000000000004','One skill','{"arcana":true}');
CREATE TEMP TABLE expertise_before AS SELECT id, to_jsonb(c) AS data FROM public.characters c;
\ir ../supabase/migrations/20261126120000_skill_expertise_states.sql
DO $$
DECLARE sample jsonb; result jsonb; skill text;
  own_id uuid := '20000000-0000-0000-0000-000000000001';
BEGIN
  IF EXISTS (SELECT 1 FROM public.characters c JOIN expertise_before b USING(id)
    WHERE (to_jsonb(c)-'skill_proficiencies') IS DISTINCT FROM (b.data-'skill_proficiencies')
    OR c.skill_proficiencies IS DISTINCT FROM (
      SELECT COALESCE(jsonb_object_agg(e.key, CASE e.value WHEN 'true'::jsonb THEN '1'::jsonb ELSE '0'::jsonb END), '{}'::jsonb)
      FROM jsonb_each(b.data->'skill_proficiencies') e)) THEN
    RAISE EXCEPTION 'Migration lost proficiency, keys, or other character data';
  END IF;
  FOREACH sample IN ARRAY ARRAY['{}','{"stealth":0}','{"stealth":1}','{"stealth":2}','{"stealth":2,"perception":0,"arcana":1}']::jsonb[] LOOP
    IF app_private.valid_skill_proficiencies(sample) IS NOT TRUE THEN RAISE EXCEPTION 'Valid state rejected: %', sample; END IF;
  END LOOP;
  FOREACH sample IN ARRAY ARRAY['null','[]','{"unknown":1}','{"stealth":-1}','{"stealth":3}','{"stealth":1.5}','{"stealth":"2"}','{"stealth":null}','{"stealth":[]}','{"stealth":{}}','{"stealth":true}','{"stealth":false}']::jsonb[] LOOP
    IF app_private.valid_skill_proficiencies(sample) IS TRUE THEN RAISE EXCEPTION 'Invalid state accepted: %', sample; END IF;
  END LOOP;
  SELECT to_jsonb(r) INTO result FROM public.player_update_character('owner',own_id,'{"skill_proficiencies":{"stealth":2}}','states-v1') r;
  IF result->'skill_proficiencies' <> '{"stealth":2}' THEN RAISE EXCEPTION 'Expertise did not persist'; END IF;
  FOREACH sample IN ARRAY ARRAY['{}','{"stealth":true}','{"stealth":1}']::jsonb[] LOOP
    BEGIN
      PERFORM * FROM public.player_update_character('owner',own_id,jsonb_build_object('skill_proficiencies',sample));
      RAISE EXCEPTION 'Unversioned write accepted';
    EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  END LOOP;
  FOREACH skill IN ARRAY ARRAY['leader','invalid','other'] LOOP
    BEGIN
      PERFORM * FROM public.player_update_character(skill,own_id,'{"skill_proficiencies":{}}','states-v1');
      RAISE EXCEPTION 'Unauthorized write accepted';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  END LOOP;
  SELECT to_jsonb(r) INTO result FROM public.player_character('owner',own_id) r;
  IF result->'skill_proficiencies' <> '{"stealth":2}' THEN RAISE EXCEPTION 'Blocked write changed expertise'; END IF;
  SELECT to_jsonb(r) INTO result FROM public.leader_character('leader',own_id) r;
  IF result->'skill_proficiencies' <> '{"stealth":2}' THEN RAISE EXCEPTION 'Leader read lost expertise'; END IF;
END;
$$;
