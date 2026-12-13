const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const shared = fs.readFileSync('public/character-features.js', 'utf8').replaceAll('export function', 'function');
const panelSource = fs.readFileSync('public/game-panel.js', 'utf8');
const controller = panelSource.slice(panelSource.indexOf('function featureList('), panelSource.indexOf('function setupInventoryItems('));
const clone = value => JSON.parse(JSON.stringify(value));
const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};
function node(tagName = '') {
  return {
    tagName: tagName.toUpperCase(), children: [], textContent: '', value: '', disabled: false, hidden: false, open: true, dataset: {}, attributes: {},
    append(...items) { this.children.push(...items); },
    replaceChildren(...items) { this.children = items; this.textContent = ''; },
    setAttribute(key, value) { this.attributes[key] = value; },
    getAttribute(key) { return this.attributes[key]; },
    addEventListener(type, handler) { this.handlers ??= {}; this.handlers[type] = handler; },
    click() { return this.handlers?.click?.(); },
    input(value) { this.value = value; return this.handlers?.input?.(); },
    focus() { this.document.activeElement = this; },
  };
}
function harness(initial, { role = 'player', visible = true } = {}) {
  const document = { body: {}, activeElement: null };
  document.activeElement = document.body;
  document.createElement = tag => { const element = node(tag); element.document = document; return element; };
  const elements = Object.fromEntries(['game-features', 'game-features-list', 'game-features-status', 'game-reminders', 'game-reminders-list', 'game-reminders-count', 'overview-panel'].map(id => [id, document.createElement()]));
  elements['game-features'].hidden = !visible;
  elements['game-reminders'].hidden = true;
  const panel = document.createElement();
  let server = clone(initial);
  let nextWrite = null;
  let nextRead = null;
  const writes = [];
  const reads = [];
  const character = { id: 'my-character', features: clone(initial), current_hp: 8, spell_slot_state: { source: 'original' }, inventory: ['lano'] };
  const updateCharacterField = async (db, id, field, value, token) => {
    assert.equal(id, character.id);
    assert.equal(field, 'features');
    assert.equal(token, 'session');
    writes.push(clone(value));
    if (nextWrite) {
      const wait = nextWrite;
      nextWrite = null;
      return wait.promise;
    }
    server = clone(value);
    return { features: clone(server), current_hp: 0, spell_slot_state: { source: 'stale' }, inventory: [] };
  };
  const loadCharacter = async (db, id, token) => {
    assert.equal(id, character.id);
    assert.equal(token, 'session');
    reads.push(true);
    if (nextRead) {
      const wait = nextRead;
      nextRead = null;
      return wait.promise;
    }
    return { features: clone(server) };
  };
  function findId(root, id) { if (root.id === id) return root; for (const child of root.children) { const found = findId(child, id); if (found) return found; } return null; }
  const $ = id => elements[id] ?? findId(elements['game-features-list'], id);
  const context = vm.createContext({ document, $, panel, gameUser: { role, session_token: 'session' }, loadCharacter, updateCharacterField });
  vm.runInContext(shared + '\n' + controller, context);
  if (visible) vm.runInContext('setupFeatures(db, character)', Object.assign(context, { db: {}, character }));
  function row(index) { return elements['game-features-list'].children.filter(item => item.className === 'game-feature')
    .find(item => item.children[0].textContent === character.features[index]?.name); }
  function control(index, action) { return row(index).children.find(item => item.className === 'game-feature-counter')?.children.find(item => item.className === `game-feature-counter-${action}`); }
  function value(index) { return row(index).children.find(item => item.className === 'game-feature-counter')?.children[0].textContent; }
  function edit(index) { return row(index).children.find(item => item.className === 'game-feature-reminder-edit'); }
  function input() { return $('game-feature-reminder-input'); }
  function form(index) { return row(index).children.find(item => item.className === 'game-feature-reminder-form'); }
  function action(index, label) { return form(index)?.children.find(item => item.className === 'game-feature-reminder-actions')?.children.find(item => item.textContent === label); }
  return { context, character, elements, panel, document, writes, reads, row, control, value, edit, input, form, action,
    setServer(value) { server = clone(value); },
    writeWait(wait) { nextWrite = wait; },
    readWait(wait) { nextRead = wait; },
  };
}

(async () => {
  const original = [
    { name: '<img src=x>', note: 'První\npoznámka', reminder: 'Nezobrazovat zde', counter: { max: 5, current: 5 } },
    { name: 'Bez počítadla', note: 'Jen text' },
    { name: 'Druhá', note: '', counter: { max: 1, current: 0 } },
  ];
  const h = harness(original);
  assert.deepEqual(h.elements['game-features-list'].children.map(row => row.children[0].textContent), [original[0].name, original[2].name, original[1].name]);
  assert.equal(h.row(0).children[1].textContent, original[0].note);
  assert.equal(h.row(0).children[0].children.length, 0, 'names are text, not HTML');
  assert.equal(h.value(0), '5/5');
  assert.equal(h.value(2), '0/1');
  assert.equal(h.control(1, 'minus'), undefined);
  assert.equal(h.row(1).children.filter(item => item.tagName === 'P').length, 1);
  assert.equal(h.row(0).children.find(item => item.className === 'game-feature-reminder').children[1].textContent, 'Nezobrazovat zde');
  assert.equal(h.control(0, 'minus').attributes['aria-label'], 'Odečíst bod: <img src=x>');
  assert.equal(h.control(0, 'plus').disabled, true);
  assert.equal(h.control(2, 'minus').disabled, true);
  assert.equal(h.control(2, 'restore').disabled, false);
  assert.equal(h.control(0, 'minus').type, 'button');
  assert.equal(h.row(0).children.filter(item => item.tagName === 'INPUT').length, 0);
  assert.equal(h.elements['game-reminders'].hidden, false);
  assert.equal(h.elements['game-reminders'].open, true);
  assert.equal(h.elements['game-reminders-count'].textContent, '1');
  assert.equal(h.elements['game-reminders-list'].children[0].children[0].textContent, original[0].name);
  assert.equal(h.elements['game-reminders-list'].children[0].children[1].textContent, original[0].reminder);
  assert.equal(h.elements['game-reminders-list'].children[0].children.length, 2, 'overview is read-only');
  assert.equal(h.edit(0).textContent, 'Upravit připomínku');
  assert.equal(h.edit(1).textContent, 'Přidat připomínku');

  const mixed = [
    { name: 'Bez první', note: 'První', reminder: 'Připomenout první' },
    { name: 'S první', note: 'Druhá', reminder: 'Připomenout druhou', counter: { max: 5, current: 5 } },
    { name: 'Bez druhá', note: 'Třetí' },
    { name: 'S vyčerpaná', note: 'Čtvrtá', reminder: 'Připomenout čtvrtou', counter: { max: 3, current: 0 } },
    { name: 'S třetí', note: 'Pátá', counter: { max: 4, current: 2 } },
    { name: 'Bez třetí', note: 'Šestá' },
  ];
  const priority = harness(mixed);
  const displayNames = () => priority.elements['game-features-list'].children
    .filter(item => item.className === 'game-feature').map(item => item.children[0].textContent);
  assert.deepEqual(displayNames(), ['S první', 'S vyčerpaná', 'S třetí', 'Bez první', 'Bez druhá', 'Bez třetí']);
  assert.deepEqual(priority.character.features.map(feature => feature.name), mixed.map(feature => feature.name));
  assert.deepEqual(priority.elements['game-reminders-list'].children.map(item => item.children[0].textContent),
    ['Bez první', 'S první', 'S vyčerpaná'], 'Nezapomeň! keeps stored order');
  await priority.control(1, 'minus').click();
  assert.equal(priority.writes[0][1].counter.current, 4, 'first visual row writes original index 1');
  assert.deepEqual(priority.writes[0].filter((feature, index) => index !== 1), mixed.filter((feature, index) => index !== 1));
  await priority.control(3, 'restore').click();
  assert.equal(priority.writes[1][3].counter.current, 3, 'depleted counter remains in the priority group');
  await priority.control(4, 'plus').click();
  assert.equal(priority.writes[2][4].counter.current, 3);
  assert.deepEqual(displayNames(), ['S první', 'S vyčerpaná', 'S třetí', 'Bez první', 'Bez druhá', 'Bez třetí']);
  await priority.edit(0).click();
  priority.input().input('Změněná připomínka bez počítadla');
  await priority.action(0, 'Uložit připomínku').click();
  assert.equal(priority.writes[3][0].reminder, 'Změněná připomínka bez počítadla',
    'fourth visual row edits original index 0');
  assert.equal(priority.writes[3][1].counter.current, 4);
  assert.equal(priority.writes[3][3].counter.current, 3);
  assert.deepEqual(priority.character.features.map(feature => feature.name), mixed.map(feature => feature.name));
  assert.deepEqual(priority.elements['game-reminders-list'].children.map(item => item.children[0].textContent),
    ['Bez první', 'S první', 'S vyčerpaná']);
  await priority.edit(5).click();
  priority.input().input('Rozepsaná šestá');
  await priority.control(1, 'minus').click();
  assert.equal(priority.input().value, 'Rozepsaná šestá');
  await priority.action(5, 'Uložit připomínku').click();
  assert.equal(priority.writes.at(-1)[5].reminder, 'Rozepsaná šestá');
  assert.equal(priority.writes.at(-1)[1].counter.current, 3);
  assert.deepEqual(priority.character.features.map(feature => feature.name), mixed.map(feature => feature.name));
  const onlyPlain = harness(mixed.filter(feature => !feature.counter));
  assert.deepEqual(onlyPlain.elements['game-features-list'].children.map(item => item.children[0].textContent),
    ['Bez první', 'Bez druhá', 'Bez třetí']);
  const onlyCounters = harness(mixed.filter(feature => feature.counter));
  assert.deepEqual(onlyCounters.elements['game-features-list'].children.map(item => item.children[0].textContent),
    ['S první', 'S vyčerpaná', 'S třetí']);

  await h.control(0, 'plus').click();
  assert.equal(h.writes.length, 0, 'disabled direct invocation does not write');
  await h.control(0, 'minus').click();
  assert.equal(h.value(0), '4/5');
  assert.equal(h.document.activeElement, h.control(0, 'minus'), 'focus returns to the replacement control while panel is open');
  assert.deepEqual(h.writes[0], [{ ...original[0], counter: { max: 5, current: 4 } }, original[1], original[2]]);
  assert.equal(h.character.current_hp, 8);
  assert.deepEqual(h.character.spell_slot_state, { source: 'original' });
  assert.deepEqual(h.character.inventory, ['lano']);
  await h.control(0, 'plus').click();
  assert.equal(h.value(0), '5/5');
  await h.control(0, 'minus').click();
  await h.control(0, 'restore').click();
  assert.equal(h.value(0), '5/5');
  await h.control(0, 'restore').click();
  assert.equal(h.writes.length, 4, 'restore at max does not write');
  await h.control(2, 'restore').click();
  assert.equal(h.value(2), '1/1');
  await h.control(2, 'minus').click();
  assert.equal(h.value(2), '0/1');
  await h.control(2, 'minus').click();
  assert.equal(h.writes.length, 6, 'minus at zero does not write');
  assert.equal(h.writes.at(-1)[0].counter.current, 5, 'other counters remain unchanged');

  // A: an open reminder draft survives counter spending and preserves the confirmed count on save.
  const combined = harness(original);
  await combined.edit(0).click();
  assert.equal(combined.input().value, original[0].reminder);
  assert.equal(combined.form(0).children[0].textContent, 'Moje připomínka');
  assert.equal(combined.input().placeholder, 'Co si chci při hraní připomenout?');
  assert.equal(combined.form(0).children[2].textContent, 'Prázdný text připomínku odstraní.');
  combined.input().input('  Nová <b>věta</b>\n🌟  ');
  assert.equal(combined.elements['game-reminders-list'].children[0].children[1].textContent, original[0].reminder, 'draft is not confirmed');
  assert.equal(combined.edit(1).disabled, true, 'another editor cannot discard the draft');
  await combined.edit(1).click();
  assert.equal(combined.input().value, '  Nová <b>věta</b>\n🌟  ');
  await combined.control(0, 'minus').click();
  assert.equal(combined.value(0), '4/5');
  assert.equal(combined.input().value, '  Nová <b>věta</b>\n🌟  ');
  assert.equal(combined.elements['game-reminders-list'].children[0].children[1].textContent, original[0].reminder);
  await combined.action(0, 'Uložit připomínku').click();
  assert.equal(combined.writes.at(-1)[0].counter.current, 4);
  assert.equal(combined.writes.at(-1)[0].reminder, '  Nová <b>věta</b>\n🌟  ');
  assert.equal(combined.writes.at(-1)[0].note, original[0].note);
  assert.deepEqual(combined.writes.at(-1).slice(1), original.slice(1));
  assert.equal(combined.value(0), '4/5');
  assert.equal(combined.row(0).children.find(item => item.className === 'game-feature-reminder').children[1].textContent, '  Nová <b>věta</b>\n🌟  ');
  assert.equal(combined.elements['game-reminders-list'].children[0].children[1].textContent, '  Nová <b>věta</b>\n🌟  ');
  assert.equal(combined.row(0).children.some(item => item.tagName === 'B'), false, 'HTML remains literal text');
  combined.elements['game-reminders'].open = false;
  await combined.control(0, 'plus').click();
  assert.equal(combined.elements['game-reminders'].open, false, 'plus preserves manual collapse');
  assert.equal(combined.writes.at(-1)[0].reminder, '  Nová <b>věta</b>\n🌟  ');
  await combined.control(0, 'minus').click();
  await combined.control(0, 'restore').click();
  assert.equal(combined.writes.at(-1)[0].reminder, '  Nová <b>věta</b>\n🌟  ');

  // B/C: create and remove reminders, including a feature without a counter.
  const simple = harness([{ name: 'Jedna', note: 'Pouhá poznámka' }, { name: 'Dvě', note: '', reminder: 'Druhá' }]);
  assert.equal(simple.elements['game-reminders-count'].textContent, '1');
  await simple.edit(0).click();
  assert.equal(simple.input().value, '');
  simple.input().input('První');
  await simple.action(0, 'Uložit připomínku').click();
  assert.equal(simple.elements['game-reminders-count'].textContent, '2');
  assert.deepEqual(simple.elements['game-reminders-list'].children.map(item => item.children[0].textContent), ['Jedna', 'Dvě']);
  assert.deepEqual(simple.elements['game-reminders-list'].children.map(item => item.children[1].textContent), ['První', 'Druhá']);
  assert.deepEqual(simple.writes[0][0], { name: 'Jedna', note: 'Pouhá poznámka', reminder: 'První' });
  await simple.edit(0).click();
  simple.input().input('');
  await simple.action(0, 'Uložit připomínku').click();
  assert.equal(Object.hasOwn(simple.writes.at(-1)[0], 'reminder'), false);
  assert.equal(simple.elements['game-reminders-count'].textContent, '1');
  await simple.edit(1).click();
  simple.input().input('\u00a0\u2003\n');
  await simple.action(1, 'Uložit připomínku').click();
  assert.equal(Object.hasOwn(simple.writes.at(-1)[1], 'reminder'), false);
  assert.equal(simple.elements['game-reminders'].hidden, true, 'last removal hides the entire overview');
  assert.equal(simple.elements['game-reminders-list'].children.length, 0);
  await simple.edit(0).click();
  simple.input().input('Návrh');
  await simple.action(0, 'Zrušit').click();
  assert.equal(simple.writes.length, 3, 'cancel never writes');
  assert.equal(simple.input(), null);
  assert.equal(simple.elements['game-reminders'].hidden, true);

  const firstReminder = harness([{ name: 'Bez', note: 'Poznámka' }]);
  assert.equal(firstReminder.elements['game-reminders'].hidden, true);
  await firstReminder.edit(0).click();
  firstReminder.input().input('Nově');
  assert.equal(firstReminder.elements['game-reminders'].hidden, true);
  await firstReminder.action(0, 'Uložit připomínku').click();
  assert.equal(firstReminder.elements['game-reminders'].hidden, false);
  assert.equal(firstReminder.elements['game-reminders-count'].textContent, '1');

  const lengths = harness([{ name: 'Délka', note: '', counter: { max: 5, current: 2 } }]);
  await lengths.edit(0).click();
  lengths.input().input('🌟'.repeat(300));
  assert.equal(lengths.form(0).children[3].textContent, '300/300');
  lengths.input().input('🌟'.repeat(301));
  assert.equal(lengths.form(0).children[3].textContent, '301/300');
  await lengths.action(0, 'Uložit připomínku').click();
  assert.equal(lengths.writes.length, 0);
  assert.equal(lengths.input().value, '🌟'.repeat(301));
  assert.equal(lengths.elements['game-features-status'].textContent, 'Připomínka může mít nejvýše 300 znaků.');
  lengths.input().input('\u00a0'.repeat(301));
  await lengths.action(0, 'Uložit připomínku').click();
  assert.equal(lengths.writes.length, 0, 'limit applies before whitespace normalization');
  lengths.input().input('🌟'.repeat(300));
  await lengths.action(0, 'Uložit připomínku').click();
  assert.equal(lengths.writes.length, 1);
  assert.equal(lengths.writes[0][0].counter.current, 2);

  const removedWithCounter = harness([{ name: 'Smazat text', note: '', reminder: 'Původní', counter: { max: 5, current: 3 } }]);
  await removedWithCounter.edit(0).click();
  removedWithCounter.input().input('  ');
  await removedWithCounter.action(0, 'Uložit připomínku').click();
  assert.deepEqual(removedWithCounter.writes[0][0], { name: 'Smazat text', note: '', counter: { max: 5, current: 3 } });
  assert.equal(removedWithCounter.value(0), '3/5');
  assert.equal(removedWithCounter.elements['game-reminders'].hidden, true);

  const reminderPending = harness(original);
  await reminderPending.edit(0).click();
  reminderPending.input().input('Rozpracovaná');
  const reminderWait = deferred();
  reminderPending.writeWait(reminderWait);
  const reminderSave = reminderPending.action(0, 'Uložit připomínku').click();
  assert.equal(reminderPending.writes.length, 1);
  assert.equal(reminderPending.input().value, 'Rozpracovaná');
  assert.equal(reminderPending.input().disabled, true);
  assert.equal(reminderPending.control(2, 'restore').disabled, true);
  await reminderPending.control(2, 'restore').click();
  await reminderPending.action(0, 'Uložit připomínku').click();
  assert.equal(reminderPending.writes.length, 1, 'reminder and counter use one lock');
  reminderPending.panel.hidden = true;
  reminderPending.elements['overview-panel'].hidden = true;
  const serverReminder = clone(reminderPending.writes[0]);
  serverReminder[0].reminder = 'Serverem potvrzeno';
  reminderWait.resolve({ features: serverReminder, current_hp: 0, inventory: [] });
  await reminderSave;
  assert.equal(reminderPending.elements['game-reminders-list'].children[0].children[1].textContent, 'Serverem potvrzeno');
  assert.equal(reminderPending.character.current_hp, 8);
  assert.deepEqual(reminderPending.character.inventory, ['lano']);
  reminderPending.panel.hidden = false;
  reminderPending.elements['overview-panel'].hidden = false;
  assert.equal(reminderPending.input(), null);
  await reminderPending.control(0, 'minus').click();
  assert.equal(reminderPending.writes[1][0].reminder, 'Serverem potvrzeno', 'later counter action uses confirmed reminder');

  // Execute the actual HP and spell-slot handlers: their late row snapshots must not replace newer features.
  const other = harness(original);
  const hpWait = deferred();
  const hpNodes = Object.fromEntries(['compact-current-hp', 'compact-max-hp', 'compact-hp-minus', 'compact-hp-plus', 'compact-hp-hint'].map(id => [id, node()]));
  const hpDelta = node();
  hpDelta.value = '1';
  hpDelta.validity = { badInput: false };
  const hpError = node();
  const hpContext = vm.createContext({
    $: id => hpNodes[id], delta: hpDelta, error: hpError, status: node(), character: other.character,
    gameUser: { session_token: 'session' }, db: {}, validHpDelta: () => true,
    adjustedHp: (character, direction, value) => character.current_hp + direction * Number(value),
    updateCharacterField: async (db, id, field) => { assert.equal(field, 'current_hp'); return hpWait.promise; },
  });
  const hpStart = panelSource.indexOf('    function renderHp() {');
  const hpEnd = panelSource.indexOf("    $('compact-hp-minus').addEventListener", hpStart);
  assert.ok(hpStart > 0 && hpEnd > hpStart);
  vm.runInContext('let busy = false;\n' + panelSource.slice(hpStart, hpEnd), hpContext);
  const hpPending = vm.runInContext('changeHp(-1)', hpContext);
  await other.edit(0).click();
  other.input().input('Mezitím potvrzeno');
  await other.action(0, 'Uložit připomínku').click();
  hpWait.resolve({ current_hp: 7, features: clone(original) });
  await hpPending;
  assert.equal(other.character.current_hp, 7);
  assert.equal(other.character.features[0].reminder, 'Mezitím potvrzeno', 'late HP response cannot replace features');

  other.character.spell_slot_state = { slots: [{ maximum: 2, current: 1 }] };
  other.character.spells = [
    { english_name: 'Magic Missile', czech_name: 'Magická střela', level: 1, catalog_id: 'magic-missile', note: 'Moje poznámka' },
    { english_name: 'Light', czech_name: 'Světlo', level: 0, note: 'Ruční kouzlo' },
    { english_name: 'Missing', czech_name: 'Chybí', level: 1, catalog_id: 'missing-entry' },
  ];
  const slotWait = deferred();
  const spellNodes = Object.fromEntries([
    'game-spells', 'game-spells-restore', 'game-spells-status', 'game-spell-rules', 'game-spell-rules-close',
    'game-spell-rules-title', 'game-spell-rules-content', 'game-spell-rules-status', 'game-spell-guide', 'game-spell-guide-content', 'game-spell-guide-back',
  ].map(id => [id, node()]));
  const dialog = spellNodes['game-spell-rules'];
  dialog.open = false;
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; dialog.handlers.close(); };
  let catalogOffline = true;
  let slotWrites = 0;
  let spellGroups;
  let spellChange;
  const spellDocument = { activeElement: null, createTextNode: text => ({ textContent: text }) };
  spellDocument.createElement = tag => Object.assign(node(tag), { document: spellDocument });
  for (const element of Object.values(spellNodes)) element.document = spellDocument;
  const spellContext = vm.createContext({
    $: id => spellNodes[id], document: spellDocument, character: other.character,
    async fetch(url) {
      assert.equal(url, './spell-catalog.json');
      if (catalogOffline) throw new Error('offline');
      return { ok: true, json: async () => JSON.parse(fs.readFileSync('public/spell-catalog.json', 'utf8')) };
    },
    gameUser: { session_token: 'session' }, db: {},
    spellSlotStateFromRecord: character => character.spell_slot_state ?? { slots: [{ maximum: 2, current: 1 }] },
    restoreAllSpellSlots: state => state, serializeSpellSlotState: state => state,
    renderSpellGroups: (list, character, state, groups, options) => { spellGroups = groups; spellChange = options.onChange; },
    updateCharacterField: async (db, id, field) => { assert.equal(field, 'spell_slot_state'); slotWrites++; return slotWait.promise; },
  });
  const spellStart = panelSource.indexOf('function setupSpells(');
  const spellEnd = panelSource.indexOf('let openPanel = null;', spellStart);
  assert.ok(spellStart > 0 && spellEnd > spellStart);
  const cardModule = fs.readFileSync('public/spell-catalog-card.js', 'utf8').replaceAll('export function', 'function');
  const guideModule = fs.readFileSync('public/spell-card-guide.js', 'utf8').replaceAll('export function', 'function');
  vm.runInContext(guideModule + '\n' + cardModule + '\n' + panelSource.slice(spellStart, spellEnd) + '\nsetupSpells(db, character);', spellContext);
  const [missile, missing] = spellGroups.get(1);
  const [toggle, note, rules] = missile.children;
  assert.equal(rules.textContent, 'Pravidla');
  assert.equal(spellGroups.get(0)[0].children.length, 2);
  toggle.click();
  await rules.click();
  assert.match(spellNodes['game-spell-rules-status'].textContent, /nepodařilo načíst/);
  spellNodes['game-spell-rules-close'].click();
  assert.equal(spellDocument.activeElement, rules);
  catalogOffline = false;
  await rules.click();
  assert.equal(spellNodes['game-spell-rules-title'].textContent, 'Magic Missile (Magická střela)');
  const help = spellNodes['game-spell-rules-content'].children.find(child => child.className === 'spell-card-guide-open');
  const cardChildren = [...spellNodes['game-spell-rules-content'].children];
  help.click();
  assert.equal(spellNodes['game-spell-guide'].hidden, false);
  assert.equal(spellNodes['game-spell-rules-content'].hidden, true);
  assert.equal((spellNodes['game-spell-guide-content'].innerHTML.match(/<details>/g) || []).length, 13);
  assert.ok(!spellNodes['game-spell-guide-content'].innerHTML.includes('<details open'));
  spellNodes['game-spell-guide-back'].click();
  assert.equal(spellDocument.activeElement, help);
  assert.deepEqual(spellNodes['game-spell-rules-content'].children, cardChildren);
  help.click();
  let prevented = false;
  dialog.handlers.cancel({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(dialog.open, true);
  assert.equal(spellNodes['game-spell-guide'].hidden, true);
  help.click();
  spellNodes['game-spell-rules-close'].click();
  assert.equal(dialog.open, true);
  assert.equal(spellDocument.activeElement, help);
  dialog.close();
  assert.equal(spellDocument.activeElement, rules);
  assert.equal(note.hidden, false);
  assert.equal(note.textContent, 'Moje poznámka');
  await missing.children.at(-1).click();
  assert.match(spellNodes['game-spell-rules-status'].textContent, /v katalogu chybí/);
  dialog.close();
  assert.equal(other.character.spell_slot_state.slots[0].current, 1);
  assert.equal(slotWrites, 0);
  const slotPending = spellChange({ slots: [{ maximum: 2, current: 0 }] });
  await other.edit(0).click();
  other.input().input('Ještě novější');
  await other.action(0, 'Uložit připomínku').click();
  slotWait.resolve({ spell_slot_state: { slots: [{ maximum: 2, current: 0 }] }, features: clone(original) });
  await slotPending;
  assert.equal(other.character.features[0].reminder, 'Ještě novější', 'late slot response cannot replace features');

  const noCounterError = harness([{ name: 'Jen text', note: '', reminder: 'Potvrzeno' }]);
  await noCounterError.edit(0).click();
  noCounterError.input().input('Návrh po chybě');
  const badWrite = deferred();
  noCounterError.writeWait(badWrite);
  const badSave = noCounterError.action(0, 'Uložit připomínku').click();
  badWrite.reject(new Error('lost response'));
  await badSave;
  assert.equal(noCounterError.input().value, 'Návrh po chybě');
  assert.equal(noCounterError.elements['game-reminders-list'].children[0].children[1].textContent, 'Potvrzeno');
  assert.equal(noCounterError.writes.length, 1);
  await noCounterError.action(0, 'Uložit připomínku').click();
  assert.equal(noCounterError.reads.length, 1, 'save without counters can refresh');
  assert.equal(noCounterError.writes.length, 1, 'refresh does not replay a reminder write');
  assert.equal(noCounterError.input().value, 'Návrh po chybě');
  await noCounterError.action(0, 'Uložit připomínku').click();
  assert.equal(noCounterError.writes.length, 2);
  assert.equal(noCounterError.writes[1][0].reminder, 'Návrh po chybě');

  const changedList = harness([{ name: 'Původní', note: '', reminder: 'Staré' }]);
  await changedList.edit(0).click();
  changedList.input().input('Rozepsáno');
  const lostReminder = deferred();
  changedList.writeWait(lostReminder);
  const lostSave = changedList.action(0, 'Uložit připomínku').click();
  lostReminder.reject(new Error('lost'));
  await lostSave;
  const staleSave = changedList.action(0, 'Uložit připomínku');
  changedList.setServer([{ name: 'Předřazená', note: '' }, { name: 'Původní', note: '', reminder: 'Staré' }]);
  await changedList.action(0, 'Uložit připomínku').click();
  assert.equal(changedList.writes.length, 1);
  assert.equal(changedList.input(), null, 'changed list requires conscious reselection');
  assert.match(changedList.elements['game-features-status'].textContent, /znovu vědomě vyber/);
  await staleSave.click();
  assert.equal(changedList.writes.length, 1, 'stale save control cannot write after refresh');
  assert.equal(changedList.edit(0).textContent, 'Vybrat pro připomínku');
  await changedList.edit(1).click();
  assert.equal(changedList.input().value, 'Rozepsáno');
  await changedList.action(1, 'Uložit připomínku').click();
  assert.equal(changedList.writes[1][0].name, 'Předřazená');
  assert.equal(changedList.writes[1][1].reminder, 'Rozepsáno');

  const emptyAfterRefresh = harness([{ name: 'Zmizí', note: '' }]);
  await emptyAfterRefresh.edit(0).click();
  emptyAfterRefresh.input().input('Zachovaný návrh');
  const lostEmpty = deferred();
  emptyAfterRefresh.writeWait(lostEmpty);
  const emptySave = emptyAfterRefresh.action(0, 'Uložit připomínku').click();
  lostEmpty.reject(new Error('lost'));
  await emptySave;
  emptyAfterRefresh.setServer([]);
  await emptyAfterRefresh.action(0, 'Uložit připomínku').click();
  const reselectNotice = emptyAfterRefresh.elements['game-features-list'].children[0];
  assert.equal(reselectNotice.className, 'game-feature-reminder-reselect');
  assert.equal(emptyAfterRefresh.writes.length, 1);
  await reselectNotice.children[1].click();
  assert.equal(emptyAfterRefresh.elements['game-features-list'].textContent, 'Zatím nemáš zapsané žádné schopnosti.');
  assert.equal(emptyAfterRefresh.writes.length, 1);

  const readFailure = harness([{ name: 'Bez počítadla', note: '' }]);
  await readFailure.edit(0).click();
  readFailure.input().input('Návrh');
  const lostWrite = deferred();
  readFailure.writeWait(lostWrite);
  const saveFailure = readFailure.action(0, 'Uložit připomínku').click();
  lostWrite.reject(new Error('lost'));
  await saveFailure;
  const unavailable = deferred();
  readFailure.readWait(unavailable);
  const retryClick = readFailure.action(0, 'Uložit připomínku').click();
  unavailable.reject(new Error('offline'));
  await retryClick;
  assert.equal(readFailure.writes.length, 1);
  assert.equal(readFailure.input().value, 'Návrh');
  await readFailure.action(0, 'Uložit připomínku').click();
  assert.equal(readFailure.reads.length, 2);
  assert.equal(readFailure.writes.length, 1);

  const draftLifecycle = harness(original);
  await draftLifecycle.edit(0).click();
  draftLifecycle.input().input('Zůstává');
  draftLifecycle.panel.hidden = true;
  draftLifecycle.elements['overview-panel'].hidden = true;
  draftLifecycle.elements['game-features'].open = false;
  draftLifecycle.panel.hidden = false;
  draftLifecycle.elements['overview-panel'].hidden = false;
  assert.equal(draftLifecycle.input().value, 'Zůstává');
  assert.equal(draftLifecycle.elements['game-features'].open, false);
  assert.equal(draftLifecycle.writes.length, 0, 'panel lifecycle never autosaves');

  const max = harness([{ name: 'Sto', note: '', counter: { max: 100, current: 100 } }]);
  await max.control(0, 'minus').click();
  assert.equal(max.value(0), '99/100');
  await max.control(0, 'plus').click();
  assert.equal(max.value(0), '100/100');

  const pending = harness(original);
  const write = deferred();
  pending.writeWait(write);
  const first = pending.control(0, 'minus').click();
  assert.equal(pending.writes.length, 1);
  assert.equal(pending.value(0), '5/5', 'pending value is not optimistic');
  assert.equal(pending.control(2, 'restore').disabled, true, 'all feature controls share the lock');
  await pending.control(2, 'restore').click();
  await pending.control(0, 'minus').click();
  assert.equal(pending.writes.length, 1, 'blocked clicks do not queue');
  pending.panel.hidden = true;
  pending.elements['overview-panel'].hidden = true;
  const response = clone(pending.writes[0]);
  response[0].counter.current = 2;
  write.resolve({ features: response, current_hp: 1, spell_slot_state: { source: 'stale' } });
  await first;
  assert.equal(pending.value(0), '2/5', 'server response is authoritative after panel closes');
  assert.equal(pending.document.activeElement, pending.document.body, 'closed panel does not steal focus');
  assert.deepEqual(pending.character.spell_slot_state, { source: 'original' });
  pending.panel.hidden = false;
  pending.elements['overview-panel'].hidden = false;
  assert.equal(pending.value(0), '2/5');
  pending.elements['game-features'].open = false;
  await pending.control(0, 'minus').click();
  assert.equal(pending.elements['game-features'].open, false, 'render preserves manual collapse');
  assert.equal(pending.value(0), '1/5');
  pending.elements['game-features'].open = true;
  pending.elements['overview-panel'].hidden = true;
  pending.elements['overview-panel'].hidden = false;
  assert.equal(pending.value(0), '1/5');
  await pending.control(0, 'minus').click();
  assert.equal(pending.writes[2][0].counter.current, 0, 'next action uses server-confirmed value');

  const failed = harness(original);
  const lost = deferred();
  failed.writeWait(lost);
  const attempt = failed.control(0, 'minus').click();
  lost.reject(new Error('response lost'));
  await attempt;
  assert.equal(failed.value(0), '5/5');
  assert.match(failed.elements['game-features-status'].textContent, /není potvrzený/);
  const read = deferred();
  failed.readWait(read);
  const refresh = failed.control(0, 'minus').click();
  assert.equal(failed.reads.length, 1);
  assert.equal(failed.writes.length, 1);
  const replacement = [{ name: 'Jiná schopnost', note: '', counter: { max: 3, current: 2 } }, ...original];
  read.resolve({ features: replacement });
  await refresh;
  assert.equal(failed.value(0), '2/3');
  assert.equal(failed.writes.length, 1, 'refresh never replays old index');
  await failed.control(0, 'minus').click();
  assert.equal(failed.writes[1][0].counter.current, 1);
  assert.equal(failed.writes[1][1].counter.current, 5);

  const failedRead = harness(original);
  const lost2 = deferred();
  failedRead.writeWait(lost2);
  const failedAttempt = failedRead.control(0, 'minus').click();
  lost2.reject(new Error('lost'));
  await failedAttempt;
  const read2 = deferred();
  failedRead.readWait(read2);
  const refresh2 = failedRead.control(0, 'minus').click();
  read2.reject(new Error('offline'));
  await refresh2;
  assert.equal(failedRead.writes.length, 1);
  await failedRead.control(0, 'minus').click();
  assert.equal(failedRead.writes.length, 1);
  assert.equal(failedRead.reads.length, 2);

  const invalidRefresh = harness(original);
  const lost3 = deferred();
  invalidRefresh.writeWait(lost3);
  const failedWrite = invalidRefresh.control(0, 'minus').click();
  lost3.reject(new Error('lost'));
  await failedWrite;
  invalidRefresh.setServer([original[0], { name: 'Vadná' }]);
  await invalidRefresh.control(0, 'minus').click();
  assert.equal(invalidRefresh.writes.length, 1);
  assert.match(invalidRefresh.elements['game-features-status'].textContent, /nepodařilo ověřit/);

  const invalid = harness([original[0], { name: 'Vadná' }]);
  assert.match(invalid.elements['game-features-list'].textContent, /Neplatná/);
  assert.equal(invalid.elements['game-features-list'].children.length, 0);
  assert.equal(invalid.writes.length, 0);
  assert.equal(invalid.elements['game-reminders'].hidden, true);
  const hidden = harness(original, { visible: false });
  assert.equal(hidden.elements['game-features-list'].children.length, 0, 'hidden section is never initialized in production');
  assert.equal(hidden.elements['game-reminders'].hidden, true);
  const leader = harness(original, { role: 'leader' });
  assert.equal(leader.control(0, 'minus'), undefined, 'leader has read-only values');
  assert.equal(leader.edit(0), undefined, 'leader has no editor');
  assert.equal(leader.value(0), '5/5');

  assert.match(panelSource, /setupFeatures\(db, character\)/);
  assert.match(panelSource, /if \(!\$\('game-features'\)\.hidden\) setupFeatures/);
  const html = fs.readFileSync('public/game.html', 'utf8');
  assert.ok(html.indexOf('class="overview-stats"') < html.indexOf('id="game-reminders"'));
  assert.ok(html.indexOf('id="game-reminders"') < html.indexOf('class="ability-table"'));
  assert.match(html, /id="game-reminders"[^>]*\bopen\b[^>]*\bhidden\b/);
  assert.equal((panelSource.match(/let confirmed = featureList\(character\)/g) || []).length, 1, 'one confirmed feature list');
  const writer = fs.readFileSync('public/characters.js', 'utf8');
  assert.match(writer, /p_features_format: 'features-v1'/);
  assert.doesNotMatch(controller, /createCounter|resizeCounter/);
  console.log('PASS: game feature and reminder handlers, Nezapomeň!, shared lock, recovery, late HP/slot responses and data preservation (VM mock RPC)');
})().catch(error => { console.error(error); process.exitCode = 1; });
