import { loadCharacter, updateCharacterField } from './characters.js';
import { validFeature, validFeatures, copyFeature, copyFeatures, patchFeature, changeCounterCurrent, restoreCounter } from './character-features.js';
import { SKILLS, abilityValues, skillValues, validHpDelta, adjustedHp } from './character-rules.js';
import { gameUser } from './navigation.js';
import { renderSpellGroups } from './spell-groups.js';
import { loadSpellCatalog, renderSpellCard, validSpellCatalogId } from './spell-catalog-card.js';
import { renderSpellCardGuide } from './spell-card-guide.js';
import { restoreAllSpellSlots, serializeSpellSlotState, spellSlotStateFromRecord } from './spell-slots.js';
import { inventoryItemDetails, setupInventoryItemForm } from './inventory-items.js';

const $ = id => document.getElementById(id);
const toggle = $('game-character-name');
const panel = $('character-panel');
const diceToggle = $('dice-toggle');
const dicePanel = $('dice-panel');
const sceneToggle = $('scene-toggle');
const scenePanel = $('scene-panel');
const leader = gameUser?.role === 'leader' && Boolean(gameUser?.session_token);
const ids = gameUser?.role === 'player' ? [gameUser.character_id] : [];
const valid = ids.length === 1 && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ids[0]);
const diceAvailable = ['player', 'leader'].includes(gameUser?.role) && Boolean(gameUser?.session_token);
const inventoryTab = $('inventory-tab');
const tabs = [$('overview-tab'), $('spells-tab'), inventoryTab];
let loadInventoryItems = () => {};
function selectTab(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = i !== index;
  });
  if (tabs[index] === inventoryTab) void loadInventoryItems();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(i));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const available = tabs.map((candidate, index) => ({ candidate, index })).filter(({ candidate }) => !candidate.hidden);
    const current = available.findIndex(({ index }) => index === i);
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? available.length - 1 :
      (current + (event.key === 'ArrowRight' ? 1 : -1) + available.length) % available.length;
    const index = available[target].index;
    selectTab(index);
    tabs[index].focus();
  });
});
toggle.disabled = !valid;
toggle.hidden = leader;
sceneToggle.hidden = !leader;
sceneToggle.disabled = !leader;
diceToggle.disabled = !diceAvailable;
const signed = value => value == null ? '—' : value > 0 ? `+${value}` : String(value);
function renderSkills(character) {
  const list = $('game-skills-list');
  list.replaceChildren();
  for (const skill of SKILLS) {
    const { proficient, state, bonus } = skillValues(character, skill);
    const row = document.createElement('div');
    row.className = 'game-skill-row';
    const proficiency = document.createElement('span');
    proficiency.className = 'game-skill-proficiency';
    proficiency.textContent = ['○', '●', '●●'][state];
    proficiency.setAttribute('role', 'img');
    proficiency.setAttribute('aria-label', skill.czechName + ': ' + ['Bez zdatnosti', 'Zdatnost', 'Kvalifikace'][state]);
    const name = document.createElement('span');
    name.className = 'game-skill-name';
    name.textContent = skill.czechName;
    const english = document.createElement('span');
    english.className = 'term-english';
    english.textContent = ` (${skill.englishName})`;
    name.append(english);
    const bonusElement = document.createElement('output');
    bonusElement.className = 'game-skill-bonus';
    bonusElement.textContent = signed(bonus);
    bonusElement.setAttribute('aria-label', `Bonus ${skill.czechName}`);
    row.append(proficiency, name, bonusElement);
    list.append(row);
  }
}
function featureList(character) {
  return validFeatures(character.features) ? copyFeatures(character.features) : null;
}
function renderFeatures(character, onCounter = null, busy = false, onReminder = null, editor = null) {
  const list = $('game-features-list');
  list.replaceChildren();
  const controls = new Map();
  controls.reminderButtons = new Map();
  controls.reminderActions = {};
  const features = featureList(character);
  if (!features) {
    list.textContent = 'Neplatná data schopností. Obnov stránku nebo se obrať na vedoucího kroužku.';
    return controls;
  }
  if (onReminder && editor?.reselect) {
    const notice = document.createElement('div');
    notice.className = 'game-feature-reminder-reselect';
    const text = document.createElement('p');
    text.textContent = 'Rozepsaná připomínka je zachovaná. Vyber schopnost, nebo návrh zruš.';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Zrušit rozepsanou připomínku';
    cancel.disabled = busy;
    cancel.addEventListener('click', () => onReminder(null, 'cancel-reselect', cancel));
    controls.reselectCancel = cancel;
    notice.append(text, cancel);
    list.append(notice);
  }
  if (!features.length) {
    if (editor?.reselect) {
      const empty = document.createElement('p');
      empty.textContent = 'Zatím nemáš zapsané žádné schopnosti.';
      list.append(empty);
    } else list.textContent = 'Zatím nemáš zapsané žádné schopnosti.';
    return controls;
  }
  const indexed = features.map((feature, index) => ({ feature, index }));
  const displayOrder = [
    ...indexed.filter(({ feature }) => feature.counter),
    ...indexed.filter(({ feature }) => !feature.counter),
  ];
  for (const { feature, index } of displayOrder) {
    const item = document.createElement('article');
    item.className = 'game-feature';
    const name = document.createElement('h3');
    name.textContent = feature.name;
    item.append(name);
    if (feature.note) {
      const note = document.createElement('p');
      note.textContent = feature.note;
      item.append(note);
    }
    if (feature.reminder) {
      const reminder = document.createElement('div');
      reminder.className = 'game-feature-reminder';
      const heading = document.createElement('strong');
      heading.textContent = 'Moje připomínka';
      const text = document.createElement('p');
      text.textContent = feature.reminder;
      reminder.append(heading, text);
      item.append(reminder);
    }
    if (onReminder && (editor?.index !== index || editor.reselect)) {
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'game-feature-reminder-edit';
      edit.textContent = editor?.reselect ? 'Vybrat pro připomínku' : feature.reminder ? 'Upravit připomínku' : 'Přidat připomínku';
      edit.setAttribute('aria-label', `${edit.textContent}: ${feature.name}`);
      edit.disabled = busy || (editor && !editor.reselect);
      edit.addEventListener('click', () => onReminder(index, 'open', edit));
      item.append(edit);
      controls.reminderButtons.set(index, edit);
    }
    if (onReminder && editor?.index === index && !editor.reselect) {
      const form = document.createElement('div');
      form.className = 'game-feature-reminder-form';
      const label = document.createElement('label');
      label.htmlFor = 'game-feature-reminder-input';
      label.textContent = 'Moje připomínka';
      const input = document.createElement('textarea');
      input.id = 'game-feature-reminder-input';
      input.rows = 3;
      input.value = editor.text;
      input.placeholder = 'Co si chci při hraní připomenout?';
      input.disabled = busy;
      input.setAttribute('aria-describedby', 'game-feature-reminder-hint game-feature-reminder-count game-features-status');
      const hint = document.createElement('p');
      hint.id = 'game-feature-reminder-hint';
      hint.className = 'game-feature-reminder-hint';
      hint.textContent = 'Prázdný text připomínku odstraní.';
      const count = document.createElement('p');
      count.id = 'game-feature-reminder-count';
      count.className = 'game-feature-reminder-count';
      count.setAttribute('aria-live', 'polite');
      function updateCount() {
        const length = [...input.value].length;
        count.textContent = `${length}/300`;
        count.dataset.error = String(length > 300);
        input.setAttribute('aria-invalid', String(length > 300));
      }
      input.addEventListener('input', () => {
        onReminder(index, 'input', input);
        updateCount();
      });
      controls.reminderActions.input = input;
      updateCount();
      const actions = document.createElement('div');
      actions.className = 'game-feature-reminder-actions';
      const save = document.createElement('button');
      save.type = 'button';
      save.textContent = 'Uložit připomínku';
      save.disabled = busy;
      save.addEventListener('click', () => onReminder(index, 'save', save));
      controls.reminderActions.save = save;
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = 'Zrušit';
      cancel.disabled = busy;
      cancel.addEventListener('click', () => onReminder(index, 'cancel', cancel));
      controls.reminderActions.cancel = cancel;
      actions.append(save, cancel);
      form.append(label, input, hint, count, actions);
      item.append(form);
    }
    if (feature.counter) {
      const counter = document.createElement('div');
      counter.className = 'game-feature-counter';
      const value = document.createElement('output');
      value.className = 'game-feature-counter-value';
      value.textContent = `${feature.counter.current}/${feature.counter.max}`;
      value.setAttribute('aria-label', `${feature.name}: zbývá ${feature.counter.current} z ${feature.counter.max}`);
      counter.append(value);
      if (onCounter) {
        const buttons = {};
        for (const [action, label, blocked] of [
          ['minus', 'Odečíst bod', feature.counter.current === 0],
          ['plus', 'Přičíst bod', feature.counter.current === feature.counter.max],
          ['restore', 'Obnovit', feature.counter.current === feature.counter.max],
        ]) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = `game-feature-counter-${action}`;
          button.textContent = action === 'minus' ? '−' : action === 'plus' ? '+' : label;
          button.setAttribute('aria-label', `${label}: ${feature.name}`);
          button.disabled = busy || blocked;
          button.addEventListener('click', () => onCounter(index, action, button));
          counter.append(button);
          buttons[action] = button;
        }
        controls.set(index, buttons);
      }
      item.append(counter);
    }
    list.append(item);
  }
  return controls;
}
function renderReminders(features) {
  const section = $('game-reminders');
  const list = $('game-reminders-list');
  list.replaceChildren();
  if (!features || $('game-features').hidden) {
    section.hidden = true;
    return;
  }
  let count = 0;
  for (const feature of features) {
    if (!feature.reminder) continue;
    count += 1;
    const item = document.createElement('article');
    item.className = 'game-reminder';
    const name = document.createElement('h3');
    name.textContent = feature.name;
    const text = document.createElement('p');
    text.textContent = feature.reminder;
    item.append(name, text);
    list.append(item);
  }
  $('game-reminders-count').textContent = String(count);
  section.hidden = count === 0;
}
function setupFeatures(db, character) {
  const section = $('game-features');
  const status = $('game-features-status');
  let confirmed = featureList(character);
  let busy = false;
  let needsRefresh = false;
  let editor = null;
  let controls = new Map();
  function render() {
    const player = gameUser?.role === 'player';
    controls = renderFeatures({ features: confirmed }, player ? onCounter : null, busy, player ? onReminder : null, editor);
    renderReminders(confirmed);
  }
  async function refreshConfirmed() {
    busy = true;
    status.dataset.error = 'false';
    status.textContent = 'Ověřuji aktuální stav schopností…';
    render();
    try {
      const loaded = await loadCharacter(db, character.id, gameUser.session_token);
      if (!validFeatures(loaded.features)) throw new Error('Neplatná data schopností.');
      const next = copyFeatures(loaded.features);
      if (editor && JSON.stringify(next) !== JSON.stringify(confirmed)) {
        editor.index = null;
        editor.reselect = true;
      }
      confirmed = next;
      character.features = confirmed;
      needsRefresh = false;
      status.textContent = editor?.reselect
        ? 'Seznam schopností se změnil. Rozepsaná připomínka zůstala zachovaná; znovu vědomě vyber schopnost.'
        : 'Aktuální stav byl načten. Pro změnu stiskni ovladač znovu.';
    } catch {
      status.dataset.error = 'true';
      status.textContent = 'Aktuální stav schopností se nepodařilo ověřit. Zkus akci znovu.';
    } finally {
      busy = false;
      render();
    }
  }
  async function persist(next, success, onSuccess = () => {}) {
    busy = true;
    status.dataset.error = 'false';
    status.textContent = 'Ukládám schopnosti…';
    render();
    try {
      const updated = await updateCharacterField(db, character.id, 'features', next, gameUser.session_token);
      if (!validFeatures(updated.features)) throw new Error('Neplatná odpověď schopností.');
      confirmed = copyFeatures(updated.features);
      character.features = confirmed;
      onSuccess();
      status.textContent = success();
    } catch {
      needsRefresh = true;
      status.dataset.error = 'true';
      status.textContent = 'Výsledek zápisu není potvrzený. Další akce nejprve ověří aktuální stav; potom ji stiskni znovu.';
    } finally {
      busy = false;
      render();
    }
  }
  async function onCounter(index, action, button) {
    if (gameUser?.role !== 'player' || section.hidden || busy || !confirmed || !validFeatures(confirmed)
        || !Number.isInteger(index) || index < 0 || index >= confirmed.length || button.disabled
        || controls.get(index)?.[action] !== button) return;
    if (needsRefresh) {
      await refreshConfirmed();
      return;
    }
    const target = confirmed[index];
    if (!validFeature(target) || !target.counter) return;
    const { current, max } = target.counter;
    if ((action === 'minus' && current === 0) || ((action === 'plus' || action === 'restore') && current === max)) return;
    if (!['minus', 'plus', 'restore'].includes(action)) return;
    const next = copyFeatures(confirmed);
    const counter = action === 'restore' ? restoreCounter(target.counter)
      : changeCounterCurrent(target.counter, action === 'minus' ? -1 : 1);
    next[index] = patchFeature(copyFeature(target), { counter });
    await persist(next, () => {
      const saved = confirmed[index];
      return saved?.counter ? `${saved.name}: zbývá ${saved.counter.current} z ${saved.counter.max}. Uloženo.` : 'Zásoba byla uložena.';
    });
    if (!panel.hidden && !$('overview-panel').hidden && section.open && document.activeElement === document.body) {
      controls.get(index)?.[action]?.focus();
    }
  }
  async function onReminder(index, action, element) {
    if (gameUser?.role !== 'player' || section.hidden || busy || !confirmed || !validFeatures(confirmed) || element.disabled) return;
    if (action === 'cancel-reselect' && editor?.reselect) {
      if (controls.reselectCancel !== element) return;
      editor = null;
      status.dataset.error = 'false';
      status.textContent = '';
      render();
      return;
    }
    if (!Number.isInteger(index) || index < 0 || index >= confirmed.length) return;
    if (action === 'open' ? controls.reminderButtons.get(index) !== element : controls.reminderActions[action] !== element) return;
    if (action === 'input') {
      if (editor?.index === index && !editor.reselect) editor.text = element.value;
      return;
    }
    if (action === 'open') {
      if (editor && !editor.reselect) return;
      if (editor?.reselect) {
        editor.index = index;
        editor.reselect = false;
      } else editor = { index, text: confirmed[index].reminder ?? '', reselect: false };
      status.dataset.error = 'false';
      status.textContent = '';
      render();
      if (!panel.hidden && !$('overview-panel').hidden && section.open) $('game-feature-reminder-input')?.focus();
      return;
    }
    if (!editor || editor.reselect || editor.index !== index) return;
    if (action === 'cancel') {
      editor = null;
      status.dataset.error = 'false';
      status.textContent = '';
      render();
      if (!panel.hidden && !$('overview-panel').hidden && section.open) controls.reminderButtons.get(index)?.focus();
      return;
    }
    if (action !== 'save') return;
    if (needsRefresh) {
      await refreshConfirmed();
      return;
    }
    if ([...editor.text].length > 300) {
      status.dataset.error = 'true';
      status.textContent = 'Připomínka může mít nejvýše 300 znaků.';
      return;
    }
    const next = copyFeatures(confirmed);
    next[index] = patchFeature(next[index], { reminder: editor.text });
    await persist(next, () => 'Připomínka byla uložena.', () => { editor = null; });
    if (!editor && !panel.hidden && !$('overview-panel').hidden && section.open && document.activeElement === document.body) {
      controls.reminderButtons.get(index)?.focus();
    }
  }
  if (!confirmed) {
    status.dataset.error = 'true';
    status.textContent = 'Neplatná data schopností. Zápisy jsou zablokované.';
  }
  render();
}
function setupInventoryItems(db, characterId) {
  const list = $('game-inventory-items-list');
  const status = $('game-inventory-items-status');
  const add = $('inventory-item-add');
  const dialog = $('inventory-item-dialog');
  const sessionToken = gameUser.session_token;
  let items = [];
  let requested = false;
  let deleting = false;
  const openForm = setupInventoryItemForm(db, characterId, sessionToken, (saved, updating) => {
    const next = updating ? items.map(item => item.id === saved.id ? saved : item) : [...items, saved];
    const updatedButton = render(next, saved.id);
    return updating ? updatedButton : add;
  });
  add.addEventListener('click', () => { if (!add.disabled && !deleting) openForm(null); });

  async function removeItem(item, row) {
    if (deleting || dialog.open || !window.confirm(`Opravdu smazat předmět „${item.name}“?`)) return;
    deleting = true;
    const buttons = [add, ...list.querySelectorAll('button')];
    for (const button of buttons) button.setAttribute('aria-disabled', 'true');
    status.classList.remove('error');
    status.textContent = 'Mažu předmět…';
    let nextFocus;
    try {
      const { error } = await db.rpc('player_delete_inventory_item', {
        p_session_token: sessionToken, p_character_id: characterId, p_item_id: item.id,
      });
      if (error) throw error;
      const active = document.activeElement;
      if (!panel.hidden && !$('inventory-panel').hidden && (row.contains(active) || active === document.body)) {
        const neighbor = row.nextElementSibling ?? row.previousElementSibling;
        nextFocus = neighbor?.querySelector('.game-inventory-item-delete') ?? add;
      }
      items = items.filter(current => current.id !== item.id);
      row.remove();
      list.hidden = items.length === 0;
      status.textContent = items.length ? 'Předmět byl smazán.' : 'Zatím nemáš žádné předměty.';
    } catch {
      status.classList.add('error');
      status.textContent = 'Předmět se nepodařilo smazat. Zkus to znovu.';
    } finally {
      deleting = false;
      for (const button of buttons) button.removeAttribute('aria-disabled');
      nextFocus?.focus();
    }
  }

  function render(data, focusId) {
    const rows = document.createDocumentFragment();
    let focus;
    for (const item of data) {
      const row = document.createElement('li');
      const heading = document.createElement('div');
      heading.className = 'game-inventory-item-heading';
      const name = document.createElement('h3');
      name.textContent = item.name;
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.setAttribute('aria-label', 'Upravit předmět');
      edit.setAttribute('aria-haspopup', 'dialog');
      edit.title = 'Upravit předmět';
      edit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15z"/></svg>';
      edit.addEventListener('click', () => { if (!deleting) openForm(item); });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'game-inventory-item-delete';
      remove.setAttribute('aria-label', 'Smazat předmět');
      remove.title = 'Smazat předmět';
      remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>';
      remove.addEventListener('click', () => removeItem(item, row));
      const actions = document.createElement('div');
      actions.className = 'game-inventory-item-actions';
      actions.append(edit, remove);
      heading.append(name, actions);
      if (item.id === focusId) focus = edit;
      const meta = document.createElement('p');
      meta.className = 'game-inventory-item-meta';
      for (const detail of inventoryItemDetails(item)) {
        const part = document.createElement('span');
        part.textContent = detail;
        meta.append(part);
      }
      row.append(heading, meta);
      if (item.note) {
        const note = document.createElement('p');
        note.className = 'game-inventory-item-note';
        note.textContent = item.note;
        row.append(note);
      }
      rows.append(row);
    }
    list.replaceChildren(rows);
    items = data;
    list.hidden = data.length === 0;
    status.classList.remove('error');
    status.textContent = data.length ? '' : 'Zatím nemáš žádné předměty.';
    return focus;
  }

  return async () => {
    if (requested) return;
    requested = true;
    status.classList.remove('error');
    status.textContent = 'Načítám předměty…';
    try {
      const { data, error } = await db.rpc('player_inventory_items', {
        p_session_token: sessionToken, p_character_id: characterId,
      });
      if (error || !Array.isArray(data) || data.some(item => !item?.id || item.character_id !== characterId)) {
        throw new Error('Neplatná odpověď inventáře.');
      }
      render(data);
      add.hidden = false;
      add.disabled = false;
    } catch {
      requested = false;
      status.textContent = 'Předměty se nepodařilo načíst. Zkus znovu otevřít Inventář.';
      status.classList.add('error');
    }
  };
}
function setupSpells(db, character) {
  const list = $('game-spells');
  const restore = $('game-spells-restore');
  const status = $('game-spells-status');
  let state = spellSlotStateFromRecord(character);
  let busy = false;
  const spells = Array.isArray(character.spells) ? character.spells : [];
  const rulesDialog = $('game-spell-rules');
  const rulesClose = $('game-spell-rules-close');
  const rulesStatus = $('game-spell-rules-status');
  const rulesTitle = $('game-spell-rules-title');
  const rulesContent = $('game-spell-rules-content');
  const guidePanel = $('game-spell-guide');
  const guideContent = $('game-spell-guide-content');
  const guideBack = $('game-spell-guide-back');
  let guideOpener = null;
  function closeGuide() {
    guidePanel.hidden = true;
    rulesTitle.hidden = rulesContent.hidden = false;
    rulesDialog.scrollTop = guideScrollTop;
    guideOpener?.focus({ preventScroll: true });
  }
  let guideScrollTop = 0;
  guideBack.addEventListener('click', closeGuide);
  rulesDialog.addEventListener('cancel', event => {
    if (!guidePanel.hidden) { event.preventDefault(); closeGuide(); }
  });
  let rulesVisit = null;
  rulesClose.addEventListener('click', () => {
    if (!guidePanel.hidden) closeGuide();
    else rulesDialog.close();
  });
  rulesDialog.addEventListener('close', () => {
    if (rulesDialog.open || !rulesVisit) return;
    const { opener } = rulesVisit;
    const target = opener.isConnected === false ? $(opener.id) ?? $('spells-tab') : opener;
    rulesVisit = null;
    target.focus();
  });
  async function openRules(id, opener) {
    if (rulesDialog.open) return;
    const visit = { opener };
    rulesVisit = visit;
    rulesStatus.hidden = false;
    rulesStatus.textContent = 'Načítám pravidla kouzla…';
    rulesTitle.hidden = true;
    guidePanel.hidden = true;
    rulesContent.hidden = false;
    rulesContent.replaceChildren();
    rulesDialog.showModal();
    rulesDialog.scrollTop = 0;
    rulesClose.focus();
    try {
      const entries = await loadSpellCatalog();
      if (!rulesDialog.open || rulesVisit !== visit) return;
      const entry = entries.find(spell => spell.id === id);
      if (!entry) {
        rulesStatus.textContent = 'Pravidla tohoto kouzla v katalogu chybí.';
        return;
      }
      renderSpellCard(entry, rulesTitle, rulesContent, opener => {
        guideOpener = opener;
        guideScrollTop = rulesDialog.scrollTop;
        renderSpellCardGuide(guideContent);
        rulesTitle.hidden = rulesContent.hidden = true;
        guidePanel.hidden = false;
        rulesDialog.scrollTop = 0;
        guideBack.focus();
      });
      rulesStatus.hidden = true;
      rulesTitle.hidden = false;
      rulesTitle.focus();
    } catch {
      if (rulesDialog.open && rulesVisit === visit) {
        rulesStatus.textContent = 'Pravidla se nepodařilo načíst. Zkus to později.';
      }
    }
  }
  function render() {
    const grouped = new Map();
    for (const [spellIndex, spell] of spells.entries()) {
      const item = document.createElement('article');
      item.className = 'game-spell';
      const name = document.createElement('h3');
      name.textContent = `${spell.english_name} (${spell.czech_name})`;
      if (spell.note) {
        const noteId = `game-spell-note-${spellIndex}`;
        const toggle = document.createElement('button');
        toggle.className = 'game-spell-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', noteId);
        toggle.append(name);
        toggle.addEventListener('click', () => {
          const expanded = toggle.getAttribute('aria-expanded') === 'true';
          toggle.setAttribute('aria-expanded', String(!expanded));
          note.hidden = expanded;
        });
        item.append(toggle);
        const note = document.createElement('p');
        note.id = noteId;
        note.hidden = true;
        note.textContent = spell.note;
        item.append(note);
      } else {
        item.append(name);
      }
      if (validSpellCatalogId(spell.catalog_id)) {
        const rules = document.createElement('button');
        rules.id = `game-spell-rules-${spellIndex}`;
        rules.className = 'game-spell-rules-button';
        rules.type = 'button';
        rules.textContent = 'Pravidla';
        rules.setAttribute('aria-haspopup', 'dialog');
        rules.setAttribute('aria-controls', 'game-spell-rules');
        rules.addEventListener('click', () => openRules(spell.catalog_id, rules));
        item.append(rules);
      }
      if (!grouped.has(spell.level)) grouped.set(spell.level, []);
      grouped.get(spell.level).push(item);
    }
    renderSpellGroups(list, character, state, grouped, { busy, onChange: persist });
    restore.disabled = busy || !state.slots.some(row => row.current < row.maximum);
  }
  async function persist(nextState) {
    if (busy || nextState === state) return;
    busy = true;
    status.textContent = 'Ukládám…';
    render();
    try {
      const updated = await updateCharacterField(db, character.id, 'spell_slot_state', serializeSpellSlotState(nextState), gameUser.session_token);
      character.spell_slot_state = updated.spell_slot_state;
      state = spellSlotStateFromRecord(character);
      status.textContent = 'Uloženo';
    } catch {
      status.textContent = 'Pozice se nepodařilo uložit. Zkus to prosím znovu.';
    } finally {
      busy = false;
      render();
    }
  }
  restore.addEventListener('click', () => persist(restoreAllSpellSlots(state)));
  render();
}
let openPanel = null;
function togglePanel(requested) {
  if (requested === 'scene' && !leader) return;
  openPanel = openPanel === requested ? null : requested;
  panel.hidden = openPanel !== 'character';
  dicePanel.hidden = openPanel !== 'dice';
  scenePanel.hidden = openPanel !== 'scene';
  sceneToggle.title = scenePanel.hidden ? 'Otevřít Scénu' : 'Zavřít Scénu';
  sceneToggle.setAttribute('aria-expanded', String(!scenePanel.hidden));
  toggle.title = panel.hidden ? 'Otevřít Studijní panel' : 'Zavřít Studijní panel';
  diceToggle.title = dicePanel.hidden ? 'Otevřít Kostky' : 'Zavřít Kostky';
  toggle.setAttribute('aria-expanded', String(!panel.hidden));
  diceToggle.setAttribute('aria-expanded', String(!dicePanel.hidden));
  if (openPanel === 'character' && !$('inventory-panel').hidden) void loadInventoryItems();
}
toggle.addEventListener('click', () => togglePanel('character'));
diceToggle.addEventListener('click', () => togglePanel('dice'));
sceneToggle.addEventListener('click', () => togglePanel('scene'));

if (valid) {
  const status = $('diary-status');
  try {
    const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = await import('./config.local.js');
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm');
    const db = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const abilitiesBlock = $('compact-str')?.closest('table');
    if (abilitiesBlock) abilitiesBlock.hidden = true;
    try {
      const visibility = await db.rpc('character_section_visibility', { p_session_token: gameUser.session_token });
      const setting = Array.isArray(visibility.data)
        ? visibility.data.find(row => row.section_id === 'abilities') : null;
      const skillsSetting = Array.isArray(visibility.data)
        ? visibility.data.find(row => row.section_id === 'skills') : null;
      const featuresSetting = Array.isArray(visibility.data)
        ? visibility.data.find(row => row.section_id === 'features') : null;
      const spellsSetting = Array.isArray(visibility.data)
        ? visibility.data.find(row => row.section_id === 'spells') : null;
      if (!visibility.error && setting?.is_visible === true && abilitiesBlock) abilitiesBlock.hidden = false;
      if (!visibility.error && skillsSetting?.is_visible === true) $('game-skills').hidden = false;
      if (!visibility.error && featuresSetting?.is_visible === true) $('game-features').hidden = false;
      if (!visibility.error && spellsSetting?.is_visible === true) $('spells-tab').hidden = false;
      else $('spells-tab').hidden = true;
    } catch { /* Keep abilities hidden if visibility cannot be loaded. */ }
    const character = await loadCharacter(db, ids[0].toLowerCase(), gameUser.session_token);
    loadInventoryItems = setupInventoryItems(db, character.id);
    if (!panel.hidden && !$('inventory-panel').hidden) void loadInventoryItems();
    if (!$('game-skills').hidden) renderSkills(character);
    if (!$('game-features').hidden) setupFeatures(db, character);
    if (!$('spells-tab').hidden) setupSpells(db, character);
    $('game-character-name').textContent = character.name ?? 'Postava';
    $('compact-ac').textContent = character.ac ?? '—';
    $('compact-level').textContent = character.level ?? '—';
    for (const key of ['str', 'dex', 'con', 'int', 'wis', 'cha']) {
      const { modifier, save } = abilityValues(character, key);
      if (key === 'dex') $('compact-initiative').textContent = signed(modifier);
      $(`compact-${key}`).textContent = character[key] ?? '—';
      $(`compact-modifier-${key}`).textContent = signed(modifier);
      $(`compact-save-${key}`).textContent = signed(save);
    }
    const delta = $('compact-hp-delta');
    const error = $('compact-hp-error');
    let busy = false;
    function renderHp() {
      $('compact-current-hp').textContent = character.current_hp ?? '—';
      $('compact-max-hp').textContent = character.max_hp ?? '—';
      delta.disabled = busy || character.current_hp == null || character.max_hp == null;
      $('compact-hp-minus').disabled = delta.disabled;
      $('compact-hp-plus').disabled = delta.disabled;
      $('compact-hp-hint').textContent = character.max_hp == null ? 'Nejdřív nastav maximální HP ve Studentském průkazu.' : character.current_hp == null ? 'Nejdřív nastav aktuální HP ve Studentském průkazu.' : '';
    }
    delta.addEventListener('input', () => {
      if (validHpDelta(delta.value, delta.validity.badInput)) {
        delta.setAttribute('aria-invalid', 'false');
        error.textContent = '';
      }
    });
    async function changeHp(direction) {
      if (delta.disabled || busy) return;
      if (!validHpDelta(delta.value, delta.validity.badInput)) {
        error.textContent = 'Zadej kladný celý počet HP.';
        delta.setAttribute('aria-invalid', 'true');
        return;
      }
      error.textContent = '';
      delta.setAttribute('aria-invalid', 'false');
      const value = adjustedHp(character, direction, delta.value);
      if (value === character.current_hp) return;
      busy = true;
      renderHp();
      status.textContent = 'Ukládám…';
      try {
        const updated = await updateCharacterField(db, character.id, 'current_hp', value, gameUser.session_token);
        character.current_hp = updated.current_hp;
        status.textContent = 'Uloženo';
      } catch {
        status.textContent = '';
        error.textContent = 'Nepodařilo se uložit. Zkuste změnu znovu.';
      } finally {
        busy = false;
        renderHp();
      }
    }
    $('compact-hp-minus').addEventListener('click', () => changeHp(-1));
    $('compact-hp-plus').addEventListener('click', () => changeHp(1));
    renderHp();
    status.textContent = '';
  } catch (error) {
    console.error('Načtení kompaktního deníku selhalo:', error);
    status.textContent = 'Postavu se nepodařilo načíst. Ověřte odkaz a přístup k postavě a zkuste stránku obnovit.';
    status.classList.add('error');
    $('game-character-name').textContent = 'Postava nedostupná';
  }
}
