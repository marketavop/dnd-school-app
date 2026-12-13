// node tests/character-page.cjs — samostatný skript stránky s náhradou DOM a SDK.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const { resolve } = require('node:path');
const catalogSpell = JSON.parse(readFileSync(resolve(__dirname, '../public/spell-catalog.json'), 'utf8'))
  .spells.find(spell => spell.id === 'magic-missile');
const dataSource = readFileSync(resolve(__dirname, '../public/characters.js'), 'utf8').replaceAll('export async', 'async');
const pageSource = readFileSync(resolve(__dirname, '../public/character.js'), 'utf8')
  .replace("import { loadSpellCatalog, renderSpellCard } from './spell-catalog-card.js';", readFileSync(resolve(__dirname, '../public/spell-catalog-card.js'), 'utf8').replaceAll('export function', 'function'))
  .replace("import { validFeatures, copyFeatures, patchFeature, createCounter, changeCounterCurrent, restoreCounter, resizeCounter } from './character-features.js';", readFileSync(resolve(__dirname, '../public/character-features.js'), 'utf8').replaceAll('export function', 'function'))
  .replace("import { SKILLS, abilityValues, proficiencyBonus, skillValues, validHpDelta, adjustedHp } from './character-rules.js';", readFileSync(resolve(__dirname, '../public/character-rules.js'), 'utf8').replaceAll('export const', 'const').replaceAll('export function', 'function'))
  .replace("import { automaticSpellSlots, restoreAllSpellSlots, serializeSpellSlotState, setManualCorrection, spellSlotStateFromRecord } from './spell-slots.js';", readFileSync(resolve(__dirname, '../public/spell-slots.js'), 'utf8').replaceAll('export function', 'function'))
  .replace("import { renderSpellGroups, spellLevelName } from './spell-groups.js';", readFileSync(resolve(__dirname, '../public/spell-groups.js'), 'utf8').replace(/^import .*;\r?\n/m, '').replaceAll('export function', 'function'))
  .replace("import { loadCharacter, updateCharacterField, lowerCharacterHp } from './characters.js';", dataSource)
  .replace("import { getCurrentUser } from './login.js';", 'const getCurrentUser = () => ({ session_token: testSessionToken, role: testRole });')
  .replace("import { portraitImageUrl, uploadPortrait, removePortrait } from './portrait-api.js';", '')
  .replace("import { renderBasicMarkdown } from './markdown.js';", readFileSync(resolve(__dirname, '../public/markdown.js'), 'utf8').replace('export function', 'function'))
  .replace("import { CHARACTER_SECTIONS } from './character-sections.js';", readFileSync(resolve(__dirname, '../public/character-sections.js'), 'utf8').replace('export const', 'const'))
  .replace("import { inventoryItemDetails, setupInventoryItemForm } from './inventory-items.js';", readFileSync(resolve(__dirname, '../public/inventory-items.js'), 'utf8').replace('export const', 'const').replaceAll('export function', 'function'))
  .replace("await import('./config.local.js')", 'getConfig()')
  .replace("await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm')", 'sdk');
const id = '12345678-1234-1234-1234-123456789abc';
const abilityKeys = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const backgroundLabels = new Map([
  ['Acolyte', 'Akolyta (Acolyte)'], ['Charlatan', 'Šarlatán (Charlatan)'], ['Criminal', 'Zločinec (Criminal)'],
  ['Entertainer', 'Umělec (Entertainer)'], ['Folk Hero', 'Lidový hrdina (Folk Hero)'], ['Guild Artisan', 'Cechovní řemeslník (Guild Artisan)'],
  ['Hermit', 'Poustevník (Hermit)'], ['Noble', 'Šlechtic (Noble)'], ['Outlander', 'Poutník z divočiny (Outlander)'],
  ['Sage', 'Učenec (Sage)'], ['Sailor', 'Námořník (Sailor)'], ['Soldier', 'Voják (Soldier)'], ['Urchin', 'Dítě ulice (Urchin)'],
]);
const base = { id, name: 'Eliška', features: [], background: null, story_background: null, inventory: null, notes: null, spells: [], race_code: null, subrace_code: null, class_code: null, level: null, portrait_path: null, ac: null, ac_note: null, xp: null, current_hp: null, max_hp: null,
  ...Object.fromEntries(abilityKeys.map(key => [key, null])) };

async function page(query, row = base, error = null, leader = false, authorized = true, portraitControl = {}, visibilityRows = [{ section_id: 'abilities', is_visible: true }]) {
  const elements = Object.fromEntries(['home-link', 'load-status', 'student-card', 'character-name', 'character-race', 'subrace-field', 'character-subrace',
    'skills', 'skills-count', 'skills-expertise-count', 'character-skills', 'skills-status', 'skills-retry', 'features', 'character-features', 'features-form', 'features-form-title', 'feature-name', 'feature-note', 'feature-reminder', 'feature-reminder-count', 'feature-counter-enabled', 'feature-counter-max', 'feature-save', 'feature-cancel', 'feature-error', 'features-status', 'student-pages', 'tab-card', 'tab-spells', 'tab-inventory', 'tab-notes', 'panel-card', 'panel-spells', 'panel-inventory', 'panel-notes', 'spells', 'spell-slots', 'spell-slot-restore', 'spell-slot-adjustments', 'spell-slot-settings', 'spell-slot-settings-rows', 'spell-slot-settings-error', 'spell-slot-settings-close', 'spell-slot-adjustment-save', 'spell-slot-adjustment-reset', 'spell-slot-error', 'spell-slot-status', 'character-spells', 'spells-form', 'spells-form-title', 'spell-english-name', 'spell-czech-name', 'spell-level', 'spell-note', 'spell-save', 'spell-cancel', 'spells-error', 'spells-status', 'game-link', 'game-navigation-status',
    'spell-slot-info', 'spell-add-open', 'spell-catalog-dialog', 'spell-catalog-search', 'spell-catalog-list', 'spell-catalog-status', 'spell-catalog-close', 'spell-catalog-manual', 'spell-form-dialog', 'spell-form-close', 'story-background', 'story-background-toggle', 'story-background-info', 'story-background-dialog', 'story-background-dialog-close', 'character-story-background', 'edit-story-background', 'story-background-status', 'error-story-background', 'story-background-hint', 'story-background-count',
    'spell-catalog-overview', 'spell-catalog-level', 'spell-catalog-view', 'spell-catalog-title', 'spell-rules-status', 'spell-catalog-detail', 'spell-catalog-detail-title', 'spell-catalog-detail-content', 'spell-catalog-back', 'spell-components-help', 'spell-catalog-add', 'spell-catalog-add-status',
    'notes-hint', 'notes-count', 'notes-help',
    'notes', 'notes-toggle', 'character-notes', 'edit-notes', 'notes-status', 'error-notes',
    'inventory', 'inventory-items-list', 'inventory-items-status', 'inventory-item-add', 'inventory-item-dialog',
    'inventory-item-form', 'inventory-item-form-title', 'inventory-item-save', 'inventory-item-cancel', 'inventory-item-error',
    'portrait-controls', 'portrait-upload', 'portrait-remove', 'portrait-file', 'portrait-status',
    'character-class', 'character-level', 'character-proficiency-bonus', 'portrait', 'portrait-placeholder', 'edit-toggle', 'save-status',
    'dice-toggle', 'dice-dialog', 'dice-title', 'dice-close', 'dice-result', 'dice-reroll', ...[4, 6, 8, 10, 12, 20].map(sides => `dice-d${sides}`),
    'edit-name', 'edit-race', 'edit-subrace', 'edit-class', 'edit-level', 'error-name', 'error-race', 'error-subrace', 'error-class', 'error-level',
    'edit-icon', 'close-icon', 'abilities', 'hp-minus', 'hp-plus', 'hp-delta', 'hp-error', 'hp-hint', 'xp-next', ...['background', 'xp', 'current_hp', 'max_hp', 'ac', 'ac_note'].flatMap(key => ['edit-' + key, 'error-' + key, 'character-' + key]), ...abilityKeys.flatMap(key => [`edit-${key}`, `error-${key}`, `modifier-${key}`, `save-${key}`, `save-proficiency-${key}`])].map(key => [key, {
    textContent: '', hidden: ['portrait-controls', 'student-card', 'portrait', 'subrace-field', 'edit-name', 'edit-race', 'edit-subrace', 'edit-class', 'edit-level', 'edit-background', 'close-icon', 'notes-help', 'notes-count', 'feature-cancel', 'spell-cancel', 'skills-retry'].includes(key), dataset: {}, handlers: {},
    value: '', disabled: false, validity: { badInput: false }, children: [], attributes: {},
    append(option) { this.children.push(option); },
    removeAttribute(key) { if (key === 'src') delete this.src; delete this.attributes[key]; },
    getAttribute(key) { return this[key] ?? null; },
    click() { this.clicked = true; },
    showModal() { this.open = true; },
    close() { this.open = false; },
    focus() { this.focused = true; },
    reset() { this.resetCalled = true; },
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener(event, handler) { this.handlers[event] = handler; },
  }]));
  function node(tagName = 'div', text = '') {
    let ownText = text;
    const result = { tagName, children: [], attributes: {}, dataset: {}, className: '', handlers: {},
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) {
        this.children = children.flatMap(child => child.tagName === '#document-fragment' ? child.children : [child]);
        ownText = '';
      },
      setAttribute(key, value) { this.attributes[key] = value; },
      getAttribute(key) { return this.attributes[key] ?? null; },
      addEventListener(event, handler) { this.handlers[event] = handler; },
      focus() { this.focused = true; },
      classList: { add(value) { result.className = `${result.className} ${value}`.trim(); } },
    };
    Object.defineProperty(result, 'textContent', {
      get() { return ownText + (this.tagName === 'br' ? '\n' : this.children.map(child => child.textContent ?? '').join('')); },
      set(value) { ownText = String(value); this.children = []; },
    });
    return result;
  }
  for (const element of Object.values(elements)) {
    element.append = node().append;
    element.replaceChildren = node().replaceChildren;
  }
  elements['spell-catalog-detail-content'] = node();
  const catalogDialog = elements['spell-catalog-dialog'];
  catalogDialog.close = function () {
    this.open = false;
    this.handlers.close?.();
  };
  elements.features.hidden = true;
  elements.skills.hidden = true;
  for (const key of ['character-skills', 'character-features', 'character-notes', 'character-spells']) elements[key] = node();
  const inventoryForm = elements['inventory-item-form'];
  const fieldset = { disabled: false };
  inventoryForm.querySelector = selector => { assert.equal(selector, 'fieldset'); return fieldset; };
  inventoryForm.elements = Object.fromEntries(['itemName', 'itemType', 'quantity', 'price', 'notForSale', 'note']
    .map(name => [name, { value: '', checked: false, append: node().append, children: [], removeAttribute() {} }]));
  for (const key of ['inventory', 'inventory-items-list', 'inventory-item-add', 'inventory-item-dialog']) elements[key].hidden = true;
  elements['inventory-item-add'].disabled = true;
  const notesHelp = elements['notes-help'];
  notesHelp.summary = node('summary', 'Jak upravit text?');
  notesHelp.contains = target => target === notesHelp.summary;
  // SVG has no HTMLElement.hidden reflection. Catch accidental property writes.
  Object.defineProperty(elements['portrait-placeholder'], 'hidden', {
    get() { return Object.hasOwn(this.attributes, 'hidden'); },
    set() { throw new Error('Use the hidden attribute on SVG'); },
  });
  let configs = 0, clients = 0, reads = 0, leaderReads = 0, leaderInventoryReads = 0;
  const logs = [];
  const writes = [];
  const rpcCalls = [];
  const control = { error: null, wait: null, visibilityError: null, visibilityRows };
  const db = { async rpc(name, args) {
    assert.equal(args.p_session_token, 'test-player-session');
    if (name === 'character_section_visibility') {
      if (visibilityRows instanceof Error) throw visibilityRows;
      assert.equal(Object.hasOwn(args, 'p_character_id'), false);
      rpcCalls.push({ name, args: JSON.parse(JSON.stringify(args)) });
      if (control.visibilityError) return { data: null, error: control.visibilityError };
      return { data: control.visibilityRows, error: null };
    }
    assert.equal(args.p_character_id.toLowerCase(), id);
    rpcCalls.push({ name, args: JSON.parse(JSON.stringify(args)) });
    if (name === 'player_inventory_items') return { data: [], error: null };
    if (name === 'player_update_character') {
      const patch = { ...args.p_patch };
      if (control.wait) await control.wait;
      if (control.commitThenError) {
        Object.assign(row, patch);
        return { data: null, error: { code: 'network' } };
      }
      if (control.error) return { data: null, error: control.error };
      const next = { ...row, ...patch };
      if (patch.features && control.confirmedFeatures) next.features = control.confirmedFeatures;
      if (Object.hasOwn(patch, 'race_code') && patch.race_code !== row.race_code) next.subrace_code = null;
      if (Object.hasOwn(patch, 'max_hp') && next.max_hp !== null && next.current_hp > next.max_hp) next.current_hp = next.max_hp;
      if (next.current_hp < 0 || next.max_hp < 0 || (next.current_hp !== null && next.max_hp !== null && next.current_hp > next.max_hp)) {
        return { data: null, error: { code: '23514' } };
      }
      writes.push(patch);
      Object.assign(row, next);
    } else {
      assert.equal(name, 'player_character'); reads++;
      if (control.readError) return {data:null,error:control.readError};
    }
    const reply = { ...row };
    const replyWait = control.replyWait?.[Object.keys(args.p_patch ?? {})[0]];
    if (replyWait) await replyWait;
    return { data: error ? null : [reply], error };
  }, from() { assert.fail('Direct table access is forbidden'); } };
  const portraitCalls = [];
  let now = 0, timerId = 0;
  const timers = new Map();
  function advanceTime(ms) {
    now += ms;
    for (const [id, timer] of timers) {
      if (timer.at <= now) { timers.delete(id); timer.callback(); }
    }
  }
  const context = vm.createContext({
    async fetch(path) {
      assert.equal(path, './spell-catalog.json');
      if (control.catalogError) throw control.catalogError;
      return { ok: true, async json() { return control.catalog ?? { spells: [catalogSpell] }; } };
    },
    setTimeout(callback, ms) { const id = ++timerId; timers.set(id, { callback, at: now + ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    testRole: leader ? 'leader' : 'player',
    async portraitImageUrl(characterId) {
      portraitCalls.push(['read', characterId]);
      if (portraitControl.readError) throw new Error('read failed');
      return portraitControl.url === undefined ? 'https://example.test/signed-image' : portraitControl.url;
    },
    async uploadPortrait(characterId, file) {
      portraitCalls.push(['upload', characterId, file]);
      if (portraitControl.wait) await portraitControl.wait;
      if (portraitControl.writeError) throw portraitControl.writeError;
      row.portrait_path = 'characters/new.png';
      return { object_path: row.portrait_path, cleanup_pending: !!portraitControl.cleanup };
    },
    async removePortrait(characterId) {
      portraitCalls.push(['remove', characterId]);
      if (portraitControl.writeError) throw portraitControl.writeError;
      row.portrait_path = null;
      return { object_path: null };
    },
    testSessionToken: authorized ? 'test-player-session' : null,
    URL, URLSearchParams,
    ResizeObserver: class { observe() {} disconnect() {} },
    window: { location: { search: query, href: `https://example.test/character.html${query}`, origin: 'https://example.test' },
      parent: leader ? { location: { origin: 'https://example.test' }, async loadLeaderCharacter(characterId) {
        leaderReads++; assert.equal(characterId, id);
        if (error) throw error;
        return { ...row };
      }, async loadLeaderInventoryItems(characterId) {
        assert.equal(characterId, id);
        leaderInventoryReads++;
        return [];
      } } : undefined },
    document: { createElement: tag => node(tag), createTextNode: value => node('#text', String(value)),
      createDocumentFragment: () => node('#document-fragment'),
      querySelector: selector => { assert.ok(elements[selector.slice(1)], selector); return elements[selector.slice(1)]; } },
    console: { error: (...args) => logs.push(args) },
    getConfig() { configs++; return { SUPABASE_URL: 'https://project.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test', SKILL_STATES_RPC_ENABLED: portraitControl.skillsRpcEnabled !== false }; },
    sdk: { createClient(url, key, options) {
      clients++;
      assert.equal(options.auth.persistSession, false);
      return db;
    } },
  });
  await vm.runInContext(`(async () => { ${pageSource}\n })()`, context);
  const params = new URLSearchParams(query);
  const ids = params.getAll('character_id');
  const modes = params.getAll('mode');
  const canOpen = leader ? modes.length === 1 && modes[0] === 'leader'
    : !modes.length && authorized && Array.isArray(visibilityRows);
  if (canOpen && ids.length === 1 && ids[0].toLowerCase() === id && row && !error) {
    const failure = logs.find(([message]) => message === 'Načtení deníku selhalo:');
    if (failure) throw failure[1];
    assert.equal(elements['student-card'].hidden, false, 'Expected the character sheet to finish initialization');
  }
  return { document: context.document, advanceTime, portraitCalls, elements, configs, clients, reads, leaderReads,
    get leaderInventoryReads() { return leaderInventoryReads; }, logs, writes, rpcCalls, control, row };
}

(async () => {
  {
    const view = await page(`?character_id=${id}`, {...base}, null, false, true);
    const els = view.elements;
    const blocked = () => {
      let prevented = false;
      els['game-link'].handlers.click({preventDefault() { prevented = true; }});
      return prevented;
    };
    for (const tab of ['card', 'spells', 'inventory', 'notes']) {
      els['tab-' + tab].handlers.click();
      assert.equal(els['game-link'].hidden, false);
      assert.equal(blocked(), false);
    }
    await els['notes-toggle'].handlers.click();
    els['edit-notes'].value = 'Lano';
    assert.equal(blocked(), true, 'unsaved draft must not be discarded');
    await els['edit-notes'].handlers.blur();
    assert.equal(blocked(), false, 'saved notes allow entering the game');
    els['notes-status'].textContent = 'Ukládám…';
    assert.equal(blocked(), true, 'pending save must finish before navigation');
    els['notes-status'].textContent = '';
    els['notes-status'].dataset.error = 'true';
    assert.equal(blocked(), true, 'failed save keeps the diary open');
  }
  for (const tab of ['spells', 'inventory', 'unknown']) {
    const view = await page(`?character_id=${id}&tab=${tab}`, {...base}, null, false, true);
    assert.equal(view.elements['panel-inventory'].hidden, tab !== 'inventory');
    assert.equal(view.elements['panel-spells'].hidden, tab !== 'spells');
    assert.equal(view.elements['panel-card'].hidden, ['inventory', 'spells'].includes(tab));
  }
  // Dice roller: opens independently, rolls each die, repeats the previous die, and closes.
  {
    const roller = await page(`?character_id=${id}`, { ...base }, null, false, true);
    const els = roller.elements;
    els['dice-toggle'].handlers.click();
    assert.equal(els['dice-dialog'].open, true);
    for (const sides of [4, 6, 8, 10, 12, 20]) {
      els[`dice-d${sides}`].handlers.click();
      assert.match(els['dice-result'].textContent, new RegExp(`^Výsledek hodu k${sides}: \\d+$`));
      const value = Number(els['dice-result'].textContent.split(': ')[1]);
      assert.ok(value >= 1 && value <= sides);
      assert.equal(els['dice-reroll'].disabled, false);
    }
    els['dice-reroll'].handlers.click();
    assert.match(els['dice-result'].textContent, /^Výsledek hodu k20: (?:[1-9]|1\d|20)$/);
    els['dice-close'].handlers.click();
    assert.equal(els['dice-dialog'].open, false);
  }
  // NAV-01: one visible panel, roving focus, no reload or additional reads.
  for (const leader of [false, true]) {
    const view = await page(`?${leader ? 'mode=leader&' : ''}character_id=${id}`, { ...base }, null, leader, !leader);
    const els = view.elements;
    function active(name) {
      for (const other of ['card', 'spells', 'inventory', 'notes']) {
        assert.equal(els[`panel-${other}`].hidden, other !== name);
        assert.equal(els[`tab-${other}`].attributes['aria-selected'], String(other === name));
        assert.equal(els[`tab-${other}`].tabIndex, other === name ? 0 : -1);
      }
    }
    active('card');
    const reads = view.reads + view.leaderReads;
    for (const name of ['spells', 'inventory', 'notes', 'card']) {
      els[`tab-${name}`].handlers.click(); active(name);
    }
    for (const [from, key, to] of [['card','ArrowRight','spells'], ['spells','ArrowRight','inventory'], ['inventory','End','notes'],
      ['notes','ArrowRight','card'], ['card','ArrowLeft','notes'], ['notes','Home','card']]) {
      let prevented = false;
      els[`tab-${from}`].handlers.keydown({ key, preventDefault() { prevented = true; } });
      assert.equal(prevented, true); active(to);
      assert.equal(els[`tab-${to}`].focused, true);
    }
    assert.equal(view.reads + view.leaderReads, reads);
    assert.equal(view.writes.length, 0);
    await new Promise(setImmediate);
    assert.equal(els['inventory-items-status'].textContent, 'Zatím nemáš žádné předměty.');
    assert.equal(els['inventory-items-list'].hidden, true);
    assert.equal(els['inventory-item-add'].hidden, leader);
    assert.equal(view.leaderInventoryReads, Number(leader));
    assert.equal(view.rpcCalls.filter(call => call.name === 'player_inventory_items').length, Number(!leader));
    if (leader) {
      for (const name of ['notes']) {
        assert.equal(els[`edit-${name}`].disabled, true);
        assert.deepEqual(els[`edit-${name}`].handlers, {});
      }
    }
  }
  for (const [name, limit] of [['notes', 20000]]) {
    const row = { ...base };
    const view = await page(`?character_id=${id}`, row, null, false, true);
    const els = view.elements, input = els[`edit-${name}`];
    els[`tab-${name}`].handlers.click();
    await els[`${name}-toggle`].handlers.click();
    let pendingBlur;
    view.document.activeElement = { blur() { pendingBlur = input.handlers.blur({ relatedTarget: els["tab-card"] }); } };
    input.value = 'x'.repeat(limit + 1);
    input.handlers.input();
    els['tab-card'].handlers.click();
    await pendingBlur;
    assert.equal(view.writes.length, 0);
    view.document.activeElement = null;
    els[`tab-${name}`].handlers.click();
    assert.equal(input.value.length, limit + 1);
    assert.match(els[`error-${name}`].textContent, /nejvýše/);
    input.value = 'Rozepsaný\ntext';
    input.handlers.input();
    view.control.error = new Error('Offline');
    view.document.activeElement = { blur() { pendingBlur = input.handlers.blur({ relatedTarget: els["tab-card"] }); } };
    els['tab-card'].handlers.click(); await new Promise(resolve => setImmediate(resolve));
    view.document.activeElement = null;
    els[`tab-${name}`].handlers.click();
    assert.equal(input.value, 'Rozepsaný\ntext');
    assert.match(els[`${name}-status`].textContent, /Nepodařilo/);
    view.control.error = null;
    await input.handlers.blur();
    assert.equal(row[name], 'Rozepsaný\ntext');
    els['tab-card'].handlers.click(); els[`tab-${name}`].handlers.click();
    assert.equal(input.value, row[name]);
    const reload = await page(`?character_id=${id}`, row, null, false, true);
    assert.equal(reload.elements['panel-card'].hidden, false);
  }
  for (const [key, limit] of [['notes', 20000]]) {
    const view = await page(`?character_id=${id}`, { ...base }, null, false, true);
    const input = view.elements[`edit-${key}`];
    const status = view.elements[`${key}-status`];
    await view.elements[`${key}-toggle`].handlers.click();
    input.value = 'První';
    await input.handlers.blur();
    assert.equal(status.textContent, 'Uloženo');
    view.advanceTime(1000);
    // An unchanged blur must not leave the success message permanently visible.
    await input.handlers.blur();
    view.advanceTime(999);
    assert.equal(status.textContent, 'Uloženo');
    view.advanceTime(1);
    assert.equal(status.textContent, '');
    input.value = 'Druhé';
    await input.handlers.blur();
    view.advanceTime(1000);
    let finish;
    view.control.wait = new Promise(resolve => { finish = resolve; });
    input.value = 'Třetí';
    const saving = input.handlers.blur();
    view.advanceTime(3000);
    assert.equal(status.textContent, 'Ukládám…', 'old timer cannot hide pending save');
    finish(); await saving;
    view.control.wait = null;
    view.advanceTime(1000);
    input.value = 'Čtvrté';
    await input.handlers.blur();
    view.advanceTime(1000);
    assert.equal(status.textContent, 'Uloženo', 'previous success cannot hide newer success');
    view.control.error = new Error('Offline');
    input.value = 'Draft';
    await input.handlers.blur();
    view.advanceTime(5000);
    assert.equal(status.textContent, 'Nepodařilo se uložit');
    assert.match(view.elements[`error-${key}`].textContent, /Nepodařilo/);
    assert.equal(input.value, 'Draft');
    view.control.error = null;
    await input.handlers.blur();
    input.value = 'x'.repeat(limit + 1);
    input.handlers.input();
    await input.handlers.blur();
    view.advanceTime(5000);
    assert.equal(status.textContent, 'Nepodařilo se uložit');
    assert.match(view.elements[`error-${key}`].textContent, /nejvýše/);
    assert.equal(input.value.length, limit + 1);
  }
  // UI-06a: contextual help, live Unicode counts, immediate validation.
  for (const [key, limit, maximum] of [['notes', 20000, '20 000']]) {
    const row = { ...base, [key]: 'A😀\nB' };
    const view = await page(`?character_id=${id}`, row, null, false, true);
    const els = view.elements;
    const hint = els[`${key}-hint`], count = els[`${key}-count`];
    const input = els[`edit-${key}`], toggle = els[`${key}-toggle`];
    assert.equal(hint.hidden, true);
    assert.equal(count.hidden, true);
    await toggle.handlers.click();
    assert.equal(hint.hidden, false);
    assert.equal(count.hidden, false);
    assert.equal(count.textContent, `4 / ${maximum}`);
    const before = view.rpcCalls.length;
    for (const length of [0, limit, limit + 1]) {
      input.value = '😀'.repeat(length);
      input.handlers.input();
      assert.equal(count.textContent.replaceAll('\u00a0', ' '), `${length.toLocaleString('cs-CZ').replaceAll('\u00a0', ' ')} / ${maximum}`);
      assert.equal(count.dataset.error, String(length > limit));
      assert.equal(input.attributes['aria-invalid'], String(length > limit));
      assert.equal(view.rpcCalls.length, before, 'input never saves');
    }
    assert.match(els[`error-${key}`].textContent, /nejvýše/);
    await toggle.handlers.click();
    assert.equal(view.rpcCalls.length, before, 'invalid text never reaches API');
    assert.equal(input.value, '😀'.repeat(limit + 1));
    assert.equal(hint.hidden, false, 'help remains with invalid editable draft');
    assert.equal(count.hidden, false);
    input.value = 'Opraveno';
    input.handlers.input();
    assert.equal(count.textContent, `8 / ${maximum}`);
    assert.equal(count.dataset.error, 'false');
    assert.equal(els[`error-${key}`].textContent, '');
    await input.handlers.blur();
    assert.equal(hint.hidden, true);
    assert.equal(count.hidden, true);
    await toggle.handlers.click();
    input.value = 'Další text';
    input.handlers.input();
    await input.handlers.blur();
    assert.equal(count.hidden, false, 'successful save keeps count while editing');
    await toggle.handlers.click();
    assert.equal(hint.hidden, true);
    assert.equal(count.hidden, true);
    const leader = await page(`?mode=leader&character_id=${id}`, row, null, true);
    assert.equal(leader.elements[`${key}-hint`].hidden, true);
    assert.equal(leader.elements[`${key}-count`].hidden, true);
  }
  // UI-06: notesMultiline notes stays plain text and uses one-field authorized RPCs.
  const notesRow = { ...base };
  const notesPage = await page(`?character_id=${id}`, notesRow, null, false, true);
  const nt = notesPage.elements;
  assert.equal(nt.notes.hidden, false);
  assert.equal(nt['character-notes'].textContent, 'Studentský sešit zatím není vyplněný.');
  assert.equal(nt['notes-help'].hidden, true);
  assert.equal(nt['edit-notes'].hidden, true);
  await nt['notes-toggle'].handlers.click();
  assert.equal(nt['edit-notes'].hidden, false);
  assert.equal(nt['notes-help'].hidden, false);
  assert.equal(nt['edit-notes'].focused, true);
  assert.equal(nt['edit-notes'].handlers.keydown, undefined, 'Enter uses native textarea behavior');
  const saveNotes = async value => {
    nt['edit-notes'].value = value;
    nt['edit-notes'].handlers.input();
    await nt['edit-notes'].handlers.blur();
  };
  const notesMultiline = 'Lano\n  Kniha\nMeč';
  for (const value of [notesMultiline, 'Lano\n  Mapa\nMeč', '', notesMultiline, 'ž'.repeat(20000), '😀'.repeat(20000)]) {
    const before = { ...notesRow };
    await saveNotes(value);
    assert.deepEqual(notesPage.rpcCalls.at(-1).args.p_patch, { notes: value || null });
    assert.deepEqual(notesRow, { ...before, notes: value || null });
    assert.equal(nt['notes-status'].textContent, 'Uloženo');
    const reload = await page(`?character_id=${id}`, notesRow, null, false, true);
    assert.equal(reload.elements['character-notes'].textContent, value || 'Studentský sešit zatím není vyplněný.');
  }
  const notesCalls = notesPage.rpcCalls.length;
  for (const value of ['x'.repeat(20001), '😀'.repeat(20001)]) {
    await saveNotes(value);
    assert.equal(notesPage.rpcCalls.length, notesCalls);
    assert.equal(nt['edit-notes'].value, value);
    assert.match(nt['error-notes'].textContent, /20 000/);
    assert.equal(nt['edit-notes'].attributes['aria-invalid'], 'true');
  }
  await nt['notes-toggle'].handlers.click();
  assert.equal(nt['edit-notes'].hidden, false, 'invalid draft remains visible after closing');
  await saveNotes(notesMultiline);
  assert.equal(nt['edit-notes'].hidden, true);
  assert.equal(nt['error-notes'].textContent, '');
  assert.equal(nt['edit-notes'].attributes['aria-invalid'], 'false');
  await nt['notes-toggle'].handlers.click();
  notesPage.control.error = new Error('Offline');
  const draftNotes = 'Lano\n<img src=x onerror=alert(1)>\nŠtít';
  await saveNotes(draftNotes);
  assert.equal(nt['edit-notes'].value, draftNotes);
  assert.equal(notesRow.notes, notesMultiline);
  assert.equal(nt['notes-status'].textContent, 'Nepodařilo se uložit');
  await nt['notes-toggle'].handlers.click();
  assert.equal(nt['edit-notes'].hidden, false);
  notesPage.control.error = null;
  let finishNotes;
  notesPage.control.wait = new Promise(resolve => { finishNotes = resolve; });
  const retryNotes = nt['edit-notes'].handlers.blur();
  assert.equal(nt['notes-status'].textContent, 'Ukládám…');
  assert.equal(nt['edit-notes'].disabled, true);
  finishNotes();
  await retryNotes;
  assert.equal(nt['notes-status'].textContent, 'Uloženo');
  assert.equal(nt['character-notes'].textContent, draftNotes);
  assert.equal(nt['edit-notes'].hidden, true);
  const leaderNotes = await page(`?mode=leader&character_id=${id}`, notesRow, null, true);
  assert.equal(leaderNotes.elements['character-notes'].textContent, draftNotes);
  assert.ok(leaderNotes.elements['character-notes'].children.length > 0);
  assert.equal(leaderNotes.elements['edit-notes'].hidden, true);
  assert.equal(leaderNotes.elements['edit-notes'].disabled, true);
  assert.equal(leaderNotes.elements['notes-toggle'].hidden, true);
  assert.equal(leaderNotes.elements['notes-help'].hidden, true);
  assert.deepEqual(leaderNotes.elements['edit-notes'].handlers, {});
  assert.deepEqual(leaderNotes.elements['notes-toggle'].handlers, {});
  assert.equal(leaderNotes.writes.length, 0);
  // Independent section saves must not replace a notes draft with server data.
  const independentRow = { ...base, notes: 'Uložené poznámky', story_background: 'Starý příběh' };
  const independent = await page(`?character_id=${id}`, independentRow, null, false, true);
  const independentEls = independent.elements;
  await independentEls['notes-toggle'].handlers.click();
  independentEls['edit-notes'].value = 'Rozepsané\npoznámky';
  const beforeTyping = independent.rpcCalls.length;
  independentEls['edit-notes'].handlers.input();
  assert.equal(independent.rpcCalls.length, beforeTyping, 'typing does not autosave');
  await independentEls['story-background-toggle'].handlers.click();
  independentEls['edit-story-background'].value = 'Nový příběh';
  await independentEls['edit-story-background'].handlers.blur();
  assert.equal(independentEls['edit-notes'].value, 'Rozepsané\npoznámky');
  assert.equal(independentRow.notes, 'Uložené poznámky');
  await independentEls['edit-notes'].handlers.blur();
  assert.equal(independentRow.notes, 'Rozepsané\npoznámky');
  assert.equal(independentRow.story_background, 'Nový příběh');
  // UI-04 uses the authorized RPC path and the existing blur editor.
  const backgroundRow = { ...base };
  const backgroundPage = await page(`?character_id=${id}`, backgroundRow, null, false, true);
  const bg = backgroundPage.elements;
  assert.equal(bg['character-background'].textContent, '—');
  assert.equal(bg['edit-background'].hidden, true);
  bg['edit-toggle'].handlers.click();
  const saveBackground = async value => {
    bg['edit-background'].value = value;
    bg['edit-background'].handlers.input();
    await bg['edit-background'].handlers.blur();
  };
  for (const value of ['Folk Hero', 'Acolyte', '', 'Soldier', 'ž'.repeat(100), '😀'.repeat(100)]) {
    const before = { ...backgroundRow };
    await saveBackground(value);
    assert.deepEqual(backgroundPage.rpcCalls.at(-1).args.p_patch, { background: value || null });
    assert.deepEqual(backgroundRow, { ...before, background: value || null });
    assert.equal(bg['save-status'].textContent, 'Uloženo');
    const reloaded = await page(`?character_id=${id}`, backgroundRow, null, false, true);
    assert.equal(reloaded.elements['character-background'].textContent, value ? backgroundLabels.get(value) ?? value : '—');
  }
  const callCount = backgroundPage.rpcCalls.length;
  for (const value of ['a'.repeat(101), '😀'.repeat(101)]) {
    await saveBackground(value);
    assert.equal(backgroundPage.rpcCalls.length, callCount);
    assert.equal(bg['edit-background'].value, value);
    assert.match(bg['error-background'].textContent, /100 znaků/);
    assert.equal(bg['edit-background'].attributes['aria-invalid'], 'true');
  }
  bg['edit-toggle'].handlers.click();
  assert.equal(bg['edit-background'].hidden, false, 'invalid draft survives closing edit mode');
  assert.match(bg['error-background'].textContent, /100 znaků/);
  await saveBackground('Soldier');
  assert.equal(backgroundRow.background, 'Soldier');
  assert.equal(bg['edit-background'].hidden, true);
  assert.equal(bg['error-background'].textContent, '');
  assert.equal(bg['edit-background'].attributes['aria-invalid'], 'false');
  bg['edit-toggle'].handlers.click();
  backgroundPage.control.error = new Error('Network unavailable');
  await saveBackground('Folk Hero');
  bg['edit-toggle'].handlers.click();
  assert.equal(bg['edit-background'].value, 'Folk Hero');
  assert.equal(bg['edit-background'].hidden, false);
  assert.equal(backgroundRow.background, 'Soldier');
  assert.equal(bg['save-status'].textContent, 'Nepodařilo se uložit');
  backgroundPage.control.error = null;
  let finishBackground;
  backgroundPage.control.wait = new Promise(resolve => { finishBackground = resolve; });
  const retryBackground = bg['edit-background'].handlers.blur();
  assert.equal(bg['save-status'].textContent, 'Ukládám…');
  assert.equal(bg['edit-background'].disabled, true);
  finishBackground();
  await retryBackground;
  assert.equal(backgroundRow.background, 'Folk Hero');
  assert.equal(bg['edit-background'].value, 'Lidový hrdina (Folk Hero)');
  assert.equal(bg['save-status'].textContent, 'Uloženo');
  for (const [stored, display] of backgroundLabels) {
    const knownBackground = await page(`?character_id=${id}`, { ...base, background: stored });
    assert.equal(knownBackground.elements['character-background'].textContent, display);
    knownBackground.elements['edit-toggle'].handlers.click();
    assert.equal(knownBackground.elements['edit-background'].value, display);
  }
  const backgroundLeader = await page(`?mode=leader&character_id=${id}`, backgroundRow, null, true);
  assert.equal(backgroundLeader.elements['character-background'].textContent, 'Lidový hrdina (Folk Hero)');
  assert.equal(backgroundLeader.elements['edit-background'].disabled, true);
  assert.equal(backgroundLeader.elements['edit-background'].hidden, true);
  assert.deepEqual(backgroundLeader.elements['edit-background'].handlers, {});
  assert.equal(backgroundLeader.writes.length, 0);
  const backgroundText = await page(`?character_id=${id}`, { ...base, background: '<b>Soldier</b>' }, null, false, true);
  assert.equal(backgroundText.elements['character-background'].textContent, '<b>Soldier</b>');
  const hpStored = { ...base, current_hp: 10, max_hp: 20 };
  const hpPage = await page(`?character_id=${id}`, hpStored, null, false, true);
  const hp = hpPage.elements;
  hp['edit-toggle'].handlers.click();
  const hpEdit = async (field, value) => {
    hp[`edit-${field}`].value = value;
    await hp[`edit-${field}`].handlers.blur();
  };
  await hpEdit('current_hp', '15');
  assert.equal(hpStored.current_hp, 15);
  assert.equal((await page(`?character_id=${id}`, hpStored, null, false, true)).elements['character-current_hp'].textContent, 15);
  await hpEdit('max_hp', '10');
  assert.deepEqual(hpPage.rpcCalls.at(-1).args.p_patch, { max_hp: 10 });
  assert.equal(hpStored.current_hp, 10);
  assert.equal(hp['character-current_hp'].textContent, 10);
  // A concurrently changed server value must be consumed even if the client
  // did not predict that reducing the maximum would also lower current HP.
  await hpEdit('max_hp', '20');
  hpStored.current_hp = 18;
  await hpEdit('max_hp', '12');
  assert.equal(hp['character-current_hp'].textContent, 12);
  const hpReload = await page(`?character_id=${id}`, hpStored, null, false, true);
  assert.equal(hpReload.elements['character-current_hp'].textContent, 12);
  assert.equal(hpReload.elements['character-max_hp'].textContent, 12);
  hp['hp-delta'].value = '2';
  await hp['hp-minus'].handlers.click(); assert.equal(hpStored.current_hp, 10);
  await hp['hp-plus'].handlers.click(); assert.equal(hpStored.current_hp, 12);
  await hpEdit('max_hp', '0');
  assert.equal(hpStored.current_hp, 0); assert.equal(hpStored.max_hp, 0);
  const leaderHp = await page(`?mode=leader&character_id=${id}`, hpStored, null, true);
  assert.equal(leaderHp.elements['character-current_hp'].textContent, 0);
  assert.equal(leaderHp.elements['character-max_hp'].textContent, 0);
  const leaderSheet = await page(`?mode=leader&character_id=${id}`, {
    ...base, name: 'Test Postava', class_code: 'wizard', level: 3,
    int: 16, xp: 500, current_hp: 8, max_hp: 12, ac: 15, ac_note: 'kožená zbroj + obratnost',
  }, null, true);
  assert.equal(leaderSheet.leaderReads, 1);
  assert.equal(leaderSheet.configs, 0);
  assert.equal(leaderSheet.clients, 0);
  assert.equal(leaderSheet.reads, 0, 'leader never loads from anonymous table API');
  assert.equal(leaderSheet.elements['character-name'].textContent, 'Test Postava');
  assert.equal(leaderSheet.elements['modifier-int'].textContent, '+3');
  assert.equal(leaderSheet.elements['save-int'].textContent, '+5');
  assert.equal(leaderSheet.elements['character-current_hp'].textContent, 8);
  assert.equal(leaderSheet.elements['character-ac'].textContent, 15);
  assert.equal(leaderSheet.elements['character-ac_note'].textContent, 'kožená zbroj + obratnost');
  assert.equal(leaderSheet.elements['xp-next'].textContent, 'Do další úrovně: 2200');
  assert.equal(leaderSheet.elements['save-status'].textContent, 'Pouze pro čtení');
  for (const [key, control] of Object.entries(leaderSheet.elements)) {
    if (key.startsWith('edit-') && !['edit-icon'].includes(key) || ['hp-minus', 'hp-plus', 'hp-delta'].includes(key)) {
      assert.equal(control.disabled, true, key);
      assert.deepEqual(Object.keys(control.handlers), [], `no write handlers: ${key}`);
    }
  }
  assert.equal(leaderSheet.elements['edit-toggle'].hidden, true);
  assert.equal(leaderSheet.elements['hp-plus'].hidden, true);
  assert.equal(leaderSheet.writes.length, 0);
  for (const [query, embedded, error] of [
    [`?mode=leader&character_id=${id}`, false, null],
    [`?mode=other&character_id=${id}`, true, null],
    [`?character_id=${id}`, true, null],
    [`?mode=leader&character_id=${id}`, true, new Error('expired')],
  ]) {
    const denied = await page(query, base, error, embedded);
    assert.equal(denied.elements['student-card'].hidden, true);
    assert.equal(denied.clients, 0);
    assert.equal(denied.writes.length, 0);
  }
  for (const query of ['', '?character_id=', '?character_id=invalid', `?character_id=${id}&character_id=${id}`,
    '?character_id=%3Cscript%3E', `?character_id=${id}x`]) {
    const result = await page(query);
    assert.equal(result.configs, 0);
    assert.equal(result.clients, 0);
    assert.equal(result.reads, 0);
    assert.equal(result.elements['student-card'].hidden, true);
    assert.equal(result.elements['load-status'].dataset.error, 'true');
  }
  const noSession = await page(`?character_id=${id}`, { ...base }, null, false, false);
  assert.equal(noSession.elements['student-card'].hidden, true);
  assert.equal(noSession.reads, 0);
  assert.equal(noSession.writes.length, 0);
  assert.equal(noSession.rpcCalls.length, 0);
  assert.match(noSession.logs[0][1].error.message, /Chybí session token/);
  const empty = await page(`?character_id=${id}`);
  assert.equal(empty.reads, 1);
  assert.equal(empty.elements['student-card'].hidden, false);
  assert.equal(empty.elements['character-name'].textContent, 'Eliška');
  for (const field of ['race', 'subrace', 'class', 'level']) assert.equal(empty.elements[`character-${field}`].textContent, '—');
  assert.equal(empty.elements['subrace-field'].hidden, true);
  assert.equal(empty.elements.portrait.hidden, true);
  assert.equal(empty.elements['portrait-placeholder'].hidden, false);
  for (const [level, bonus] of [[3, '+2'], [5, '+3'], [9, '+4'], [13, '+5'], [17, '+6']]) {
    const levelPage = await page(`?character_id=${id}`, { ...base, level });
    assert.equal(levelPage.elements['character-proficiency-bonus'].textContent, bonus);
  }
  assert.equal(empty.elements.abilities.hidden, false, 'abilities is shown when the shared setting is true');
  assert.deepEqual(empty.rpcCalls.filter(call => call.name === 'character_section_visibility').length, 1);
  assert.equal(empty.elements.skills.hidden, true, 'missing visibility setting keeps skills hidden');
  const skillRow = { ...base, level: 1, dex: 16, skill_proficiencies: { stealth: true } };
  const skillVisibility = [{ section_id: 'skills', is_visible: true }];
  const assertCounts = (view, total, expertise) => {
    assert.equal(view.elements['skills-count'].textContent, String(total));
    assert.equal(view.elements['skills-expertise-count'].textContent, String(expertise));
  };
  const skillCodes = ['acrobatics','animal_handling','arcana','athletics','deception','history','insight','intimidation','investigation','medicine','nature','perception','performance','persuasion','religion','sleight_of_hand','stealth','survival'];
  const guideHtml = readFileSync(resolve(__dirname, '../public/character.html'), 'utf8');
  const skillsMarkup = guideHtml.match(/<section id="skills"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.match(skillsMarkup, /id="skills-count"/);
  assert.match(skillsMarkup, /id="skills-expertise-count"/);
  assert.doesNotMatch(readFileSync(resolve(__dirname, '../public/game-panel.js'), 'utf8'), /skills-count|skills-expertise-count/);
  for (const [values,total,expertise] of [
    [{},0,0], [{stealth:1},1,0], [{stealth:2},1,1],
    [{acrobatics:1,arcana:1,athletics:1,stealth:2,perception:2},5,2],
    [Object.fromEntries(skillCodes.map(code=>[code,1])),18,0],
    [Object.fromEntries(skillCodes.map(code=>[code,2])),18,18],
    [{stealth:true,perception:true},2,0],
    [{stealth:2,unknown:2,acrobatics:'2',arcana:-1,athletics:3,perception:null,insight:1.5,history:{},medicine:[],nature:false},1,1],
  ]) {
    const counted = await page('?character_id='+id,{...skillRow,skill_proficiencies:values},null,false,true,{},skillVisibility);
    assertCounts(counted,total,expertise);
    assert.equal(counted.writes.length,0,'counter never writes on load');
  }
  assertCounts(empty,0,0);
  assert.equal(empty.elements.skills.hidden,true,'counter inherits section visibility');
  const findSkill = (view, name = 'Plížení (Stealth)') => view.elements['character-skills'].children.find(row => row.children[1].textContent === name);
  const skillsView = await page('?character_id='+id, { ...skillRow, skill_proficiencies: { stealth: 0, arcana: 2 } }, null, false, true, {}, skillVisibility);
  assert.equal(skillsView.writes.length, 0);
  assertCounts(skillsView,1,1);
  assert.equal(findSkill(skillsView).children[0].tagName,'span');
  skillsView.elements['edit-toggle'].handlers.click();
  for (const [state, symbol, bonus] of [[1,'●','+5'],[2,'●●','+7'],[0,'○','+3'],[1,'●','+5'],[2,'●●','+7'],[0,'○','+3']]) {
    const pending = findSkill(skillsView).children[0].handlers.click();
    assert.equal(findSkill(skillsView).children[3].textContent, bonus, 'immediate calculation');
    assertCounts(skillsView,state===0?1:2,state===2?2:1);
    await pending;
    assert.equal(findSkill(skillsView).children[0].textContent, symbol);
    assert.equal(skillsView.writes.at(-1).skill_proficiencies.stealth, state);
    assert.equal(skillsView.writes.at(-1).skill_proficiencies.arcana, 2);
    assert.equal(skillsView.rpcCalls.filter(c=>c.name==='player_update_character').at(-1).args.p_skill_format,'states-v1');
  }
  const legacyView = await page('?character_id='+id, skillRow, null, false, true, {}, skillVisibility);
  assert.equal(skillsView.writes.length,6,'one existing autosave per click; no counter writes');
  assert.equal(findSkill(legacyView).children[0].textContent, '●');
  assert.equal(legacyView.writes.length,0);
  legacyView.elements['edit-toggle'].handlers.click();
  await findSkill(legacyView).children[0].handlers.click();
  assert.equal(legacyView.writes.at(-1).skill_proficiencies.stealth,2);
  for (const values of [{unknown:1},{stealth:'2'},null,[]]) {
    const invalid = await page('?character_id='+id, {...skillRow,skill_proficiencies:values},null,false,true,{},skillVisibility);
    assert.equal(findSkill(invalid).children[0].tagName,'span');
    await invalid.elements['skills-retry'].handlers.click();
    assert.equal(invalid.writes.length,0);
  }
  const disabled = await page('?character_id='+id, skillRow,null,false,true,{skillsRpcEnabled:false},skillVisibility);
  assert.equal(findSkill(disabled).children[0].tagName,'span');
  assert.equal(disabled.rpcCalls.filter(c=>c.name==='player_update_character').length,0);
  const callsBeforeFailure = skillsView.rpcCalls.filter(c=>c.name==='player_update_character').length;
  skillsView.control.error = { code:'PGRST202' };
  await findSkill(skillsView).children[0].handlers.click();
  assert.match(skillsView.elements['skills-status'].textContent,/nepodařilo/);
  assertCounts(skillsView,2,1);
  assert.equal(skillsView.elements['skills-retry'].hidden,false);
  assert.equal(skillsView.rpcCalls.filter(c=>c.name==='player_update_character').at(-1).args.p_skill_format,'states-v1');
  assert.equal(skillsView.rpcCalls.filter(c=>c.name==='player_update_character').length, callsBeforeFailure + 1, 'no fallback RPC after failure');
  skillsView.control.error=null;
  await skillsView.elements['skills-retry'].handlers.click();
  assert.equal(skillsView.elements['skills-status'].textContent,'Uloženo');
  const rapidSkills = await page('?character_id='+id, {...skillRow,skill_proficiencies:{stealth:0,arcana:2}},null,false,true,{},skillVisibility);
  rapidSkills.elements['edit-toggle'].handlers.click();
  let finishSkillSave;
  rapidSkills.control.wait = new Promise(resolve=>{finishSkillSave=resolve;});
  const firstSkillSave=findSkill(rapidSkills).children[0].handlers.click();
  const secondSkillSave=findSkill(rapidSkills).children[0].handlers.click();
  const thirdSkillSave=findSkill(rapidSkills,'Akrobacie (Acrobatics)').children[0].handlers.click();
  assert.equal(findSkill(rapidSkills).children[0].textContent,'●●');
  rapidSkills.control.wait=null;
  finishSkillSave();
  await Promise.all([firstSkillSave,secondSkillSave,thirdSkillSave]);
  assert.equal(JSON.stringify(rapidSkills.writes.at(-1)),JSON.stringify({skill_proficiencies:{arcana:2,stealth:2,acrobatics:1}}));
  for (const response of [new Error('network'), null, {}]) {
    const failed = await page(`?character_id=${id}`, skillRow, null, false, true, {}, response);
    assert.equal(failed.elements.skills.hidden, true, 'visibility failure must not reveal skills');
  }
  const leaderSkills = await page(`?mode=leader&character_id=${id}`, skillRow, null, true);
  assert.equal(leaderSkills.elements.skills.hidden, false);
  assert.equal(leaderSkills.elements['character-skills'].children.length, 18);
  assert.deepEqual(leaderSkills.elements.skills.handlers, {});
  const expertLeader = await page(`?mode=leader&character_id=${id}`, {...skillRow, skill_proficiencies:{stealth:2}}, null, true);
  assert.equal(findSkill(expertLeader).children[0].tagName,'span');
  assert.equal(findSkill(expertLeader).children[0].textContent,'●●');
  assert.equal(findSkill(expertLeader).children[3].textContent,'+7');
  assert.equal(expertLeader.writes.length,0);
  assertCounts(expertLeader,1,1);
  const hiddenAbilities = await page(`?character_id=${id}`, base, null, false, true, {}, [{ section_id: 'abilities', is_visible: false }]);
  assert.equal(hiddenAbilities.elements.abilities.hidden, true, 'abilities is hidden when the shared setting is false');
  assert.equal(empty.elements.features.hidden, true, 'missing visibility setting keeps features hidden');
  assert.equal(empty.elements['character-features'].textContent, 'Zatím nemáš zapsané žádné schopnosti.');
  const featureRow = { ...base, features: [{ name: '<img src=x>', note: 'První řádek\n<script>text</script>' }, { name: 'Druhá', note: '' }] };
  const visibleFeatures = await page(`?character_id=${id}`, featureRow, null, false, true, {}, [{ section_id: 'features', is_visible: true }]);
  assert.equal(visibleFeatures.elements.features.hidden, false);
  const featureItems = visibleFeatures.elements['character-features'].children;
  assert.equal(featureItems.length, 2);
  assert.equal(featureItems[0].children[0].textContent, featureRow.features[0].name);
  assert.equal(featureItems[0].children[1].textContent, featureRow.features[0].note);
  assert.equal(featureItems[0].children[0].children.length, 0, 'feature text cannot inject HTML');
  assert.equal(visibleFeatures.writes.length, 0);
  for (const setting of [false, 'true', null]) {
    const hidden = await page(`?character_id=${id}`, featureRow, null, false, true, {}, [{ section_id: 'features', is_visible: setting }]);
    assert.equal(hidden.elements.features.hidden, true);
  }
  for (const response of [new Error('network'), null, {}]) {
    const failed = await page(`?character_id=${id}`, featureRow, null, false, true, {}, response);
    assert.equal(failed.elements.features.hidden, true, 'visibility failure must not reveal features');
    assert.equal(failed.elements['character-features'].children.length, 0);
  }
  const leaderFeatures = await page(`?mode=leader&character_id=${id}`, featureRow, null, true);
  assert.equal(leaderFeatures.elements.features.hidden, false);
  assert.equal(leaderFeatures.elements['character-features'].children.length, 2);
  assert.equal(leaderFeatures.elements['features-form'].hidden, true);
  assert.deepEqual(Object.keys(leaderFeatures.elements['character-features'].children[0].children[2]?.handlers ?? {}), []);
  assert.equal(leaderFeatures.writes.length, 0);
  assert.equal(leaderFeatures.rpcCalls.length, 0);
  const manageFeatures = await page(`?character_id=${id}`, { ...base, features: [] }, null, false, true, {}, [{ section_id: 'features', is_visible: true }]);
  const featureControls = manageFeatures.elements;
  featureControls['feature-name'].value = 'Odolnost';
  featureControls['feature-note'].value = 'Výhoda proti jedu.';
  await featureControls['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(JSON.stringify(manageFeatures.writes.at(-1)), JSON.stringify({ features: [{ name: 'Odolnost', note: 'Výhoda proti jedu.' }] }));
  assert.equal(featureControls['character-features'].children.length, 1);
  assert.equal(featureControls['feature-name'].value, '');
  const featureActions = featureControls['character-features'].children[0].children.find(node => node.className === 'feature-item-actions');
  featureActions.children[0].handlers.click();
  assert.equal(featureControls['feature-name'].value, 'Odolnost');
  featureControls['feature-note'].value = 'Odolává jedu.';
  await featureControls['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(JSON.stringify(manageFeatures.writes.at(-1)), JSON.stringify({ features: [{ name: 'Odolnost', note: 'Odolává jedu.' }] }));
  await featureControls['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[1].handlers.click();
  assert.equal(JSON.stringify(manageFeatures.writes.at(-1)), JSON.stringify({ features: [] }));
  assert.equal(featureControls['character-features'].textContent, 'Zatím nemáš zapsané žádné schopnosti.');
  featureControls['feature-name'].value = 'Neuložená';
  manageFeatures.control.error = { code: 'network' };
  await featureControls['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(featureControls['feature-name'].value, 'Neuložená', 'failed saves retain the draft');
  assert.match(featureControls['feature-error'].textContent, /Nepodařilo/);
  manageFeatures.control.error = null;
  await featureControls['features-form'].handlers.submit({ preventDefault() {} }); // refresh only after uncertain write
  assert.equal(manageFeatures.writes.length, 3);
  let finishFeatureSave;
  manageFeatures.control.wait = new Promise(resolve => { finishFeatureSave = resolve; });
  const firstFeatureSave = featureControls['features-form'].handlers.submit({ preventDefault() {} });
  const secondFeatureSave = featureControls['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(manageFeatures.writes.length, 3, 'only one feature write starts while a save is pending');
  finishFeatureSave();
  await Promise.all([firstFeatureSave, secondFeatureSave]);
  manageFeatures.control.wait = null;
  const restoredFeatures = await page(`?character_id=${id}`, manageFeatures.row, null, false, true, {}, [{ section_id: 'features', is_visible: true }]);
  assert.equal(restoredFeatures.elements['character-features'].children[0].children[0].textContent, 'Neuložená', 'saved features survive a reload');
  featureControls['feature-name'].value = ' '.repeat(101);
  await featureControls['features-form'].handlers.submit({ preventDefault() {} });
  assert.match(featureControls['feature-error'].textContent, /povinný|100/);
  const maximumFeatures = Array.from({ length: 100 }, (_, index) => ({ name: `Schopnost ${index}`, note: '' }));
  const maximum = await page(`?character_id=${id}`, { ...base, features: maximumFeatures }, null, false, true, {}, [{ section_id: 'features', is_visible: true }]);
  assert.equal(maximum.elements['feature-save'].disabled, true);
  assert.match(maximum.elements['features-status'].textContent, /100/);
  {
  const extension = { name: 'Léčivý dotek', note: 'Léčení dotykem.', reminder: 'Mohu léčit kamaráda.', counter: { max: 5, current: 2 } };
  const featureVisibility = [{ section_id: 'features', is_visible: true }];
  const preserved = await page(`?character_id=${id}`, { ...base, features: [extension] }, null, false, true, {}, featureVisibility);
  const pe = preserved.elements;
  assert.equal(preserved.writes.length, 0, 'loading never writes features');
  const submitFeature = () => pe['features-form'].handlers.submit({ preventDefault() {} });
  pe['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
  pe['feature-note'].value = 'Nová poznámka.';
  await submitFeature();
  assert.deepEqual(JSON.parse(JSON.stringify(preserved.writes.at(-1).features[0])), { ...extension, note: 'Nová poznámka.' });
  pe['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
  pe['feature-name'].value = 'Nový název';
  await submitFeature();
  assert.deepEqual(JSON.parse(JSON.stringify(preserved.writes.at(-1).features[0])), { ...extension, name: 'Nový název', note: 'Nová poznámka.' });
  const expectedExtended = JSON.parse(JSON.stringify(preserved.writes.at(-1).features[0]));
  pe['feature-name'].value = 'Jiná';
  await submitFeature();
  assert.deepEqual(JSON.parse(JSON.stringify(preserved.writes.at(-1).features)), [expectedExtended, { name: 'Jiná', note: '' }]);
  await pe['character-features'].children[1].children.find(node => node.className === 'feature-item-actions').children[1].handlers.click();
  assert.deepEqual(JSON.parse(JSON.stringify(preserved.writes.at(-1).features)), [expectedExtended]);
  // The next operation must use what the server confirmed, not what was submitted.
  preserved.control.confirmedFeatures = [{ ...expectedExtended, note: 'Potvrzeno serverem' }];
  pe['feature-name'].value = 'Další';
  await submitFeature();
  preserved.control.confirmedFeatures = null;
  pe['feature-name'].value = 'Poslední';
  await submitFeature();
  assert.equal(preserved.writes.at(-1).features[0].note, 'Potvrzeno serverem');
  for (const bad of [null, {}, [extension, { name: 'Vadná' }], [extension, { ...extension, extra: 1 }]]) {
    const invalid = await page(`?character_id=${id}`, { ...base, features: bad }, null, false, true, {}, featureVisibility);
    assert.match(invalid.elements['character-features'].textContent, /Neplatná/);
    assert.equal(invalid.elements['feature-save'].disabled, true);
    await invalid.elements['features-form'].handlers.submit({ preventDefault() {} });
    assert.equal(invalid.writes.length, 0);
  }
  // A committed write with a lost response: refresh only, never silently replay the old index.
  const uncertain = await page(`?character_id=${id}`, { ...base, features: [extension] }, null, false, true, {}, featureVisibility);
  const ue = uncertain.elements;
  ue['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
  ue['feature-note'].value = 'Rozepsaná změna';
  uncertain.control.commitThenError = true;
  await ue['features-form'].handlers.submit({ preventDefault() {} });
  uncertain.control.commitThenError = false;
  uncertain.row.features = [{ name: 'Vložená jinde', note: '' }, extension];
  const requestsBeforeRefresh = uncertain.rpcCalls.length;
  await ue['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(uncertain.rpcCalls.length, requestsBeforeRefresh + 1);
  assert.equal(uncertain.rpcCalls.at(-1).name, 'player_character');
  assert.equal(ue['feature-note'].value, 'Rozepsaná změna');
  await ue['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(uncertain.writes.length, 0, 'stale index cannot be replayed');
  ue['character-features'].children[1].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
  assert.equal(ue['feature-note'].value, 'Rozepsaná změna');
  await ue['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(uncertain.writes.at(-1).features[1].note, 'Rozepsaná změna');
  assert.equal(uncertain.writes.at(-1).features[0].name, 'Vložená jinde');
  // Whole-row replies from unrelated fields may arrive late in either direction.
  const isolated = await page(`?character_id=${id}`, { ...base, features: [extension], current_hp: 5, max_hp: 10 }, null, false, true, {}, featureVisibility);
  const ie = isolated.elements;
  let releaseHp;
  isolated.control.replyWait = { current_hp: new Promise(resolve => { releaseHp = resolve; }) };
  const hpWrite = ie['hp-plus'].handlers.click();
  ie['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
  ie['feature-note'].value = 'Novější schopnosti';
  await ie['features-form'].handlers.submit({ preventDefault() {} });
  releaseHp(); await hpWrite;
  ie['feature-name'].value = 'Další schopnost';
  await ie['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(isolated.writes.at(-1).features[0].note, 'Novější schopnosti');
  let releaseFeatures;
  isolated.control.replyWait = { features: new Promise(resolve => { releaseFeatures = resolve; }) };
  ie['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
  ie['feature-note'].value = 'Jiný souběh';
  const featureWrite = ie['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(ie['character-features'].children[1].children.find(node => node.className === 'feature-item-actions').children[1].disabled, true);
  const beforeBlocked = isolated.rpcCalls.length;
  await ie['character-features'].children[1].children.find(node => node.className === 'feature-item-actions').children[1].handlers.click();
  await ie['features-form'].handlers.submit({ preventDefault() {} });
  assert.equal(isolated.rpcCalls.length, beforeBlocked, 'other feature writes are blocked without a queue');
  await ie['hp-plus'].handlers.click();
  releaseFeatures(); await featureWrite;
  await ie['hp-plus'].handlers.click();
  assert.equal(isolated.writes.at(-1).current_hp, 8, 'feature reply cannot roll back newer local HP');
  }
  {
    const visibility = [{ section_id: 'features', is_visible: true }];
    const original = { name: 'Léčivý dotek', note: 'Poznámka', reminder: 'Zachovat připomínku', counter: {max:5,current:5} };
    const other = {name:'Jiná schopnost',note:'Beze změny',reminder:'Druhá připomínka',counter:{max:1,current:1}};
    const make = async (feature = original, leader = false, settings = visibility) => page(
      `?${leader ? 'mode=leader&' : ''}character_id=${id}`, { ...base, features: [JSON.parse(JSON.stringify(feature)), other] }, null, leader, true, {}, settings);
    const submit = view => view.elements['features-form'].handlers.submit({preventDefault() {}});
    const edit = (view,index=0) => view.elements['character-features'].children[index].children.find(node => node.className === 'feature-item-actions').children[0].handlers.click();
    const toggle = (view,checked) => {
      view.elements['feature-counter-enabled'].checked=checked;
      view.elements['feature-counter-enabled'].handlers.change();
    };
    const counter = (view,index=0) => view.elements['character-features'].children[index].children.find(node => node.className === 'feature-counter');
    const click = (view,action,index=0) => counter(view,index).children[{minus:1,plus:2,restore:3}[action]].handlers.click();
    const plain = {name:'Bez zásoby',note:''};
    const newCounter = await make(plain);
    assert.equal(counter(newCounter),undefined);
    assert.equal(newCounter.elements['feature-counter-enabled'].checked,false);
    assert.equal(newCounter.elements['feature-counter-max'].disabled,true);
    edit(newCounter); toggle(newCounter,true);
    assert.equal(newCounter.elements['feature-counter-max'].disabled,false);
    for (const invalid of ['', '0','101','-1','1.5','text']) {
      newCounter.elements['feature-counter-max'].value=invalid;
      await submit(newCounter);
      assert.equal(newCounter.writes.length,0);
      assert.match(newCounter.elements['feature-error'].textContent,/celé číslo od 1 do 100/);
    }
    newCounter.elements['feature-counter-max'].value='5';
    await submit(newCounter);
    assert.deepEqual(JSON.parse(JSON.stringify(newCounter.row.features[0])), {...plain,counter:{max:5,current:5}});
    assert.equal(counter(newCounter).children[0].textContent,'5/5');
    const empty = await page(`?character_id=${id}`, {...base,features:[]}, null, false, true, {}, visibility);
    empty.elements['feature-name'].value='Nová se zásobou'; toggle(empty,true);
    empty.elements['feature-counter-max'].value='100'; await submit(empty);
    assert.equal(empty.row.features[0].counter.current,100);
    assert.equal(empty.rpcCalls.at(-1).args.p_features_format,'features-v1');

    const view = await make();
    assert.equal(view.writes.length,0);
    assert.equal(counter(view).children[0].textContent,'5/5');
    assert.equal(counter(view).children[2].disabled,true);
    assert.equal(counter(view).children[3].disabled,true);
    assert.match(counter(view).children[1].attributes['aria-label'],/Odečíst jeden bod: Léčivý dotek/);
    await click(view,'plus'); await click(view,'restore');
    assert.equal(view.writes.length,0,'boundary handlers reject even simulated clicks');
    edit(view);
    view.elements['feature-note'].value='Rozepsaná poznámka';
    await click(view,'minus');
    assert.equal(view.elements['feature-note'].value,'Rozepsaná poznámka');
    assert.equal(view.elements['feature-counter-max'].value,'5');
    assert.equal(view.row.features[0].counter.current,4);
    await submit(view);
    assert.equal(view.row.features[0].counter.current,4,'saving text cannot restore an old current');
    assert.equal(view.row.features[0].reminder,original.reminder);
    assert.deepEqual(JSON.parse(JSON.stringify(view.row.features[1])),other);
    edit(view); view.elements['feature-counter-max'].value='10';
    view.elements['feature-note'].value='Další návrh';
    await click(view,'minus'); // 3/5; latest spent = 2
    await submit(view);
    assert.deepEqual(JSON.parse(JSON.stringify(view.row.features[0].counter)),{max:10,current:8});

    for (const [current,oldMax,max,expected] of [[3,5,10,8],[8,10,5,3],[2,10,5,0],[5,5,10,10],[0,5,10,5],[3,5,5,3]]) {
      const resized = await make({...original,counter:{max:oldMax,current}});
      edit(resized); resized.elements['feature-counter-max'].value=String(max); await submit(resized);
      assert.deepEqual(JSON.parse(JSON.stringify(resized.row.features[0].counter)),{max,current:expected});
    }
    const latest = await make();
    edit(latest); latest.elements['feature-note'].value='Zachovat rozepsanou'; latest.elements['feature-counter-max'].value='10';
    await click(latest,'minus'); await submit(latest);
    assert.deepEqual(JSON.parse(JSON.stringify(latest.row.features[0].counter)),{max:10,current:9});
    edit(latest); toggle(latest,false); toggle(latest,true); await submit(latest);
    assert.equal(latest.row.features[0].counter.current,9,'unsaved off/on must not replenish');
    edit(latest); toggle(latest,false); await submit(latest);
    assert.equal(Object.hasOwn(latest.row.features[0],'counter'),false);
    assert.equal(latest.row.features[0].reminder,original.reminder);
    assert.equal(counter(latest),undefined);
    edit(latest); toggle(latest,true); latest.elements['feature-counter-max'].value='5'; await submit(latest);
    assert.equal(latest.row.features[0].counter.current,5);
    edit(latest); toggle(latest,false);
    latest.elements['feature-cancel'].handlers.click();
    assert.equal(latest.row.features[0].counter.current,5,'cancel does not write disabled configuration');

    const spent = await make({...original,counter:{max:1,current:1}});
    await click(spent,'minus');
    assert.equal(counter(spent).children[1].disabled,true);
    const zeroWrites=spent.writes.length;
    await click(spent,'minus'); assert.equal(spent.writes.length,zeroWrites);
    await click(spent,'plus'); assert.equal(spent.row.features[0].counter.current,1);
    await click(spent,'minus'); await click(spent,'restore');
    assert.equal(spent.row.features[0].counter.current,1);
    const partial = await make({...original,counter:{max:5,current:3}});
    await click(partial,'restore'); assert.equal(partial.row.features[0].counter.current,5);

    const pending = await make();
    let release;
    pending.control.wait=new Promise(resolve=>{release=resolve;});
    const first=click(pending,'minus');
    const requestCount=pending.rpcCalls.length;
    assert.equal(counter(pending,1).children[1].disabled,true);
    assert.equal(pending.elements['feature-counter-enabled'].disabled,true);
    await click(pending,'minus'); await click(pending,'restore'); await click(pending,'minus',1); await submit(pending);
    assert.equal(pending.rpcCalls.length,requestCount,'no parallel writes or hidden queue');
    release(); await first; pending.control.wait=null;
    assert.equal(pending.row.features[0].counter.current,4);
    pending.control.confirmedFeatures=[{...original,counter:{max:5,current:2}},other];
    await click(pending,'minus');
    assert.equal(counter(pending).children[0].textContent,'2/5');
    pending.control.confirmedFeatures=null;
    await click(pending,'minus'); assert.equal(pending.row.features[0].counter.current,1);
    const reloaded=await page(`?character_id=${id}`, pending.row,null,false,true,{},visibility);
    assert.equal(counter(reloaded).children[0].textContent,'1/5','mocked persistence after reload');

    const failed=await make(); edit(failed);
    failed.elements['feature-note'].value='Neztratit'; failed.elements['feature-counter-max'].value='10';
    failed.control.error={code:'network'};
    await click(failed,'minus');
    assert.equal(counter(failed).children[0].textContent,'5/5');
    assert.equal(failed.elements['feature-note'].value,'Neztratit');
    assert.equal(failed.elements['feature-counter-max'].value,'10');
    const afterFailure=failed.rpcCalls.length;
    // Failed refresh is a read, not another write.
    failed.control.readError={code:'network'};
    await click(failed,'minus');
    assert.equal(failed.rpcCalls.at(-1).name,'player_character');
    assert.equal(failed.rpcCalls.length,afterFailure+1);
    assert.equal(failed.writes.length,0);
    await click(failed,'minus');
    assert.equal(failed.rpcCalls.at(-1).name,'player_character');
    assert.equal(failed.writes.length,0,'failed reads leave writes blocked');
    failed.control.readError=null; failed.control.error=null;
    await click(failed,'minus');
    assert.equal(counter(failed).children[0].textContent,'5/5');
    assert.equal(failed.elements['feature-note'].value,'Neztratit');

    const lost=await make(); edit(lost); lost.elements['feature-note'].value='Návrh zůstane';
    lost.control.commitThenError=true;
    await click(lost,'minus');
    assert.equal(counter(lost).children[0].textContent,'5/5','unconfirmed decrement is not displayed as saved');
    lost.control.commitThenError=false;
    const beforeRefresh=lost.rpcCalls.length;
    await click(lost,'minus');
    assert.equal(lost.rpcCalls.length,beforeRefresh+1);
    assert.equal(lost.rpcCalls.at(-1).name,'player_character');
    assert.equal(counter(lost).children[0].textContent,'4/5','refresh does not decrement again');
    assert.equal(lost.elements['feature-note'].value,'Návrh zůstane');
    edit(lost); // Reconfirm the draft's target after loading a changed list.
    assert.equal(lost.elements['feature-note'].value,'Návrh zůstane');
    await click(lost,'minus'); assert.equal(lost.row.features[0].counter.current,3);
    await submit(lost); assert.equal(lost.row.features[0].counter.current,3);

    const leader=await make(original,true);
    assert.equal(counter(leader).children.length,1,'leader sees only the value');
    assert.equal(leader.elements['features-form'].hidden,true);
    await submit(leader); assert.equal(leader.writes.length,0);
    const hidden=await make(original,false,[{section_id:'features',is_visible:false}]);
    assert.equal(hidden.elements.features.hidden,true);
    assert.equal(hidden.writes.length,0);
    const visibleAgain=await page(`?character_id=${id}`,hidden.row,null,false,true,{},visibility);
    assert.equal(counter(visibleAgain).children[0].textContent,'5/5');
    const keyboard=await make({...original,counter:{max:1,current:1}});
    const minus=counter(keyboard).children[1];
    keyboard.document.body={}; keyboard.document.activeElement=minus;
    let releaseFocus;
    keyboard.control.wait=new Promise(resolve=>{releaseFocus=resolve;});
    const keyboardWrite=minus.handlers.click();
    keyboard.document.activeElement=keyboard.document.body; // Native DOM removes the focused button during render.
    releaseFocus(); await keyboardWrite;
    assert.equal(counter(keyboard).children[0].focused,true,'focus falls back to value at exhausted boundary');
    const shifted=await page(`?character_id=${id}`,{...base,features:[plain,original,other]},null,false,true,{},visibility);
    edit(shifted,1); shifted.elements['feature-note'].value='Návrh po odstranění jiné';
    shifted.elements['feature-counter-max'].value='10';
    await shifted.elements['character-features'].children[0].children.find(node => node.className === 'feature-item-actions').children[1].handlers.click();
    assert.equal(shifted.elements['feature-note'].value,'Návrh po odstranění jiné');
    await click(shifted,'minus'); await submit(shifted);
    assert.equal(shifted.row.features[0].name,original.name);
    assert.deepEqual(JSON.parse(JSON.stringify(shifted.row.features[0].counter)),{max:10,current:9});
    assert.equal(shifted.row.features[1].name,other.name);
    // Stable configuration input and compact controls are present in actual markup/styles.
    const markup=readFileSync(resolve(__dirname,'../public/character.html'),'utf8');
    assert.match(markup,/id="feature-counter-max" type="number" min="1" max="100" step="1"/);
    assert.match(markup,/for="feature-counter-enabled"/);
    const style=readFileSync(resolve(__dirname,'../public/styles.css'),'utf8');
    assert.match(style,/\.feature-counter \{[^}]*flex-wrap: wrap/);
    assert.match(style,/\.feature-counter button \{[^}]*min-width: 44px; min-height: 44px/);
    assert.match(style,/#features :is\(button, input, textarea, output\):focus-visible/);
  }
  {
    const vis=[{section_id:'features',is_visible:true}];
    const initial={name:'Schopnost',note:'Běžná poznámka',counter:{max:5,current:5}};
    const make=async(feature=initial)=>page(`?character_id=${id}`,{...base,features:[feature,{name:'Další',note:''}]},null,false,true,{},vis);
    const actions=(v,i=0)=>v.elements['character-features'].children[i].children.find(n=>n.className==='feature-item-actions');
    const edit=(v,i=0)=>actions(v,i).children[0].handlers.click();
    const submit=v=>v.elements['features-form'].handlers.submit({preventDefault(){}});
    const reminder=(v,i=0)=>v.elements['character-features'].children[i].children.find(n=>n.className==='feature-reminder');
    const counter=v=>v.elements['character-features'].children[0].children.find(n=>n.className==='feature-counter');
    const type=(v,text)=>{v.elements['feature-reminder'].value=text;v.elements['feature-reminder'].handlers.input();};
    const v=await make(); assert.equal(reminder(v),undefined); assert.equal(v.writes.length,0);
    edit(v); assert.equal(v.elements['feature-reminder'].value,'');
    const unsafe='  <script>text</script>\n<img src=x onerror=alert(1)> 🌟  ';
    type(v,unsafe); await submit(v);
    assert.equal(v.row.features[0].reminder,unsafe);
    assert.equal(v.row.features[0].note,initial.note);
    assert.equal(reminder(v).children[0].textContent,'Moje připomínka');
    assert.equal(reminder(v).children[1].textContent,unsafe);
    assert.equal(reminder(v).children[1].children.length,0,'HTML is literal text');
    edit(v); assert.equal(v.elements['feature-reminder'].value,unsafe);
    type(v,'🌟'.repeat(301)); assert.equal(v.elements['feature-reminder-count'].textContent,'301/300');
    const before=v.rpcCalls.length; await submit(v); assert.equal(v.rpcCalls.length,before);
    assert.equal(v.elements['feature-error'].textContent,'Připomínka může mít nejvýše 300 znaků.');
    type(v,'🌟'.repeat(300)); await submit(v); assert.equal([...v.row.features[0].reminder].length,300);
    for(const text of ['', '\u00a0\u2003\u202f\ufeff\n']) {
      edit(v); type(v,text); await submit(v);
      assert.equal(Object.hasOwn(v.row.features[0],'reminder'),false); assert.equal(reminder(v),undefined);
      assert.equal(v.row.features[0].counter.current,5);
    }
    edit(v); type(v,'\u00a0'.repeat(301)); const count=v.writes.length; await submit(v); assert.equal(v.writes.length,count);
    v.elements['feature-cancel'].handlers.click(); assert.equal(v.elements['feature-reminder'].value,'');
    const created=await page(`?character_id=${id}`,{...base,features:[]},null,false,true,{},vis);
    created.elements['feature-name'].value='Nová'; type(created,'Pouze připomínka'); await submit(created);
    assert.equal(created.row.features[0].reminder,'Pouze připomínka'); assert.equal(created.row.features[0].counter,undefined);
    const loaded=await page(`?character_id=${id}`,created.row,null,false,true,{},vis); assert.equal(reminder(loaded).children[1].textContent,'Pouze připomínka');
    edit(v); type(v,'Rozepsaná'); v.elements['feature-counter-max'].value='10';
    await counter(v).children[1].handlers.click(); assert.equal(v.elements['feature-reminder'].value,'Rozepsaná');
    await submit(v); assert.equal(v.row.features[0].counter.current,9); assert.equal(v.row.features[0].reminder,'Rozepsaná');
    edit(v); type(v,'Nový návrh'); await counter(v).children[1].handlers.click(); await submit(v);
    assert.equal(v.row.features[0].counter.current,8); assert.equal(v.row.features[0].reminder,'Nový návrh');
    await counter(v).children[2].handlers.click(); await counter(v).children[3].handlers.click();
    assert.equal(v.row.features[0].reminder,'Nový návrh');
    edit(v); v.elements['feature-counter-enabled'].checked=false; v.elements['feature-counter-enabled'].handlers.change(); await submit(v);
    assert.equal(v.row.features[0].reminder,'Nový návrh'); assert.equal(v.row.features[0].counter,undefined);
    edit(v); type(v,'Návrh po posunu'); await actions(v,1).children[1].handlers.click(); await submit(v);
    assert.equal(v.row.features[0].reminder,'Návrh po posunu');
    const shifted=await page(`?character_id=${id}`,{...base,features:[{name:'Předchozí',note:''},initial]},null,false,true,{},vis);
    edit(shifted,1); type(shifted,'Posunutý cíl'); await actions(shifted,0).children[1].handlers.click(); await submit(shifted);
    assert.equal(shifted.row.features[0].reminder,'Posunutý cíl');
    edit(v); type(v,'Ztracená odpověď'); v.control.commitThenError=true; await submit(v);
    assert.equal(v.elements['feature-reminder'].value,'Ztracená odpověď'); v.control.commitThenError=false;
    const requests=v.rpcCalls.length; await submit(v); assert.equal(v.rpcCalls.length,requests+1); assert.equal(v.rpcCalls.at(-1).name,'player_character');
    assert.equal(v.elements['feature-reminder'].value,'Ztracená odpověď'); edit(v); await submit(v);
    edit(v); type(v,'Chyba zachová návrh'); v.control.error={code:'network'}; await submit(v);
    assert.equal(v.elements['feature-reminder'].value,'Chyba zachová návrh');
    const pending=await make(); edit(pending); type(pending,'Čekající'); let release;
    pending.control.wait=new Promise(resolve=>{release=resolve;}); const write=submit(pending);
    assert.equal(pending.elements['feature-reminder'].disabled,true); const calls=pending.rpcCalls.length;
    await submit(pending); assert.equal(pending.rpcCalls.length,calls); release(); await write;
    pending.control.wait=null; pending.control.confirmedFeatures=[{...initial,reminder:'Potvrzeno serverem'}];
    edit(pending); type(pending,'Odesláno'); await submit(pending); assert.equal(reminder(pending).children[1].textContent,'Potvrzeno serverem');
    const leader=await page(`?mode=leader&character_id=${id}`,pending.row,null,true);
    assert.equal(reminder(leader).children[1].textContent,'Potvrzeno serverem'); assert.equal(leader.elements['features-form'].hidden,true);
    const hidden=await page(`?character_id=${id}`,pending.row,null,false,true,{},[{section_id:'features',is_visible:false}]);
    assert.equal(hidden.elements.features.hidden,true); assert.equal(hidden.writes.length,0);
    pending.control.confirmedFeatures=null;
    await actions(pending).children[1].handlers.click(); assert.equal(pending.row.features.length,0);
    const markup=readFileSync(resolve(__dirname,'../public/character.html'),'utf8');
    assert.match(markup,/for="feature-reminder">Moje připomínka \(nepovinné\)/);
    assert.doesNotMatch(markup.match(/<textarea id="feature-reminder"[^>]*>/)[0],/maxlength/);
  }
  const filled = await page(`?character_id=${id.toUpperCase()}`, {
    ...base, name: '<img src=x onerror=alert(1)>', race_code: 'elf', subrace_code: 'high_elf', class_code: 'wizard', level: 1, ac: 15, ac_note: 'Kroužková zbroj', portrait_path: '/portraits/a.png',
  });
  assert.equal(filled.elements['character-name'].textContent, '<img src=x onerror=alert(1)>');
  assert.equal(filled.elements['character-race'].textContent, 'Elf (Elf)');
  assert.equal(filled.elements['character-subrace'].textContent, 'Vznešený elf (High Elf)');
  assert.equal(filled.elements['subrace-field'].hidden, false);
  assert.equal(filled.elements['character-class'].textContent, 'Kouzelník (Wizard)');
  assert.equal(filled.elements['character-level'].textContent, 1);
  assert.equal(filled.elements['character-ac'].textContent, 15);
  assert.equal(filled.elements['character-ac_note'].textContent, 'Kroužková zbroj');
  assert.equal(filled.elements.portrait.src, 'https://example.test/signed-image');
  filled.elements.portrait.handlers.load();
  assert.equal(filled.elements['portrait-placeholder'].hidden, true);
  filled.elements.portrait.handlers.error();
  assert.equal(filled.elements['portrait-placeholder'].hidden, false);
  assert.equal(filled.elements.portrait.hidden, true);
  const leaderSubrace = await page(`?mode=leader&character_id=${id}`, { ...base, race_code: 'elf', subrace_code: 'wood_elf' }, null, true);
  assert.equal(leaderSubrace.elements['character-subrace'].textContent, 'Lesní elf (Wood Elf)');
  assert.equal(leaderSubrace.elements['subrace-field'].hidden, false);
  assert.equal(leaderSubrace.elements['edit-subrace'].disabled, true);
  assert.equal(leaderSubrace.elements['edit-subrace'].hidden, true);
  assert.equal(leaderSubrace.elements['edit-toggle'].hidden, true);
  assert.equal(leaderSubrace.writes.length, 0);
  const unknown = await page(`?character_id=${id}`, { ...base, race_code: 'unknown', class_code: '__proto__', portrait_path: 'javascript:alert(1)' });
  assert.equal(unknown.elements['character-race'].textContent, 'Neznámá rasa');
  assert.equal(unknown.elements['character-class'].textContent, 'Neznámé povolání');
  assert.equal(unknown.elements.portrait.src, 'https://example.test/signed-image');
  for (const error of [{ code: '42501', message: 'Denied' }, { code: 'PGRST116', message: 'No row' }]) {
    const failed = await page(`?character_id=${id}`, null, error);
    assert.equal(failed.elements['student-card'].hidden, true);
    assert.match(failed.elements['load-status'].textContent, /Postavu se nepodařilo načíst/);
    assert.ok(failed.logs.length);
  }
  const stored = { ...base, name: 'Test postava' };
  const edit = await page(`?character_id=${id}`, stored);
  const el = edit.elements;
  assert.equal(el['edit-name'].hidden, true);
  for (const key of abilityKeys) {
    assert.equal(el[`edit-${key}`].readOnly, true);
    assert.equal(el[`edit-${key}`].tabIndex, -1);
  }
  el['edit-toggle'].handlers.click();
  for (const key of abilityKeys) {
    assert.equal(el[`edit-${key}`].readOnly, false);
    assert.equal(el[`edit-${key}`].tabIndex, 0);
  }
  assert.equal(el['edit-name'].hidden, false);
  assert.equal(el['character-name'].hidden, true);
  assert.equal(el['close-icon'].hidden, false);
  el['edit-name'].value = 'Rozpracovaný draft';
  el['edit-name'].handlers.input();
  const writesBeforeGuideHelp = edit.writes.length;
  await el['edit-name'].handlers.blur({ relatedTarget: { closest: selector => selector === '[data-study-guide-open-topic]' ? {} : null } });
  assert.equal(edit.writes.length, writesBeforeGuideHelp, 'opening contextual help does not trigger an autosave');
  assert.equal(stored.name, 'Test postava', 'contextual help does not change stored character data');
  assert.equal(el['edit-name'].value, 'Rozpracovaný draft', 'contextual help preserves the active draft');
  assert.equal(el['edit-toggle'].attributes['aria-pressed'], 'true', 'contextual help leaves editing enabled');
  el['edit-name'].value = stored.name;
  el['edit-name'].handlers.input();
  assert.deepEqual(el['edit-race'].children.map(o => o.value), ['', 'human', 'elf', 'halfling', 'dwarf', 'gnome', 'half_elf', 'half_orc', 'tiefling']);
  assert.deepEqual(el['edit-race'].children.map(o => o.textContent), ['— nevybráno —', 'Člověk (Human)', 'Elf (Elf)', 'Půlčík (Halfling)', 'Trpaslík (Dwarf)', 'Gnóm (Gnome)', 'Půlelf (Half-Elf)', 'Půlork (Half-Orc)', 'Tiefling (Tiefling)']);
  assert.equal(el['edit-race'].children.find(o => o.value === 'halfling').textContent, 'Půlčík (Halfling)');
  assert.equal(el['edit-class'].children.length, 13);
  assert.deepEqual(el['edit-class'].children.map(o => o.textContent), ['— nevybráno —', 'Barbar (Barbarian)', 'Bard (Bard)', 'Klerik (Cleric)', 'Druid (Druid)', 'Bojovník (Fighter)', 'Mnich (Monk)', 'Paladin (Paladin)', 'Hraničář (Ranger)', 'Tulák (Rogue)', 'Čaroděj (Sorcerer)', 'Černokněžník (Warlock)', 'Kouzelník (Wizard)']);
  async function change(slot, value) {
    el[`edit-${slot}`].value = value;
    await el[`edit-${slot}`].handlers.blur();
  }
  await change('race', 'elf');
  assert.equal(el['subrace-field'].hidden, false);
  assert.deepEqual(el['edit-subrace'].children.map(option => option.value), ['', 'high_elf', 'wood_elf', 'drow']);
  assert.deepEqual(el['edit-subrace'].children.map(option => option.textContent), ['Vyber podrasu', 'Vznešený elf (High Elf)', 'Lesní elf (Wood Elf)', 'Temný elf / Drow (Dark Elf)']);
  assert.equal(el['edit-subrace'].children[0].textContent, 'Vyber podrasu');
  assert.equal(el['edit-subrace'].children[1].textContent, 'Vznešený elf (High Elf)');
  await change('subrace', 'high_elf');
  assert.deepEqual(edit.writes.at(-1), { subrace_code: 'high_elf' });
  assert.equal(stored.subrace_code, 'high_elf');
  assert.equal((await page(`?character_id=${id}`, stored)).elements['character-subrace'].textContent, 'Vznešený elf (High Elf)');
  await change('race', 'dwarf');
  assert.deepEqual(edit.writes.at(-1), { race_code: 'dwarf' });
  assert.equal(stored.subrace_code, null, 'race RPC clears subrace atomically without a second write');
  assert.deepEqual(el['edit-subrace'].children.map(option => option.value), ['', 'hill_dwarf', 'mountain_dwarf']);
  assert.deepEqual(el['edit-subrace'].children.map(option => option.textContent), ['Vyber podrasu', 'Kopcový trpaslík (Hill Dwarf)', 'Horský trpaslík (Mountain Dwarf)']);
  await change('race', 'halfling');
  assert.deepEqual(el['edit-subrace'].children.map(option => option.value), ['', 'lightfoot_halfling', 'stout_halfling']);
  assert.deepEqual(el['edit-subrace'].children.map(option => option.textContent), ['Vyber podrasu', 'Půlčík tichošlápek (Lightfoot Halfling)', 'Půlčík pořízek (Stout Halfling)']);
  await change('race', 'gnome');
  assert.deepEqual(el['edit-subrace'].children.map(option => option.value), ['', 'forest_gnome', 'rock_gnome']);
  assert.deepEqual(el['edit-subrace'].children.map(option => option.textContent), ['Vyber podrasu', 'Lesní gnóm (Forest Gnome)', 'Skalní gnóm (Rock Gnome)']);
  for (const race of ['human', 'half_elf', 'half_orc', 'tiefling']) {
    await change('race', race);
    assert.equal(el['subrace-field'].hidden, true, `${race} has no subrace selector`);
  }
  for (const [slot, value, key, saved] of [
    ['name', 'Eliška', 'name', 'Eliška'], ['race', 'elf', 'race_code', 'elf'],
    ['race', '', 'race_code', null], ['class', 'wizard', 'class_code', 'wizard'],
    ['class', '', 'class_code', null], ['level', '1', 'level', 1], ['level', '20', 'level', 20],
    ['level', '', 'level', null], ['level', '1', 'level', 1],
  ]) {
    await change(slot, value);
    assert.deepEqual(edit.writes.at(-1), { [key]: saved });
    assert.equal(stored[key], saved);
    const reload = await page(`?character_id=${id}`, stored);
    assert.equal(reload.elements[`edit-${slot}`].value, saved ?? '');
    assert.equal(el['save-status'].textContent, 'Uloženo');
  }
  for (const [slot, draft, saved] of [
    ['ac', '15', 15], ['ac_note', 'kožená zbroj + obratnost', 'kožená zbroj + obratnost'],
    ['ac_note', 'Kožená zbroj + obratnost\nDlouhá poznámka: ' + 'ochranné kouzlo '.repeat(20), 'Kožená zbroj + obratnost\nDlouhá poznámka: ' + 'ochranné kouzlo '.repeat(20)],
    ['ac', '16', 16], ['ac', '100', 100], ['ac', '0', 0], ['ac', '', null], ['ac_note', '', null],
  ]) {
    await change(slot, draft);
    assert.equal(stored[slot], saved);
    assert.equal(el['save-status'].textContent, 'Uloženo');
    assert.equal((await page(`?character_id=${id}`, stored)).elements[`edit-${slot}`].value, saved ?? '');
  }
  const acWrites = edit.writes.length;
  for (const invalid of ['-1', '1.5', 'abc']) {
    await change('ac', invalid);
    assert.match(el['error-ac'].textContent, /celé číslo/);
  }
  assert.equal(edit.writes.length, acWrites);
  for (const [slot, draft, saved] of [['ac', '17', 17], ['ac_note', '<b>štít</b>', '<b>štít</b>']]) {
    edit.control.error = new Error('Simulated server error');
    await change(slot, draft);
    assert.equal(el[`edit-${slot}`].value, draft);
    assert.equal(el['save-status'].textContent, 'Nepodařilo se uložit');
    assert.equal(stored[slot], null);
    assert.equal((await page(`?character_id=${id}`, stored)).elements[`edit-${slot}`].value, '');
    edit.control.error = null;
    let finishAc;
    edit.control.wait = new Promise(resolve => { finishAc = resolve; });
    const retry = el[`edit-${slot}`].handlers.blur();
    assert.equal(el['save-status'].textContent, 'Ukládám…');
    finishAc(); await retry;
    edit.control.wait = null;
    assert.equal(el['save-status'].textContent, 'Uloženo');
    assert.equal(stored[slot], saved);
    assert.equal(el[`character-${slot}`].textContent, saved);
    assert.equal((await page(`?character_id=${id}`, stored)).elements[`edit-${slot}`].value, saved);
  }
  const count = edit.writes.length;
  await change('name', 'Eliška');
  for (const value of ['', '   ']) {
    await change('name', value);
    assert.match(el['error-name'].textContent, /nemůže být prázdné/);
    assert.equal(el['edit-name'].value, 'Eliška');
  }
  for (const value of ['0', '21', '1.5', 'abc']) {
    await change('level', value);
    assert.match(el['error-level'].textContent, /celé číslo/);
    assert.equal(el['edit-level'].value, 1);
  }
  // Prohlížeč může neplatné číslo vrátit jako prázdný string + badInput.
  el['edit-level'].validity.badInput = true;
  await change('level', '');
  el['edit-level'].validity.badInput = false;
  assert.equal(edit.writes.length, count);
  // Opravený vstup smaže validaci okamžitě, ještě před blur, bez zápisu.
  el['edit-name'].value = 'Eliška';
  el['edit-name'].handlers.input();
  assert.equal(el['error-name'].textContent, '');
  assert.equal(el['edit-name'].attributes['aria-invalid'], 'false');
  el['edit-level'].value = '21';
  el['edit-level'].handlers.input();
  assert.match(el['error-level'].textContent, /celé číslo/);
  el['edit-level'].value = '1';
  el['edit-level'].handlers.input();
  assert.equal(el['error-level'].textContent, '');
  await change('name', '');
  await change('level', '21');
  el['edit-toggle'].handlers.click();
  for (const slot of ['name', 'level']) {
    assert.equal(el[`error-${slot}`].textContent, '');
    assert.equal(el[`edit-${slot}`].attributes['aria-invalid'], 'false');
  }
  el['edit-toggle'].handlers.click();
  assert.equal(el['error-name'].textContent, '');
  assert.equal(el['error-level'].textContent, '');
  assert.equal(edit.writes.length, count);
  edit.control.error = { code: '42501', message: 'Denied' };
  await change('name', 'Neuložené jméno');
  assert.equal(el['save-status'].textContent, 'Nepodařilo se uložit');
  assert.equal(el['edit-name'].value, 'Neuložené jméno');
  assert.equal((await page(`?character_id=${id}`, stored)).elements['edit-name'].value, 'Eliška');
  assert.equal(el['character-name'].textContent, 'Eliška');
  assert.ok(edit.logs.length);
  el['edit-name'].handlers.input();
  el['edit-toggle'].handlers.click();
  assert.equal(el['edit-name'].hidden, false, 'failed draft remains accessible after closing editing');
  assert.match(el['error-name'].textContent, /Nepodařilo se uložit/);
  assert.equal(el['save-status'].textContent, 'Nepodařilo se uložit');
  el['edit-toggle'].handlers.click();
  edit.control.error = null;
  await el['edit-name'].handlers.blur();
  assert.equal(stored.name, 'Neuložené jméno', 'blur retries without retyping');
  assert.equal(el['save-status'].textContent, 'Uloženo');
  assert.equal((await page(`?character_id=${id}`, stored)).elements['edit-name'].value, 'Neuložené jméno');
  let release;
  edit.control.wait = new Promise(resolve => { release = resolve; });
  const saving = change('name', 'Nové jméno');
  assert.equal(el['edit-name'].disabled, true);
  assert.equal(el['save-status'].textContent, 'Ukládám…');
  el['edit-toggle'].handlers.click();
  assert.equal(el['edit-name'].hidden, true);
  release(); await saving;
  assert.equal(el['character-name'].textContent, 'Nové jméno');
  assert.equal(el['edit-name'].disabled, false);
  assert.equal(el['save-status'].textContent, 'Uloženo');
  assert.equal(el['edit-toggle'].attributes['aria-pressed'], 'false');
  edit.control.wait = null;
  el['edit-toggle'].handlers.click();
  let finishFirst;
  edit.control.wait = new Promise(resolve => { finishFirst = resolve; });
  const first = change('race', 'elf');
  edit.control.wait = null;
  await change('class', 'wizard');
  assert.equal(el['save-status'].textContent, 'Ukládám…');
  finishFirst(); await first;
  assert.equal(el['character-race'].textContent, 'Elf (Elf)');
  assert.equal(el['character-class'].textContent, 'Kouzelník (Wizard)');
  assert.equal(el['save-status'].textContent, 'Uloženo');
  // Úspěch jiného pole nesmí zamaskovat předchozí selhání.
  edit.control.error = { code: '23514', message: 'Rejected' };
  await change('level', '2');
  edit.control.error = null;
  await change('race', 'human');
  assert.equal(el['save-status'].textContent, 'Nepodařilo se uložit');
  assert.equal(el['edit-level'].value, '2');
  // Odpověď s chybou může přijít až po zavření editace.
  const lateRow = { ...base, level: 1, current_hp: 8, max_hp: 12 };
  const late = await page(`?character_id=${id}`, lateRow);
  const le = late.elements;
  le['edit-toggle'].handlers.click();
  le['edit-level'].value = '3';
  let finishLate;
  late.control.wait = new Promise(resolve => { finishLate = resolve; });
  late.control.error = new Error('Network failure');
  const lateSave = le['edit-level'].handlers.blur();
  le['edit-toggle'].handlers.click();
  finishLate(); await lateSave;
  assert.equal(le['edit-level'].value, '3');
  assert.equal(le['edit-level'].hidden, false);
  assert.equal(lateRow.level, 1);
  late.control.wait = null;
  late.control.error = null;
  await le['edit-level'].handlers.blur();
  assert.equal(lateRow.level, 3);
  assert.equal(le['character-proficiency-bonus'].textContent, '+2');
  assert.equal(le['save-status'].textContent, 'Uloženo');
  assert.equal(le['edit-level'].hidden, true);
  // HP tlačítka vycházejí z confirmed hodnoty a nesmažou neuložené pole.
  le['edit-toggle'].handlers.click();
  le['edit-current_hp'].value = '4';
  late.control.error = new Error('Network failure');
  await le['edit-current_hp'].handlers.blur();
  await le['hp-minus'].handlers.click();
  assert.equal(lateRow.current_hp, 8);
  assert.equal(le['character-current_hp'].textContent, 8);
  assert.equal(le['edit-current_hp'].value, '4');
  late.control.error = null;
  await le['hp-minus'].handlers.click();
  assert.equal(lateRow.current_hp, 7);
  assert.equal(le['edit-current_hp'].value, '4');
  assert.equal(le['save-status'].textContent, 'Nepodařilo se uložit');
  await le['edit-current_hp'].handlers.blur();
  assert.equal(lateRow.current_hp, 4);
  assert.equal(le['save-status'].textContent, 'Uloženo');
  assert.equal((await page(`?character_id=${id}`, lateRow)).elements['character-current_hp'].textContent, 4);
  // NULL je také draft; retry nesmí vyžadovat zadání jiné hodnoty.
  late.control.error = new Error('Network failure');
  le['edit-level'].value = '';
  await le['edit-level'].handlers.blur();
  assert.equal(le['edit-level'].value, '');
  assert.equal(lateRow.level, 3);
  late.control.error = null;
  await le['edit-level'].handlers.blur();
  assert.equal(lateRow.level, null);
  assert.equal(le['save-status'].textContent, 'Uloženo');
  const scores = { ...base };
  const abilityPage = await page(`?character_id=${id}`, scores);
  const ae = abilityPage.elements;
  assert.equal(ae.abilities.hidden, false);
  for (const key of abilityKeys) {
    assert.equal(ae[`edit-${key}`].hidden, false);
    assert.equal(ae[`edit-${key}`].value, '');
    assert.equal(ae[`modifier-${key}`].textContent, '');
    for (const [value, modifier] of [[1, '-5'], [8, '-1'], [9, '-1'], [10, '0'], [11, '0'], [12, '+1'], [15, '+2'], [20, '+5']]) {
      ae[`edit-${key}`].value = String(value);
      ae[`edit-${key}`].handlers.input();
      assert.equal(ae[`modifier-${key}`].textContent, modifier);
      await ae[`edit-${key}`].handlers.blur();
      assert.deepEqual(abilityPage.writes.at(-1), { [key]: value });
      const reloaded = await page(`?character_id=${id}`, scores);
      assert.equal(reloaded.elements[`modifier-${key}`].textContent, modifier);
    }
    const writesBefore = abilityPage.writes.length;
    await ae[`edit-${key}`].handlers.blur();
    assert.equal(abilityPage.writes.length, writesBefore);
    for (const invalid of ['0', '21', '-5', '12.5', 'abc']) {
      ae[`edit-${key}`].value = invalid;
      await ae[`edit-${key}`].handlers.blur();
      assert.equal(ae[`edit-${key}`].value, 20);
      assert.equal(ae[`modifier-${key}`].textContent, '+5');
      assert.match(ae[`error-${key}`].textContent, /celé číslo/);
      ae[`edit-${key}`].handlers.input();
      assert.equal(ae[`error-${key}`].textContent, '');
    }
    assert.equal(abilityPage.writes.length, writesBefore);
    ae[`edit-${key}`].value = '';
    ae[`edit-${key}`].validity.badInput = true;
    await ae[`edit-${key}`].handlers.blur();
    assert.equal(abilityPage.writes.length, writesBefore);
    ae[`edit-${key}`].validity.badInput = false;
    ae[`edit-${key}`].value = '';
    ae[`edit-${key}`].handlers.input();
    await ae[`edit-${key}`].handlers.blur();
    assert.equal(scores[key], null);
    assert.equal(ae[`modifier-${key}`].textContent, '');
    assert.equal((await page(`?character_id=${id}`, scores)).elements[`edit-${key}`].value, '');
  }
  scores.str = 15;
  const failedAbility = await page(`?character_id=${id}`, scores);
  failedAbility.control.error = { code: '42501', message: 'Denied' };
  failedAbility.elements['edit-str'].value = '16';
  failedAbility.elements['edit-str'].handlers.input();
  assert.equal(failedAbility.elements['modifier-str'].textContent, '+3');
  await failedAbility.elements['edit-str'].handlers.blur();
  assert.equal(failedAbility.elements['edit-str'].value, '16');
  assert.equal(failedAbility.elements['modifier-str'].textContent, '+3');
  assert.equal(failedAbility.elements['save-status'].textContent, 'Nepodařilo se uložit');
  assert.ok(failedAbility.logs.length);
  ae['edit-toggle'].handlers.click();
  ae['edit-str'].value = '21';
  await ae['edit-str'].handlers.blur();
  assert.match(ae['error-str'].textContent, /celé číslo/);
  const writesBeforeClosing = abilityPage.writes.length;
  ae['edit-toggle'].handlers.click();
  assert.equal(ae['edit-str'].hidden, false);
  assert.equal(ae['edit-str'].readOnly, true);
  assert.equal(ae['error-str'].textContent, '');
  assert.equal(ae['edit-str'].attributes['aria-invalid'], 'false');
  assert.equal(abilityPage.writes.length, writesBeforeClosing);
  const resourceRow = { ...base, level: 1, xp: 100, current_hp: 8, max_hp: 12 };
  const resources = await page(`?character_id=${id}`, resourceRow);
  const re = resources.elements;
  assert.equal(re['xp-next'].textContent, 'Do další úrovně: 200');
  async function deltaHp(value) {
    re['hp-delta'].value = value.replace(/^[+-]/, '');
    await re[value.startsWith('-') ? 'hp-minus' : 'hp-plus'].handlers.click();
  }
  await deltaHp('-5'); assert.equal(resourceRow.current_hp, 3);
  await deltaHp('+3'); assert.equal(resourceRow.current_hp, 6);
  await deltaHp('-50'); assert.equal(resourceRow.current_hp, 0);
  await deltaHp('+50'); assert.equal(resourceRow.current_hp, 12);
  let resourceWrites = resources.writes.length;
  await deltaHp('+1'); assert.equal(resources.writes.length, resourceWrites);
  for (const value of ['abc', '2.5', '+2.5', '0', '']) await deltaHp(value);
  assert.equal(resources.writes.length, resourceWrites);
  re['hp-delta'].value = '1'; re['hp-delta'].handlers.input();
  assert.equal(re['hp-error'].textContent, '');
  re['edit-toggle'].handlers.click();
  async function resourceChange(key, value) {
    re[`edit-${key}`].value = value;
    await re[`edit-${key}`].handlers.blur();
  }
  await resourceChange('xp', '350');
  assert.equal(resourceRow.level, 1);
  assert.match(re['xp-next'].textContent, /dost XP/);
  await resourceChange('xp', ''); assert.equal(resourceRow.xp, null);
  assert.equal(re['xp-next'].textContent, '');
  await resourceChange('xp', '0'); assert.equal(resourceRow.xp, 0);
  resourceWrites = resources.writes.length;
  for (const value of ['-1', '1.5', 'abc']) await resourceChange('xp', value);
  assert.equal(resources.writes.length, resourceWrites);
  await resourceChange('max_hp', '10');
  assert.deepEqual(resources.writes.at(-1), { max_hp: 10 });
  assert.equal(resourceRow.current_hp, 10);
  resources.control.error = { code: '42501', message: 'Denied' };
  await resourceChange('max_hp', '5');
  assert.equal(re['edit-max_hp'].value, '5');
  assert.equal(re['character-current_hp'].textContent, 10);
  assert.equal(resourceRow.max_hp, 10);
  assert.equal(re['save-status'].textContent, 'Nepodařilo se uložit');
  await deltaHp('-3'); assert.equal(resourceRow.current_hp, 10);
  resources.control.error = null;
  resourceWrites = resources.writes.length;
  for (const [key, value] of [['max_hp', '-1'], ['current_hp', '-1'], ['current_hp', '11']]) await resourceChange(key, value);
  assert.equal(resources.writes.length, resourceWrites);
  re['edit-current_hp'].value = '8'; re['edit-current_hp'].handlers.input();
  assert.equal(re['error-current_hp'].textContent, '');
  await resourceChange('current_hp', '');
  assert.equal(re['hp-delta'].disabled, true);
  assert.match(re['hp-hint'].textContent, /aktuální HP/);
  await resourceChange('max_hp', '');
  assert.match(re['hp-hint'].textContent, /maximální HP/);
  resourceWrites = resources.writes.length;
  await resourceChange('current_hp', '1'); await deltaHp('+1');
  assert.equal(resources.writes.length, resourceWrites);
  await resourceChange('max_hp', '12');
  assert.equal(resourceRow.current_hp, null);
  await resourceChange('current_hp', '8');
  assert.equal(re['hp-delta'].disabled, false);
  let finishHp;
  resources.control.wait = new Promise(resolve => { finishHp = resolve; });
  const pendingHp = resourceChange('max_hp', '6');
  assert.equal(re['edit-current_hp'].disabled, true);
  resourceWrites = resources.writes.length;
  await deltaHp('-5');
  assert.equal(resources.writes.length, resourceWrites);
  finishHp(); await pendingHp;
  assert.equal(resourceRow.current_hp, 6);
  const reloadResources = await page(`?character_id=${id}`, resourceRow);
  assert.equal(reloadResources.elements['character-max_hp'].textContent, 6);
  assert.equal(reloadResources.elements['character-current_hp'].textContent, 6);
  for (const [level, threshold] of [[1,300],[2,900],[3,2700],[4,6500],[5,14000],[6,23000],[7,34000],[8,48000],[9,64000],[10,85000],[11,100000],[12,120000],[13,140000],[14,165000],[15,195000],[16,225000],[17,265000],[18,305000],[19,355000]]) {
    const thresholdPage = await page(`?character_id=${id}`, { ...base, level, xp: 0 });
    assert.equal(thresholdPage.elements['xp-next'].textContent, `Do další úrovně: ${threshold}`);
    for (const [xp, expected] of [[threshold - 1, 'Do další úrovně: 1'], [threshold, 'Máš dost XP na další úroveň.'], [threshold + 1, 'Máš dost XP na další úroveň.']]) {
      const boundaryPage = await page(`?character_id=${id}`, { ...base, level, xp });
      assert.equal(boundaryPage.elements['xp-next'].textContent, expected, `XP boundary ${threshold} at level ${level}: ${xp}`);
      assert.equal(boundaryPage.elements['character-level'].textContent, level, 'XP never changes level automatically');
      assert.equal(boundaryPage.writes.length, 0, 'XP display never writes or levels up');
    }
  }
  for (const level of [null, 20]) assert.equal((await page(`?character_id=${id}`, { ...base, level, xp: 500 })).elements['xp-next'].textContent, '');
  const pairs = { barbarian: ['str','con'], bard: ['dex','cha'], fighter: ['str','con'], sorcerer: ['con','cha'], warlock: ['wis','cha'], druid: ['int','wis'], ranger: ['str','dex'], cleric: ['wis','cha'], wizard: ['int','wis'], monk: ['str','dex'], paladin: ['wis','cha'], rogue: ['dex','int'] };
  for (const [class_code, proficient] of Object.entries(pairs)) {
    for (const [level, pb] of [[null,0],[1,2],[4,2],[5,3],[8,3],[9,4],[12,4],[13,5],[16,5],[17,6],[20,6]]) {
      const saves = await page(`?character_id=${id}`, { ...base, class_code, level, ...Object.fromEntries(abilityKeys.map(key => [key,16])) });
      for (const key of abilityKeys) {
        assert.equal(saves.elements[`save-${key}`].textContent, `+${3 + (proficient.includes(key) ? pb : 0)}`);
        assert.equal(saves.elements[`save-proficiency-${key}`].hidden, !proficient.includes(key));
      }
      assert.equal(saves.writes.length, 0);
    }
  }
  for (const class_code of [null, 'unknown']) {
    const saves = await page(`?character_id=${id}`, { ...base, class_code, level: 3, str:16, dex:8, con:10 });
    assert.equal(saves.elements['save-str'].textContent, '+3');
    assert.equal(saves.elements['save-dex'].textContent, '-1');
    assert.equal(saves.elements['save-con'].textContent, '0');
    assert.equal(saves.elements['save-wis'].textContent, '');
    assert.equal(saves.elements['save-proficiency-str'].hidden, true);
  }
  const saveRow = { ...base, class_code: 'barbarian', level: 1, str: 16, con: 14, dex:12 };
  const saves = await page(`?character_id=${id}`, saveRow);
  const se = saves.elements;
  assert.equal(se['save-str'].textContent, '+5');
  assert.equal(se['save-con'].textContent, '+4');
  assert.equal(se['save-dex'].textContent, '+1');
  se['edit-toggle'].handlers.click();
  se['edit-str'].value = '18'; se['edit-str'].handlers.input();
  assert.equal(se['save-str'].textContent, '+6');
  assert.equal(saves.writes.length, 0);
  saves.control.error = { code: '42501', message: 'Denied' };
  await se['edit-str'].handlers.blur();
  assert.equal(se['save-str'].textContent, '+6');
  saves.control.error = null;
  se['edit-level'].value = '5';
  se['edit-level'].handlers.input();
  assert.equal(se['save-str'].textContent, '+6');
  await se['edit-level'].handlers.blur();
  assert.equal(se['save-str'].textContent, '+7');
  se['edit-class'].value = 'bard'; await se['edit-class'].handlers.blur();
  assert.equal(se['save-str'].textContent, '+4');
  assert.equal(se['save-proficiency-str'].hidden, true);
  assert.equal(se['save-dex'].textContent, '+4');
  saves.control.error = { code: '42501', message: 'Denied' };
  se['edit-class'].value = 'fighter'; await se['edit-class'].handlers.blur();
  assert.equal(se['save-proficiency-dex'].hidden, false);
  assert.ok(saves.writes.every(patch => Object.keys(patch).every(key => ['str','level','class_code'].includes(key))));
  const pc = {};
  const portraitRow = { ...base };
  const portraitPage = await page(`?character_id=${id}`, portraitRow, null, false, true, pc);
  const pe = portraitPage.elements;
  assert.equal(portraitPage.portraitCalls.length, 0);
  assert.equal(pe['portrait-controls'].hidden, true, 'portrait controls start hidden in viewing mode');
  pe['edit-toggle'].handlers.click();
  assert.equal(pe['portrait-controls'].hidden, false, 'the existing pencil shows portrait controls');
  assert.equal(pe['portrait-upload'].textContent, 'Nahrát obrázek');
  assert.equal(pe['portrait-remove'].hidden, true);
  pe['portrait-file'].files = [{ name: 'photo.png' }];
  let finishPortrait;
  pc.wait = new Promise(resolve => { finishPortrait = resolve; });
  const uploading = pe['portrait-file'].handlers.change();
  await pe['portrait-file'].handlers.change();
  assert.equal(portraitPage.portraitCalls.length, 1);
  assert.equal(pe['portrait-upload'].disabled, true);
  pe['edit-toggle'].handlers.click();
  assert.equal(pe['portrait-controls'].hidden, true, 'closing the editor hides a pending upload');
  finishPortrait(); await uploading; pc.wait = null;
  assert.equal(pe['portrait-controls'].hidden, true, 'upload completion does not reopen controls');
  pe['edit-toggle'].handlers.click();
  assert.equal(pe['portrait-controls'].hidden, false);
  assert.equal(pe['portrait-remove'].hidden, false);
  assert.deepEqual(portraitPage.portraitCalls.map(c => c[0]), ['upload', 'read']);
  assert.equal(pe.portrait.src, 'https://example.test/signed-image');
  assert.equal(pe['portrait-upload'].textContent, 'Změnit obrázek');
  pc.writeError = { status: 403 };
  await pe['portrait-file'].handlers.change();
  assert.equal(pe.portrait.src, 'https://example.test/signed-image');
  assert.match(pe['portrait-status'].textContent, /nezdařila/);
  pc.writeError = { code: 'FILE_TOO_LARGE', message: 'Obrázek je příliš velký. Maximum je 5 MiB.' };
  await pe['portrait-file'].handlers.change();
  assert.equal(pe['portrait-status'].textContent, pc.writeError.message);
  assert.equal(pe['portrait-status'].attributes.class, 'portrait-error');
  assert.equal(pe['portrait-upload'].disabled, false);
  assert.equal(pe['portrait-file'].value, '');
  pc.writeError = null;
  pc.cleanup = true;
  const retryPortrait = pe['portrait-file'].handlers.change();
  assert.equal(pe['portrait-status'].attributes.class, '', 'retry clears portrait error style');
  await retryPortrait;
  assert.match(pe['portrait-status'].textContent, /úklid/);
  assert.equal(pe['portrait-status'].attributes.class, '');
  assert.equal(portraitPage.portraitCalls.filter(c => c[0] === 'upload').length, 4);
  await pe['portrait-remove'].handlers.click();
  assert.equal(pe.portrait.src, undefined);
  assert.equal(pe['portrait-placeholder'].hidden, false);
  assert.equal(pe['portrait-remove'].hidden, true);
  assert.equal(portraitPage.writes.length, 0);
  pe['edit-toggle'].handlers.click();
  assert.equal(pe['portrait-controls'].hidden, true, 'closing hides controls without a portrait too');
  pe['edit-toggle'].handlers.click();
  assert.equal(pe['portrait-controls'].hidden, false);
  assert.equal(pe['portrait-upload'].textContent, 'Nahrát obrázek');
  for (const writeError of [{ status: 409 }, { outcome_unknown: true }]) {
    pc.writeError = writeError;
    portraitRow.portrait_path = 'characters/concurrent.png';
    const before = portraitPage.rpcCalls.length;
    await pe['portrait-file'].handlers.change();
    assert.equal(portraitPage.rpcCalls[before].name, 'player_character');
    assert.equal(pe.portrait.src, 'https://example.test/signed-image');
    assert.equal(pe['portrait-upload'].disabled, false);
  }
  pc.readError = true;
  await pe['portrait-remove'].handlers.click();
  assert.equal(pe['portrait-upload'].disabled, true);
  const attempts = portraitPage.portraitCalls.length;
  await pe['portrait-file'].handlers.change();
  assert.equal(portraitPage.portraitCalls.length, attempts);
  const readFailure = await page(`?character_id=${id}`, { ...base, portrait_path: 'characters/a.png' }, null, false, true, pc);
  assert.equal(readFailure.elements.portrait.src, undefined);
  assert.match(readFailure.elements['portrait-status'].textContent, /nepodařilo/);
  assert.equal(readFailure.elements['portrait-status'].attributes.class, 'portrait-error');
  assert.equal(readFailure.elements['student-card'].hidden, false);
  const savedReadError = await page(`?character_id=${id}`, { ...base }, null, false, true, { readError: true });
  savedReadError.elements['portrait-file'].files = [{ name: 'photo.png' }];
  await savedReadError.elements['portrait-file'].handlers.change();
  assert.match(savedReadError.elements['portrait-status'].textContent, /Změna byla uložena/);
  assert.equal(savedReadError.elements['portrait-upload'].textContent, 'Změnit obrázek');
  assert.equal(savedReadError.elements.portrait.src, undefined);
  const nullImage = await page(`?character_id=${id}`, { ...base, portrait_path: 'characters/a.png' }, null, false, true, { url: null });
  assert.equal(nullImage.elements.portrait.src, undefined);
  const leaderPortrait = await page(`?mode=leader&character_id=${id}`, { ...base, portrait_path: 'characters/a.png' }, null, true);
  assert.equal(leaderPortrait.elements.portrait.src, 'https://example.test/signed-image');
  assert.equal(leaderPortrait.elements['portrait-controls'].hidden, true);
  for (const control of ['portrait-upload', 'portrait-remove', 'portrait-file']) {
    assert.deepEqual(leaderPortrait.elements[control].handlers, {});
  }
  assert.equal(leaderPortrait.elements['edit-toggle'].hidden, true);
  assert.equal(leaderPortrait.elements['edit-name'].disabled, true);

  // Story background: independent plain text, autosave, persistence and role isolation.
  const storyRow = { ...base, background: 'Soldier', notes: 'Notebook' };
  const storyPage = await page(`?character_id=${id}`, storyRow, null, false, true);
  const story = storyPage.elements;
  assert.equal(story['story-background'].hidden, false);
  assert.equal(story['edit-story-background'].hidden, true);
  await story['story-background-toggle'].handlers.click();
  assert.equal(story['edit-story-background'].hidden, false);
  const saveStory = async value => {
    story['edit-story-background'].value = value;
    story['edit-story-background'].handlers.input();
    await story['edit-story-background'].handlers.blur();
  };
  for (const value of ['<b>Plain text</b>\n  Spaces', '😀'.repeat(5000), '']) {
    await saveStory(value);
    assert.deepEqual(storyPage.rpcCalls.at(-1).args.p_patch, { story_background: value || null });
    assert.equal(storyRow.story_background, value || null);
    assert.equal(storyRow.background, 'Soldier');
    assert.equal(storyRow.notes, 'Notebook');
    const reload = await page(`?character_id=${id}`, storyRow, null, false, true);
    assert.equal(reload.elements['character-story-background'].textContent,
      value || 'Příběhové pozadí zatím není vyplněné.');
  }
  const beforeInvalid = storyPage.rpcCalls.length;
  await saveStory('😀'.repeat(5001));
  assert.equal(storyPage.rpcCalls.length, beforeInvalid);
  assert.equal(story['edit-story-background'].attributes['aria-invalid'], 'true');
  await story['story-background-toggle'].handlers.click();
  assert.equal(story['edit-story-background'].hidden, false, 'invalid draft remains visible');
  assert.equal(storyRow.story_background, null);
  storyPage.control.error = new Error('Offline');
  await saveStory('Retry draft');
  assert.equal(storyRow.story_background, null);
  assert.equal(story['edit-story-background'].value, 'Retry draft');
  assert.equal(story['edit-story-background'].hidden, false);
  storyPage.control.error = null;
  await story['edit-story-background'].handlers.blur();
  assert.equal(storyRow.story_background, 'Retry draft');
  assert.equal(story['edit-story-background'].hidden, true);
  await story['story-background-toggle'].handlers.click();
  let finishStory;
  storyPage.control.wait = new Promise(resolve => { finishStory = resolve; });
  const pendingStory = saveStory('Pending text');
  assert.equal(story['edit-story-background'].disabled, true);
  const pendingCount = storyPage.rpcCalls.length;
  await story['edit-story-background'].handlers.blur();
  assert.equal(storyPage.rpcCalls.length, pendingCount, 'no duplicate pending save');
  finishStory();
  await pendingStory;
  storyPage.control.wait = null;
  const savedCount = storyPage.rpcCalls.length;
  await saveStory('Pending text');
  assert.equal(storyPage.rpcCalls.length, savedCount, 'unchanged text is not saved again');
  await story['edit-toggle'].handlers.click();
  story['edit-background'].value = 'Sage';
  story['edit-background'].handlers.input();
  await story['edit-background'].handlers.blur();
  assert.equal(storyRow.background, 'Sage');
  assert.equal(storyRow.story_background, 'Pending text');
  const storyLeader = await page(`?mode=leader&character_id=${id}`, storyRow, null, true);
  assert.equal(storyLeader.elements['character-story-background'].textContent, 'Pending text');
  assert.equal(storyLeader.elements['story-background-toggle'].hidden, true);
  assert.equal(storyLeader.elements['edit-story-background'].disabled, true);
  assert.deepEqual(storyLeader.elements['story-background-toggle'].handlers, {});
  assert.deepEqual(storyLeader.elements['edit-story-background'].handlers, {});
  assert.equal(storyLeader.writes.length, 0);
  assert.equal(storyLeader.rpcCalls.length, 0);

  // Spell list uses the same one-field authorized write and stays read-only for leaders.
  function spellAction(entry, label) {
    const heading = entry.children.find(child => child.className === 'spell-entry-heading');
    const actions = heading?.children.find(child => child.className === 'spell-actions');
    const button = actions?.children.find(child => child.getAttribute('aria-label') === label);
    assert.equal(typeof button?.handlers.click, 'function', label);
    return button.handlers.click();
  }
  const catalogItems = elements => elements['spell-catalog-list'].children.flatMap(group => group.children[1].children);
  const catalogHeadings = elements => elements['spell-catalog-list'].children.map(group => group.children[0].textContent);
  const spellsPage = await page(`?character_id=${id}`, { ...base, spells: [] }, null, false, true);
  const spellEls = spellsPage.elements;
  assert.equal(spellEls['character-spells'].textContent, 'Zatím nemáš zapsaná žádná kouzla.');
  await spellEls['spell-add-open'].handlers.click();
  assert.equal(spellEls['spell-catalog-dialog'].open, true);
  assert.equal(filterValue(spellEls['spell-catalog-view']), 'all');
  assert.equal(catalogItems(spellEls)[0].textContent, 'Magic Missile (Magická střela)');
  assert.deepEqual(catalogHeadings(spellEls), ['Kouzla 1. úrovně']);
  for (const query of ['magic', 'magická', 'magicka']) {
    spellEls['spell-catalog-search'].value = query;
    spellEls['spell-catalog-search'].handlers.input();
    assert.match(catalogItems(spellEls)[0].textContent, /Magic Missile/);
  }
  const catalogOpener = catalogItems(spellEls)[0].children[0];
  catalogOpener.handlers.click();
  assert.equal(spellEls['spell-catalog-overview'].hidden, true);
  assert.equal(spellEls['spell-catalog-detail'].hidden, false);
  assert.equal(spellEls['spell-catalog-detail-title'].textContent, 'Magic Missile (Magická střela)');
  assert.equal(spellEls['spell-catalog-detail-title'].focused, true);
  function filterValue(group) { return group.children.slice(1).map(label => label.children[0]).find(input => input.checked)?.value; }
  function selectFilter(group, value) {
    for (const label of group.children.slice(1)) label.children[0].checked = label.children[0].value === value;
    group.handlers.change({ target: { value } });
  }
  const catalogLabels = elements => catalogItems(elements).map(item => item.children[0].children[0].textContent);
  const wizardCatalog = await page(`?character_id=${id}`, { ...base, class_code: 'wizard', level: 1 });
  await wizardCatalog.elements['spell-add-open'].handlers.click();
  assert.equal(filterValue(wizardCatalog.elements['spell-catalog-view']), 'recommended');
  assert.deepEqual(catalogLabels(wizardCatalog.elements), ['Magic Missile (Magická střela)']);
  const druidCatalog = await page(`?character_id=${id}`, { ...base, class_code: 'druid', level: 1 });
  const dc = druidCatalog.elements;
  await dc['spell-add-open'].handlers.click();
  assert.match(dc['spell-catalog-status'].textContent, /zatím nemáme doporučená kouzla/);
  dc['spell-catalog-search'].value = 'MAGICKA';
  dc['spell-catalog-search'].handlers.input();
  assert.deepEqual(catalogLabels(dc), ['Magic Missile (Magická střela)']);
  dc['spell-catalog-search'].value = '';
  dc['spell-catalog-search'].handlers.input();
  assert.deepEqual(catalogLabels(dc), []);
  selectFilter(dc['spell-catalog-view'], 'all');
  
  assert.deepEqual(catalogLabels(dc), ['Magic Missile (Magická střela)']);
  assert.equal(druidCatalog.writes.length, 0);

  const testSpell = (id, english_name, czech_name, level, sources) => ({ id, english_name, czech_name, level, sources });
  const testSpells = [
    catalogSpell,
    testSpell('thaumaturgy', 'Thaumaturgy', 'Divotvorba', 0, { races: ['tiefling'] }),
    testSpell('dancing-lights', 'Dancing Lights', 'Tančící světla', 0, { classes: ['wizard'], subraces: ['drow'] }),
    testSpell('minor-illusion', 'Minor Illusion', 'Drobná iluze', 0, { classes: ['wizard'], subraces: ['forest_gnome'] }),
    testSpell('guidance', 'Guidance', 'Vedení', 0, { classes: ['druid'] }),
    testSpell('higher-spell', 'Higher Spell', 'Vyšší kouzlo', 2, { classes: ['wizard'], races: ['tiefling'] }),
  ];
  for (const [profile, expected] of [
    [{ class_code: 'fighter', race_code: 'tiefling' }, [1]],
    [{ race_code: 'elf', subrace_code: 'drow' }, [2]],
    [{ race_code: 'gnome', subrace_code: 'forest_gnome' }, [3]],
    [{ class_code: 'fighter', race_code: 'elf', subrace_code: 'high_elf' }, [3, 2]],
    [{ class_code: 'druid', race_code: 'tiefling' }, [1, 4]],
    [{ class_code: 'wizard' }, [3, 2, 0]],
    [{ class_code: 'fighter', race_code: 'gnome', subrace_code: 'drow' }, []],
    [{ class_code: 'wizard', level: 2 }, [1, 3, 2, 4, 0, 5]],
  ]) {
    const view = await page(`?character_id=${id}`, { ...base, level: 1, ...profile });
    view.control.catalog = { spells: testSpells };
    await view.elements['spell-add-open'].handlers.click();
    assert.deepEqual(catalogLabels(view.elements), expected.map(index => {
      const { english_name, czech_name } = testSpells[index];
      return `${english_name} (${czech_name})`;
    }), JSON.stringify(profile));
    assert.equal(view.writes.length, 0);
  }
  const sortCatalog = await page(`?character_id=${id}`, { ...base, class_code: 'wizard', level: 1 });
  sortCatalog.control.catalog = { spells: [
    testSpell('ivory', 'Test Ivory', 'Iluze', 1, { classes: ['druid'] }),
    testSpell('cold-z', 'Test Zephyr', 'Chlad', 1, { classes: ['wizard'] }),
    testSpell('spell', 'Test Spell', 'Čáry', 1, { classes: ['wizard'] }),
    testSpell('castle', 'Test Castle', 'Hrad', 1, { classes: ['wizard'] }),
    testSpell('road', 'Test Road', 'Cesta', 1, { classes: ['wizard'] }),
    testSpell('cold-a', 'Test Air', 'Chlad', 1, { classes: ['wizard'] }),
  ] };
  const sorted = sortCatalog.elements;
  const wizardOrder = ['Test Road (Cesta)', 'Test Spell (Čáry)', 'Test Castle (Hrad)', 'Test Air (Chlad)', 'Test Zephyr (Chlad)'];
  const fullOrder = [...wizardOrder, 'Test Ivory (Iluze)'];
  await sorted['spell-add-open'].handlers.click();
  assert.deepEqual(catalogLabels(sorted), wizardOrder);
  sorted['spell-catalog-search'].value = 'test';
  sorted['spell-catalog-search'].handlers.input();
  assert.deepEqual(catalogLabels(sorted), fullOrder);
  const mixed = await page(`?character_id=${id}`, { ...base, class_code: 'druid', level: 1 });
  const mixedSpells = [
    testSpell('higher', 'Higher', 'Abeceda', 3, { classes: ['druid'] }),
    testSpell('first', 'First', 'Árie', 1, { classes: ['druid'] }),
    testSpell('cantrip-z', 'Cantrip Z', 'Záře', 0, { classes: ['druid'] }),
    testSpell('cantrip-c', 'Cantrip C', 'Čáry', 0, { classes: ['druid'] }),
    catalogSpell,
  ];
  mixed.control.catalog = { spells: mixedSpells };
  const mx = mixed.elements;
  await mx['spell-add-open'].handlers.click();
  assert.deepEqual(mx['spell-catalog-level'].children.slice(1).map(label => label.children[0].value), ['all', '0', '1', '3']);
  assert.deepEqual(catalogLabels(mx), ['Cantrip C (Čáry)', 'Cantrip Z (Záře)', 'First (Árie)']);
  assert.deepEqual(catalogHeadings(mx), ['Triky', 'Kouzla 1. úrovně']);
  selectFilter(mx['spell-catalog-level'], '0');
  
  assert.deepEqual(catalogLabels(mx), ['Cantrip C (Čáry)', 'Cantrip Z (Záře)']);
  assert.deepEqual(catalogHeadings(mx), ['Triky']);
  selectFilter(mx['spell-catalog-level'], '1');
  
  assert.deepEqual(catalogLabels(mx), ['First (Árie)']);
  assert.deepEqual(catalogHeadings(mx), ['Kouzla 1. úrovně']);
  mx['spell-catalog-search'].value = 'MAGICKA';
  mx['spell-catalog-search'].handlers.input();
  assert.deepEqual(catalogLabels(mx), ['Magic Missile (Magická střela)']);
  selectFilter(mx['spell-catalog-level'], '0');
  
  assert.deepEqual(catalogLabels(mx), []);
  assert.deepEqual(catalogHeadings(mx), []);
  assert.match(mx['spell-catalog-status'].textContent, /Žádná kouzla nenalezena/);
  selectFilter(mx['spell-catalog-level'], 'all');
  
  assert.deepEqual(catalogLabels(mx), ['Magic Missile (Magická střela)']);
  mx['spell-catalog-search'].value = 'cantrip';
  selectFilter(mx['spell-catalog-level'], '0');
  mx['spell-catalog-search'].handlers.input();
  catalogItems(mx)[0].children[0].handlers.click();
  const subtitle = mx['spell-catalog-detail-content'].children[0].textContent;
  assert.equal(subtitle, 'Trik');
  mx['spell-catalog-back'].handlers.click();
  assert.equal(mx['spell-catalog-search'].value, 'cantrip');
  assert.equal(filterValue(mx['spell-catalog-view']), 'recommended');
  assert.equal(filterValue(mx['spell-catalog-level']), '0');
  mx['spell-catalog-search'].value = '';
  selectFilter(mx['spell-catalog-level'], 'all');
  selectFilter(mx['spell-catalog-view'], 'all');
  
  assert.deepEqual(catalogLabels(mx), ['Cantrip C (Čáry)', 'Cantrip Z (Záře)', 'First (Árie)', 'Magic Missile (Magická střela)', 'Higher (Abeceda)']);
  assert.deepEqual(catalogHeadings(mx), ['Triky', 'Kouzla 1. úrovně', 'Kouzla 3. úrovně']);
  assert.ok(catalogItems(mx).every(item => item.children[0].children.length === 1));
  assert.equal(mixed.writes.length, 0);
  sorted['spell-catalog-search'].value = '';
  selectFilter(sorted['spell-catalog-view'], 'all');
  
  assert.deepEqual(catalogLabels(sorted), fullOrder);
  const detailText = spellEls['spell-catalog-detail-content'].textContent;
  for (const key of ['short_effect_cs', 'casting_time_cs', 'range_cs', 'duration_cs', 'resolution_cs', 'description_cs', 'higher_levels_cs']) {
    assert.ok(detailText.includes(catalogSpell[key]), key);
  }
  assert.match(detailText, /1\. úroveň · Zaklínání/);
  assert.ok(!detailText.includes('Úroveň:'));
  assert.ok(!detailText.includes('Škola magie:'));
  const mechanics = spellEls['spell-catalog-detail-content'].children.find(child => child.className === 'spell-catalog-mechanics');
  assert.equal(mechanics.children.length, 6);
  const cardGuide = content => content.children.find(child => child.className === 'spell-card-guide-open');
  assert.ok(cardGuide(spellEls['spell-catalog-detail-content']));
  assert.match(detailText, /Složky: V, S/);
  assert.match(detailText, /Koncentrace: Ne/);
  assert.match(detailText, /Rituál: Ne/);
  assert.ok(!detailText.includes('Materiální složka:'));
  assert.equal(spellsPage.writes.length, 0);
  spellEls['spell-catalog-back'].handlers.click();
  assert.equal(spellEls['spell-catalog-overview'].hidden, false);
  assert.equal(spellEls['spell-catalog-search'].value, 'magicka');
  assert.equal(catalogOpener.focused, true);
  spellEls['spell-catalog-close'].handlers.click();
  assert.equal(spellEls['spell-catalog-dialog'].open, false);
  await spellEls['spell-add-open'].handlers.click();
  assert.equal(spellEls['spell-catalog-detail'].hidden, true);
  spellEls['spell-catalog-search'].value = 'neexistující';
  spellEls['spell-catalog-search'].handlers.input();
  assert.equal(spellEls['spell-catalog-status'].textContent, 'Žádná kouzla nenalezena');
  assert.equal(spellsPage.writes.length, 0);
  spellEls['spell-catalog-manual'].handlers.click();
  assert.equal(spellEls['spell-catalog-dialog'].open, false);
  assert.equal(spellEls['spell-form-dialog'].open, true);
  spellEls['spell-english-name'].value = 'Light';
  spellEls['spell-czech-name'].value = 'Světlo';
  spellEls['spell-level'].value = '0';
  spellEls['spell-note'].value = 'Pro průzkum.';
  await spellEls['spells-form'].handlers.submit({ preventDefault() {} });
  assert.equal(JSON.stringify(spellsPage.writes.at(-1)), JSON.stringify({ spells: [{ english_name: 'Light', czech_name: 'Světlo', level: 0, note: 'Pro průzkum.' }] }));
  const firstSpell = () => spellEls['character-spells'].children[0].children[1];
  spellAction(firstSpell(), 'Upravit kouzlo');
  spellEls['spell-czech-name'].value = 'Světélko';
  await spellEls['spells-form'].handlers.submit({ preventDefault() {} });
  assert.equal(spellsPage.row.spells[0].czech_name, 'Světélko');
  await spellAction(firstSpell(), 'Odstranit kouzlo');
  assert.equal(JSON.stringify(spellsPage.row.spells), '[]');
  const manualMissile = { english_name: 'Magic Missile', czech_name: 'Magická střela', level: 1, note: 'Moje poznámka' };
  const catalogEntry = { ...manualMissile, note: '', catalog_id: 'magic-missile' };
  const catalogPage = await page(`?character_id=${id}`, { ...base, spells: [manualMissile] }, null, false, true);
  const ce = catalogPage.elements;
  await ce['spell-add-open'].handlers.click();
  ce['spell-catalog-search'].value = 'magicka';
  ce['spell-catalog-search'].handlers.input();
  const openMissile = catalogItems(ce)[0].children[0].handlers.click;
  await ce['spell-catalog-add'].handlers.click();
  assert.equal(catalogPage.writes.length, 0);
  openMissile();
  assert.equal(ce['spell-catalog-add'].textContent, 'Přidat do mých kouzel');
  catalogPage.control.error = { code: 'test-write-error' };
  await ce['spell-catalog-add'].handlers.click();
  assert.equal(ce['spell-catalog-detail'].hidden, false);
  assert.equal(ce['spell-catalog-add-status'].hidden, false);
  assert.match(ce['spell-catalog-add-status'].textContent, /nepodařilo/);
  assert.equal(ce['spell-catalog-add'].disabled, false);
  assert.equal(catalogPage.writes.length, 0);
  catalogPage.control.error = null;
  let releaseCatalogSave;
  catalogPage.control.wait = new Promise(resolve => { releaseCatalogSave = resolve; });
  const saveCatalogSpell = ce['spell-catalog-add'].handlers.click();
  assert.equal(ce['spell-catalog-add'].disabled, true);
  const rpcCount = catalogPage.rpcCalls.length;
  await ce['spell-catalog-add'].handlers.click();
  assert.equal(catalogPage.rpcCalls.length, rpcCount);
  releaseCatalogSave();
  await saveCatalogSpell;
  catalogPage.control.wait = null;
  assert.deepEqual(JSON.parse(JSON.stringify(catalogPage.row.spells)), [manualMissile, catalogEntry]);
  assert.equal(ce['spell-catalog-overview'].hidden, false);
  assert.equal(ce['spell-catalog-status'].textContent, 'Kouzlo přidáno');
  assert.equal(ce['spell-catalog-search'].value, 'magicka');
  const [, manualCard, catalogCard] = ce['character-spells'].children[0].children;
  assert.match(catalogCard.textContent, /Magic Missile/);
  const catalogActions = catalogCard.children[0].children.find(child => child.className === 'spell-actions');
  assert.deepEqual(catalogActions.children.map(button => button.getAttribute('aria-label')), ['Upravit poznámku', 'Odstranit kouzlo']);
  openMissile();
  assert.equal(ce['spell-catalog-add'].textContent, 'Již přidáno');
  assert.equal(ce['spell-catalog-add'].disabled, true);
  await ce['spell-catalog-add'].handlers.click();
  assert.equal(catalogPage.writes.length, 1);
  ce['spell-catalog-close'].handlers.click();
  spellAction(catalogCard, 'Upravit poznámku');
  assert.equal(ce['spell-english-name'].readOnly, true);
  assert.equal(ce['spell-czech-name'].readOnly, true);
  assert.equal(ce['spell-level'].disabled, true);
  assert.equal(ce['spell-note'].focused, true);
  ce['spell-note'].value = 'a'.repeat(2001);
  await ce['spells-form'].handlers.submit({ preventDefault() {} });
  assert.match(ce['spells-error'].textContent, /2 000/);
  assert.equal(catalogPage.writes.length, 1);
  // The saved record must ignore even programmatic changes to locked fields.
  ce['spell-english-name'].value = 'Other spell';
  ce['spell-czech-name'].value = 'Jiné kouzlo';
  ce['spell-level'].value = '9';
  ce['spell-note'].value = 'Tři střely';
  catalogPage.control.error = { code: 'test-write-error' };
  await ce['spells-form'].handlers.submit({ preventDefault() {} });
  assert.equal(ce['spell-form-dialog'].open, true);
  assert.equal(ce['spell-note'].value, 'Tři střely');
  assert.match(ce['spells-status'].textContent, /Nepodařilo se uložit/);
  assert.deepEqual(JSON.parse(JSON.stringify(catalogPage.row.spells)), [manualMissile, catalogEntry]);
  catalogPage.control.error = null;
  await ce['spells-form'].handlers.submit({ preventDefault() {} });
  const notedCatalogEntry = { ...catalogEntry, note: 'Tři střely' };
  assert.deepEqual(JSON.parse(JSON.stringify(catalogPage.row.spells)), [manualMissile, notedCatalogEntry]);
  assert.equal(ce['spell-form-dialog'].open, false);
  spellAction(manualCard, 'Upravit kouzlo');
  assert.equal(ce['spell-english-name'].readOnly, false);
  assert.equal(ce['spell-czech-name'].readOnly, false);
  assert.equal(ce['spell-level'].disabled, false);
  ce['spell-english-name'].value = 'Light';
  ce['spell-czech-name'].value = 'Světlo';
  ce['spell-level'].value = '0';
  ce['spell-note'].value = 'Upravená poznámka';
  await ce['spells-form'].handlers.submit({ preventDefault() {} });
  const editedManual = { english_name: 'Light', czech_name: 'Světlo', level: 0, note: 'Upravená poznámka' };
  assert.deepEqual(JSON.parse(JSON.stringify(catalogPage.row.spells)), [editedManual, notedCatalogEntry]);
  const reloaded = await page(`?character_id=${id}`, { ...catalogPage.row }, null, false, true);
  const reloadedSpellEls = reloaded.elements;
  const reloadedCatalogCard = reloadedSpellEls['character-spells'].children[1].children[1];
  assert.match(reloadedCatalogCard.textContent, /Tři střely/);
  const rulesButton = card => card.children.find(child => child.className === 'spell-rules-button');
  assert.equal(rulesButton(reloadedSpellEls['character-spells'].children[0].children[1]), undefined);
  const rules = rulesButton(reloadedCatalogCard);
  assert.equal(rules.textContent, 'Pravidla');
  reloaded.control.catalogError = new Error('offline');
  await rules.handlers.click();
  assert.match(reloadedSpellEls['spell-rules-status'].textContent, /nepodařilo načíst/);
  assert.equal(reloadedSpellEls['spell-catalog-detail'].hidden, true);
  reloadedSpellEls['spell-catalog-close'].handlers.click();
  assert.equal(rules.focused, true);
  reloaded.control.catalogError = null;
  await rules.handlers.click();
  assert.equal(reloadedSpellEls['spell-catalog-detail'].hidden, false);
  assert.equal(reloadedSpellEls['spell-catalog-detail-title'].textContent, 'Magic Missile (Magická střela)');
  assert.equal(reloadedSpellEls['spell-catalog-detail-content'].textContent, detailText);
  assert.ok(cardGuide(reloadedSpellEls['spell-catalog-detail-content']));
  assert.equal(reloadedSpellEls['spell-catalog-overview'].hidden, true);
  assert.equal(reloadedSpellEls['spell-catalog-back'].hidden, true);
  assert.equal(reloadedSpellEls['spell-catalog-add'].hidden, true);
  await reloadedSpellEls['spell-catalog-add'].handlers.click();
  assert.equal(reloaded.rpcCalls.some(call => call.name === 'player_update_character'), false);
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.row.spells)), [editedManual, notedCatalogEntry]);
  rules.focused = false;
  reloadedSpellEls['spell-catalog-close'].handlers.click();
  assert.equal(rules.focused, true);
  await reloadedSpellEls['spell-add-open'].handlers.click();
  catalogItems(reloadedSpellEls)[0].children[0].handlers.click();
  assert.equal(reloadedSpellEls['spell-catalog-add'].textContent, 'Již přidáno');
  assert.equal(reloadedSpellEls['spell-catalog-back'].hidden, false);
  assert.equal(reloadedSpellEls['spell-catalog-add'].hidden, false);
  reloadedSpellEls['spell-catalog-close'].handlers.click();
  reloaded.control.error = { code: 'test-write-error' };
  await spellAction(reloadedCatalogCard, 'Odstranit kouzlo');
  assert.match(reloadedSpellEls['spells-status'].textContent, /Nepodařilo se uložit/);
  assert.equal(reloaded.row.spells.length, 2);
  reloaded.control.error = null;
  await spellAction(reloadedCatalogCard, 'Odstranit kouzlo');
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.row.spells)), [editedManual]);
  await reloadedSpellEls['spell-add-open'].handlers.click();
  catalogItems(reloadedSpellEls)[0].children[0].handlers.click();
  assert.equal(reloadedSpellEls['spell-catalog-add'].textContent, 'Přidat do mých kouzel');
  assert.equal(reloadedSpellEls['spell-catalog-add'].disabled, false);
  await reloadedSpellEls['spell-catalog-add'].handlers.click();
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.row.spells)), [editedManual, catalogEntry]);
  const full = await page(`?character_id=${id}`, { ...base, spells: Array.from({ length: 100 }, () => manualMissile) }, null, false, true);
  await full.elements['spell-add-open'].handlers.click();
  catalogItems(full.elements)[0].children[0].handlers.click();
  await full.elements['spell-catalog-add'].handlers.click();
  assert.match(full.elements['spell-catalog-add-status'].textContent, /100 kouzel/);
  assert.equal(full.rpcCalls.some(call => call.name === 'player_update_character'), false);
  const spellLeader = await page(`?mode=leader&character_id=${id}`, { ...base, spells: [editedManual, notedCatalogEntry] }, null, true);
  assert.equal(spellLeader.elements['spells-form'].hidden, true);
  assert.equal(spellLeader.elements['spell-add-open'].hidden, true);
  assert.equal(spellLeader.elements['character-spells'].children[0].children.length, 2);
  const leaderCatalogCard = spellLeader.elements['character-spells'].children[1].children[1];
  assert.equal(leaderCatalogCard.children[0].children.length, 1);
  assert.ok(rulesButton(leaderCatalogCard));
  const missingEntry = { ...notedCatalogEntry, catalog_id: 'missing-entry' };
  const missingRules = await page(`?character_id=${id}`, { ...base, spells: [missingEntry] }, null, false, true);
  await rulesButton(missingRules.elements['character-spells'].children[0].children[1]).handlers.click();
  assert.match(missingRules.elements['spell-rules-status'].textContent, /v katalogu chybí/);
  assert.equal(missingRules.elements['spell-catalog-overview'].hidden, true);
  assert.equal(missingRules.writes.length, 0);
  assert.deepEqual(missingRules.row.spells, [missingEntry]);
  const failedCatalog = await page(`?character_id=${id}`, { ...base, spells: [] }, null, false, true);
  failedCatalog.control.catalogError = new Error('offline');
  await failedCatalog.elements['spell-add-open'].handlers.click();
  assert.match(failedCatalog.elements['spell-catalog-status'].textContent, /nepodařilo načíst/);
  failedCatalog.elements['spell-catalog-manual'].handlers.click();
  assert.equal(failedCatalog.elements['spell-form-dialog'].open, true);
  failedCatalog.elements['spell-form-close'].handlers.click();
  assert.equal(failedCatalog.elements['spell-form-dialog'].open, false);

  const slotsPage = await page(`?character_id=${id}`, { ...base, class_code: 'wizard', level: 1 }, null, false, true);
  const slotEls = slotsPage.elements;
  const slotHeader = slotEls['character-spells'].children[0].children[0];
  assert.equal(slotHeader.children[2].textContent, '2/2');
  await slotHeader.children[1].children[0].handlers.click();
  assert.equal(JSON.stringify(slotsPage.writes.at(-1)), JSON.stringify({ spell_slot_state: { current: { 1: 1 }, maximum: { 1: 2 }, manual_correction: {}, source: { class_code: 'wizard', level: 1 } } }));
  await slotEls['spell-slot-restore'].handlers.click();
  assert.equal(JSON.stringify(slotsPage.writes.at(-1).spell_slot_state.current), JSON.stringify({ 1: 2 }));
  const manualSlots = await page(`?character_id=${id}`, { ...base, class_code: 'fighter', level: 1 }, null, false, true);
  const configureSlots = async (view, target) => {
    const els = view.elements;
    els['spell-slot-settings'].handlers.click();
    assert.equal(els['spell-slot-adjustments'].open, true);
    const rows = els['spell-slot-settings-rows'].children;
    assert.equal(rows.length, 9);
    const [, minus, count, plus] = rows[0].children;
    while (Number(count.textContent) !== target) {
      (Number(count.textContent) < target ? plus : minus).handlers.click();
    }
    if (target === 0) {
      assert.equal(minus.disabled, true);
      minus.handlers.click();
      assert.equal(count.textContent, '0');
    }
    await els['spell-slot-adjustment-save'].handlers.click();
    assert.equal(els['spell-slot-adjustments'].open, false);
  };
  await configureSlots(manualSlots, 2);
  assert.equal(JSON.stringify(manualSlots.writes.at(-1)), JSON.stringify({ spell_slot_state: { current: { 1: 2 }, maximum: { 1: 2 }, manual_correction: { 1: 2 }, source: { class_code: 'fighter', level: 1 } } }));
  const slotsLeader = await page(`?mode=leader&character_id=${id}`, { ...base, class_code: 'warlock', level: 3 }, null, true);
  assert.equal(slotsLeader.elements['character-spells'].children[0].children[0].children[0].textContent, '2nd-level spells (Kouzla 2. úrovně) · Pact Magic');
  assert.equal(slotsLeader.elements['spell-slot-restore'].hidden, true);
  assert.equal(slotsLeader.elements['spell-slot-settings'].hidden, true);
  assert.equal(slotsLeader.elements['character-spells'].children[0].children[0].children[1].children[0].tagName, 'span');
  assert.equal(slotsLeader.writes.length, 0);

  // Repeated slot renders must rebuild the same flat groups from saved data.
  const groupedRow = { ...base, class_code: 'wizard', level: 3, spells: [
    { english_name: 'Darkness', czech_name: 'Tma', level: 2, note: '' },
    { english_name: 'Light', czech_name: 'Světlo', level: 0, note: '' },
    { english_name: 'Shield', czech_name: 'Štít', level: 1, note: '' },
  ] };
  const groupedPage = await page(`?character_id=${id}&tab=spells`, groupedRow);
  const groupedEls = groupedPage.elements;
  const verifyGroups = (view, expected) => {
    const groups = view.elements['character-spells'].children;
    assert.deepEqual(groups.map(group => group.children[0].children[0].textContent), expected);
    for (const group of groups) {
      assert.equal(group.className, 'spell-level-group');
      assert.equal(group.children[0].className, 'spell-level-heading');
      assert.ok(group.children.slice(1).every(entry => entry.className === 'spell-entry'), 'groups must never be nested');
    }
  };
  const expectedGroups = ['Cantrips (Triky)', '1st-level spells (Kouzla 1. úrovně)', '2nd-level spells (Kouzla 2. úrovně)'];
  const firstLevel = () => groupedEls['character-spells'].children[1];
  const diamonds = () => firstLevel().children[0].children[1].children;
  verifyGroups(groupedPage, expectedGroups);
  for (let index = 0; index < 3; index++) {
    await diamonds().find(diamond => diamond.className === 'is-available').handlers.click();
    verifyGroups(groupedPage, expectedGroups);
    await diamonds().find(diamond => diamond.className === 'is-spent').handlers.click();
    verifyGroups(groupedPage, expectedGroups);
  }
  for (const maximum of [6, 3, 5, 0]) {
    await configureSlots(groupedPage, maximum);
    verifyGroups(groupedPage, expectedGroups);
    assert.equal(diamonds().length, maximum);
    assert.equal(groupedRow.spell_slot_state.maximum[1], maximum);
  }
  await spellAction(firstLevel().children[1], 'Odstranit kouzlo');
  const remainingGroups = ['Cantrips (Triky)', '2nd-level spells (Kouzla 2. úrovně)'];
  verifyGroups(groupedPage, remainingGroups);
  await groupedEls['spell-add-open'].handlers.click();
  groupedEls['spell-catalog-manual'].handlers.click();
  groupedEls['spell-english-name'].value = 'Shield';
  groupedEls['spell-czech-name'].value = 'Štít';
  groupedEls['spell-level'].value = '1';
  await groupedEls['spells-form'].handlers.submit({ preventDefault() {} });
  verifyGroups(groupedPage, expectedGroups);
  assert.equal(diamonds().length, 0);
  await spellAction(firstLevel().children[1], 'Odstranit kouzlo');
  for (const tab of ['card', 'spells', 'notes', 'spells']) {
    groupedEls['tab-' + tab].handlers.click();
    verifyGroups(groupedPage, remainingGroups);
  }
  verifyGroups(await page(`?character_id=${id}&tab=spells`, groupedRow), remainingGroups);
  groupedEls['spell-slot-settings'].handlers.click();
  groupedEls['spell-slot-adjustment-reset'].handlers.click();
  assert.equal(groupedEls['spell-slot-settings-rows'].children[0].children[2].textContent, '4');
  assert.equal(groupedRow.spell_slot_state.maximum[1], 0);
  await groupedEls['spell-slot-adjustment-save'].handlers.click();
  assert.equal(groupedRow.spell_slot_state.maximum[1], 4);
  verifyGroups(groupedPage, expectedGroups);

  const html = readFileSync(resolve(__dirname, '../public/character.html'), 'utf8');
  const css = readFileSync(resolve(__dirname, '../public/styles.css'), 'utf8');
  assert.match(html, /<details id="story-background"/);
  assert.ok(html.indexOf('id="story-background"') > html.indexOf('id="panel-card"'));
  assert.ok(html.indexOf('id="story-background"') < html.indexOf('id="panel-inventory"'));
  assert.equal((html.match(/id="tab-[^"]+" type="button" role="tab"/g) || []).length, 4);
  assert.equal((html.match(/id="panel-[^"]+" role="tabpanel"/g) || []).length, 4);
  assert.ok(html.indexOf('id="panel-card"') < html.indexOf('id="student-card"'));
  assert.ok(html.indexOf('id="abilities"') < html.indexOf('id="panel-inventory"'));
  const abilitiesSection = html.match(/<section id="abilities"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(abilitiesSection, 'abilities section exists');
  assert.equal((abilitiesSection.match(/<article class="ability-card">/g) || []).length, 6);
  assert.deepEqual([...abilitiesSection.matchAll(/<label for="edit-(str|dex|con|int|wis|cha)">/g)].map(match => match[1]), ['str', 'dex', 'con', 'int', 'wis', 'cha']);
  assert.match(abilitiesSection, /<div class="ability-help-row">[\s\S]*?Zdatnost v záchranném hodu podle povolání\.[\s\S]*?id="abilities-help"/);
  assert.match(css, /\.abilities \{[^}]*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.abilities \{[^}]*gap: 12px/);
  assert.match(css, /\.ability-help-row \{[^}]*grid-column: 1 \/ -1/);
  assert.match(css, /\.ability-help-row \{[^}]*background: linear-gradient\(135deg, #fbf6e9, #f5ebd6\)/);
  assert.match(css, /\.ability-help-row p \{[^}]*color: var\(--text\)/);
  assert.match(css, /\.ability-help-row \.context-help \{[^}]*border-color: var\(--gold\)/);
  assert.ok(html.indexOf('id="skills"') > html.indexOf('id="abilities"'));
  assert.ok(html.indexOf('id="skills"') < html.indexOf('id="features"'));
  assert.match(html, /○ Bez zdatnosti/);
  assert.match(html, /Zdatnost \(Proficiency\)/);
  assert.match(html, /Kvalifikace \(Expertise\)/);
  assert.ok(html.indexOf('id="abilities"') < html.indexOf('id="features"'));
  assert.ok(html.indexOf('id="features"') < html.indexOf('id="panel-inventory"'));
  assert.ok(html.indexOf('id="panel-spells"') < html.indexOf('id="panel-inventory"'));
  assert.match(html, /<section id="spells"[^>]*hidden>/);
  assert.ok(html.indexOf('id="spell-slot-settings"') < html.indexOf('id="character-spells"'));
  assert.match(html, /<details id="features" hidden>/);
  assert.ok(html.indexOf('id="panel-inventory"') < html.indexOf('id="inventory"'));
  assert.ok(html.indexOf('id="panel-notes"') < html.indexOf('id="notes"'));
  assert.ok(html.indexOf('id="notes"') > html.indexOf('id="inventory"'));
  assert.match(html, /<section id="notes"[^>]*hidden>/);
  assert.match(html, /<textarea id="edit-notes" rows="14"[^>]*hidden><\/textarea>/);
  assert.match(html, /<section id="inventory"[^>]*hidden>/);
  assert.doesNotMatch(html, /id="(?:edit-inventory|inventory-toggle|inventory-help)"/);
  for (const key of ['notes']) {
    assert.match(html, new RegExp(`<details id="${key}-help"[^>]*hidden><summary>Jak upravit text\\?</summary>`));
    assert.match(html, new RegExp(`<code># Nadpis</code>.*<code>\\*\\*tučně\\*\\*</code>`));
  }
  const styles = readFileSync(resolve(__dirname, '../public/styles.css'), 'utf8');
  assert.match(styles, /#character-notes\s*\{[^}]*white-space: pre-wrap/);
  assert.match(styles, /#edit-notes\s*\{[^}]*min-height: 320px/);
  assert.match(styles, /\.markdown-content h2/);
  assert.ok(html.includes('<label for="edit-background">Zázemí <span class="term-english">(Background)</span></label>'));
  assert.match(html, /<input id="edit-background"[^>]*aria-describedby="error-background"[^>]*hidden/);
  assert.ok(!html.includes('<h1>Deník postavy</h1>'));
  console.log('PASS: character page loading, UUID, portraits, edit toggle, exact choices, blur saves/reload, NULL, validation, unchanged values, failed/pending saves');
})().catch(error => { console.error(error); process.exitCode = 1; });
