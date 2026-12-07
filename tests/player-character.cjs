const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('public/characters.js', 'utf8').replaceAll('export ', '');
const row = { id: 'character-a', user_id: 'player-a', name: 'Test', level: 1,
  background: 'Učenec', story_background: 'Příběh postavy', inventory: '- Kniha\n- Lano', notes: '# Výuka\nPoznámky' };
function api(token = 'player-token') {
  const calls = [];
  const tableCalls = [];
  const db = {
    from(table) { tableCalls.push(table); throw new Error('Direct table access is forbidden'); },
    rpc(name, args) { calls.push({ name, args }); return Promise.resolve({ data: [{ ...row, ...args.p_patch }], error: null }); },
  };
  const context = vm.createContext({ db });
  vm.runInContext(`${source}`, context);
  return { calls, tableCalls,
    omitted: () => Promise.all([
      assert.rejects(vm.runInContext("loadCharacter(db, 'character-a')", context), /Chybí session token/),
      assert.rejects(vm.runInContext("updateCharacterField(db, 'character-a', 'name', 'New')", context), /Chybí session token/),
      assert.rejects(vm.runInContext("lowerCharacterHp(db, 'character-a', 5)", context), /Chybí session token/),
    ]),
    load: () => vm.runInContext(`loadCharacter(db, 'character-a', ${JSON.stringify(token)})`, context),
    update: (field = 'name', value = 'New') => vm.runInContext(`updateCharacterField(db, 'character-a', ${JSON.stringify(field)}, ${JSON.stringify(value)}, ${JSON.stringify(token)})`, context),
    lower: () => vm.runInContext(`lowerCharacterHp(db, 'character-a', 5, ${JSON.stringify(token)})`, context) };
}
(async () => {
  const client = api();
  assert.deepEqual(await client.load(), row);
  assert.equal(client.calls[0].name, 'player_character');
  assert.equal(client.calls[0].args.p_session_token, 'player-token');
  assert.equal(client.calls[0].args.p_character_id, 'character-a');
  await client.update();
  assert.deepEqual(Object.keys(client.calls[1].args).sort(), ['p_character_id', 'p_patch', 'p_session_token']);
  assert.equal(client.calls[1].name, 'player_update_character');
  assert.equal(client.calls[1].args.p_patch.name, 'New');
  await client.lower();
  assert.equal(client.calls[2].args.p_patch.max_hp, 5);
  for (const [field, value] of [['ac', 15], ['ac', null], ['ac_note', 'kožená zbroj + obratnost']]) {
    await client.update(field, value);
    assert.equal(client.calls.at(-1).name, 'player_update_character');
    assert.equal(client.calls.at(-1).args.p_session_token, 'player-token');
    assert.equal(client.calls.at(-1).args.p_patch[field], value);
  }
  // Transport contract only; normalization, types and limits are tested in SQL.
  for (const field of ['background', 'story_background', 'inventory', 'notes']) {
    for (const value of ['Text\n  s mezerami', '', null]) {
      const updated = await client.update(field, value);
      const call = client.calls.at(-1);
      assert.equal(call.name, 'player_update_character');
      assert.equal(call.args.p_session_token, 'player-token');
      assert.deepEqual(Object.keys(call.args.p_patch), [field]);
      assert.equal(call.args.p_patch[field], value);
      assert.deepEqual(updated, { ...row, [field]: value });
    }
  }
  const slotState = { current: { 1: 1 }, maximum: { 1: 2 }, manual_correction: {}, source: { class_code: 'wizard', level: 1 } };
  await client.update('spell_slot_state', slotState);
  assert.equal(JSON.stringify(client.calls.at(-1).args.p_patch), JSON.stringify({ spell_slot_state: slotState }));
  assert.equal(client.tableCalls.length, 0);
  const extended = [{ name: 'Rys', note: '', reminder: 'Text', counter: { max: 5, current: 2 } }];
  await client.update('features', extended);
  assert.deepEqual(JSON.parse(JSON.stringify(client.calls.at(-1).args)), {
    p_session_token: 'player-token', p_character_id: 'character-a', p_patch: { features: extended },
    p_skill_format: null, p_features_format: 'features-v1',
  });
  const failureCalls = [];
  const failureContext = vm.createContext({ console: { error() {} }, db: { rpc(name, args) {
    failureCalls.push({ name, args }); return Promise.resolve({ error: { code: '22023' }, data: null });
  } } });
  vm.runInContext(source, failureContext);
  await assert.rejects(vm.runInContext(`updateCharacterField(db, 'a', 'features', ${JSON.stringify(extended)}, 'token')`, failureContext));
  assert.equal(failureCalls.length, 1, 'no fallback or automatic retry');
  await assert.rejects(vm.runInContext("updateCharacterField(db, 'a', 'skill_proficiencies', {stealth:2}, 'token', 'states-v1')", failureContext));
  assert.equal(failureCalls[1].args.p_skill_format, 'states-v1');
  assert.equal(Object.hasOwn(failureCalls[1].args, 'p_features_format'), false);
  for (const token of [null, '']) {
    const noToken = api(token);
    await assert.rejects(noToken.load(), /Chybí session token/);
    await assert.rejects(noToken.update(), /Chybí session token/);
    await assert.rejects(noToken.lower(), /Chybí session token/);
    await noToken.omitted();
    assert.equal(noToken.calls.length, 0);
    assert.equal(noToken.tableCalls.length, 0);
  }
  console.log('PASS: read/update/lower use authorized RPCs; missing tokens reject before any RPC or table access');
})().catch(error => { console.error(error); process.exitCode = 1; });
