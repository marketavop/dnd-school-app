const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

(async () => {
  const source = fs.readFileSync('public/character-features.js', 'utf8');
  const { validFeature, validFeatures, isEmptyReminder, copyFeatures, patchFeature, createCounter, changeCounterCurrent, restoreCounter, resizeCounter } = await import(
    `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  const legacy = { name: '  Starý název\n', note: ' \nPoznámka\t' };
  const reminder = { ...legacy, reminder: ' text\n🌟 ' };
  const counter = { ...legacy, counter: { max: 5, current: 2 } };
  const both = { ...reminder, ...counter };
  for (const f of [legacy, reminder, counter, both, { name: '🌟'.repeat(100), note: '🌟'.repeat(2000), reminder: '🌟'.repeat(300) },
    ...[1, 100].flatMap(max => [0, max].map(current => ({ ...legacy, counter: { max, current } })))]) {
    assert.ok(validFeature(f));
    assert.deepEqual(copyFeatures([f]), [f]);
  }
  assert.ok(validFeatures([]));
  assert.ok(validFeatures(Array.from({ length: 100 }, () => legacy)));
  assert.ok(!validFeatures(Array.from({ length: 101 }, () => legacy)));
  assert.ok(!validFeatures(new Array(2)), 'sparse arrays cannot be silently filtered');
  const spaces = [9,10,11,12,13,32,160,5760,...Array.from({ length: 11 }, (_, i) => 8192+i),8232,8233,8239,8287,12288,65279];
  for (const s of ['', ...spaces.map(x => String.fromCodePoint(x)), String.fromCodePoint(...spaces)]) {
    assert.ok(isEmptyReminder(s));
    assert.deepEqual(copyFeatures([{ ...legacy, reminder: s }]), [legacy]);
  }
  assert.ok(!isEmptyReminder('\u200b'), 'zero-width space is not JS trim whitespace');
  for (const bad of [null, true, [], {}, { name: '', note: '' }, { name: ' \n', note: '' },
    { ...legacy, name: null }, { ...legacy, name: '🌟'.repeat(101) }, { ...legacy, note: '🌟'.repeat(2001) },
    ...[null, true, 1, [], {}, '🌟'.repeat(301), '\u00a0'.repeat(301)].map(reminder => ({ ...legacy, reminder })),
    ...[null, true, [], {}, { max: 2 }, { current: 0 }, { max: 2, current: 0, extra: 1 },
      { max: 0, current: 0 }, { max: 101, current: 0 }, { max: 1.5, current: 0 },
      { max: '2', current: 0 }, { max: true, current: 0 }, { max: 2, current: null },
      { max: 2, current: -1 }, { max: 2, current: 3 }, { max: 2, current: 0.5 },
      { max: 2, current: '1' }].map(counter => ({ ...legacy, counter })), { ...legacy, unknown: 1 }]) {
    assert.ok(!validFeature(bad), JSON.stringify(bad));
    assert.throws(() => copyFeatures([legacy, bad]));
  }
  const copy = copyFeatures([both]);
  copy[0].counter.current = 1;
  assert.equal(both.counter.current, 2);
  assert.deepEqual(patchFeature(both, { note: 'Nová' }), { ...both, note: 'Nová' });
  assert.deepEqual(patchFeature(both, { name: 'Nový' }), { ...both, name: 'Nový' });
  for (const max of [1, 5, 100]) assert.deepEqual(createCounter(max), { max, current: max });
  for (const [initial, delta, expected] of [
    [{max:5,current:3}, -1, 2], [{max:5,current:0}, -1, 0],
    [{max:5,current:3}, 1, 4], [{max:5,current:5}, 1, 5],
  ]) {
    const before = { ...initial };
    assert.deepEqual(changeCounterCurrent(initial, delta), { max: initial.max, current: expected });
    assert.deepEqual(initial, before);
  }
  for (const current of [0, 3, 5]) assert.deepEqual(restoreCounter({max:5,current}), {max:5,current:5});
  for (const [current, oldMax, max, expected] of [[3,5,10,8],[8,10,5,3],[2,10,5,0],[5,5,10,10],[0,5,10,5],[3,5,5,3]]) {
    const initial = { max: oldMax, current };
    assert.deepEqual(resizeCounter(initial,max), {max,current:expected});
    assert.deepEqual(initial, {max:oldMax,current});
  }
  for (const invalid of [0,101,-1,1.5,'5','',null,true,NaN,Infinity]) {
    assert.throws(() => createCounter(invalid));
    assert.throws(() => resizeCounter({max:5,current:2}, invalid));
  }
  for (const invalid of [null, {}, {max:5,current:-1}, {max:5,current:6}, {max:5,current:1.5}]) {
    assert.throws(() => changeCounterCurrent(invalid, -1));
    assert.throws(() => restoreCounter(invalid));
    assert.throws(() => resizeCounter(invalid, 10));
  }
  for (const invalid of [0,2,-2,.5,'1',null]) assert.throws(() => changeCounterCurrent({max:5,current:2},invalid));
  const changedCounter = patchFeature(both, {counter:resizeCounter(both.counter,10)});
  assert.deepEqual(changedCounter, {...both,counter:{max:10,current:7}});
  assert.equal(both.counter.current,2);

  // Execute the panel renderer with its real shared data functions.
  const panel = fs.readFileSync('public/game-panel.js', 'utf8');
  const renderer = panel.slice(panel.indexOf('function featureList('), panel.indexOf('function setupInventoryItems('));
  const node = () => ({ children: [], textContent: '', attributes: {}, append(...items) { this.children.push(...items); }, replaceChildren() { this.children = []; this.textContent = ''; }, setAttribute(key, value) { this.attributes[key] = value; } });
  const list = node();
  const context = vm.createContext({ $: () => list, document: { createElement: node } });
  vm.runInContext(source.replaceAll('export function', 'function') + '\n' + renderer, context);
  context.character = { features: [both] };
  vm.runInContext('renderFeatures(character)', context);
  assert.equal(list.children[0].children[0].textContent, both.name);
  assert.equal(list.children[0].children[1].textContent, both.note);
  assert.equal(list.children[0].children[2].children[1].textContent, both.reminder);
  assert.equal(list.children[0].children[3].children[0].textContent, '2/5');
  assert.equal(list.children[0].children[3].children.length, 1, 'read-only rendering has no actions');
  context.character = { features: [legacy, { name: 'invalid' }] };
  vm.runInContext('renderFeatures(character)', context);
  assert.match(list.textContent, /Neplatná/);
  assert.equal(list.children.length, 0);
  // Source regression only: this does not execute PostgreSQL or prove deployed grants.
  const migration = fs.readFileSync('supabase/migrations/20261201120000_character_feature_extensions.sql', 'utf8').replace(/\r\n/g, '\n');
  const previous = fs.readFileSync('supabase/migrations/20261126120000_skill_expertise_states.sql', 'utf8').replace(/\r\n/g, '\n');
  const writer = text => text.slice(text.indexOf('CREATE OR REPLACE FUNCTION public.player_update_character('), text.indexOf('\nCREATE OR REPLACE FUNCTION public.player_update_character(', text.indexOf('CREATE OR REPLACE FUNCTION public.player_update_character(') + 1));
  const oldWriter = writer(previous), newWriter = writer(migration);
  const outsideFeatures = text => text.slice(text.indexOf('BEGIN\n'), text.indexOf("  IF key = 'features' THEN")) + text.slice(text.indexOf('  UPDATE public.characters'));
  assert.equal(outsideFeatures(newWriter).trimEnd(), outsideFeatures(oldWriter).trimEnd(), 'all other authoritative writer logic is unchanged');
  assert.equal(newWriter.slice(newWriter.indexOf('RETURNS TABLE'), newWriter.indexOf('LANGUAGE plpgsql')),
    oldWriter.slice(oldWriter.indexOf('RETURNS TABLE'), oldWriter.indexOf('LANGUAGE plpgsql')));
  assert.equal((migration.match(/LANGUAGE plpgsql/g) || []).length, 1, 'one authoritative writer');
  assert.equal((migration.match(/LANGUAGE sql SECURITY DEFINER SET search_path = ''/g) || []).length, 2);
  assert.match(migration, /p_patch, p_skill_format, NULL::text\)/);
  assert.match(migration, /p_patch, NULL::text, NULL::text\)/);
  assert.match(migration, /p_features_format IS DISTINCT FROM 'features-v1'/);
  assert.doesNotMatch(migration, /\bDEFAULT\b|ALTER TABLE|CREATE TABLE|CREATE ROLE/);
  const sqlSpaces = migration.match(/U&'([^']+)'/)[1].split('\\').filter(Boolean).map(hex => parseInt(hex,16));
  assert.deepEqual(sqlSpaces, spaces, 'SQL and JS reminder whitespace sets match exactly');
  for (const signature of ['text, uuid, jsonb', 'text, uuid, jsonb, text', 'text, uuid, jsonb, text, text']) {
    assert.ok(migration.slice(migration.indexOf('REVOKE ALL ON FUNCTION')).includes(`public.player_update_character(${signature})`));
    assert.ok(migration.slice(migration.indexOf('GRANT EXECUTE ON FUNCTION')).includes(`public.player_update_character(${signature})`));
  }
  console.log('PASS: feature contract, Unicode normalization, copying, preservation and panel renderer');
  console.log('PASS: SQL source consistency only (writer preservation, wrappers, signatures, grants and whitespace); DB NOT RUN');
})().catch(error => { console.error(error); process.exitCode = 1; });
