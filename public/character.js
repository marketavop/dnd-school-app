import { loadSpellCatalog, renderSpellCard } from './spell-catalog-card.js';
import { SKILLS, abilityValues, proficiencyBonus, skillValues, validHpDelta, adjustedHp } from './character-rules.js';
import { automaticSpellSlots, restoreAllSpellSlots, serializeSpellSlotState, setManualCorrection, spellSlotStateFromRecord } from './spell-slots.js';
import { renderSpellGroups, spellLevelName } from './spell-groups.js';
import { loadCharacter, updateCharacterField, lowerCharacterHp } from './characters.js';
import { getCurrentUser } from './login.js';
import { portraitImageUrl, uploadPortrait, removePortrait } from './portrait-api.js';
import { renderBasicMarkdown } from './markdown.js';
import { CHARACTER_SECTIONS } from './character-sections.js';
import { inventoryItemDetails, setupInventoryItemForm } from './inventory-items.js';
import { validFeatures, copyFeatures, patchFeature, createCounter, changeCounterCurrent, restoreCounter, resizeCounter } from './character-features.js';

const RACES = new Map([
  ['human', 'Člověk (Human)'], ['elf', 'Elf (Elf)'], ['halfling', 'Půlčík (Halfling)'], ['dwarf', 'Trpaslík (Dwarf)'],
  ['gnome', 'Gnóm (Gnome)'], ['half_elf', 'Půlelf (Half-Elf)'], ['half_orc', 'Půlork (Half-Orc)'], ['tiefling', 'Tiefling (Tiefling)'],
]);
const SUBRACES = new Map([
  ['dwarf', new Map([['hill_dwarf', 'Kopcový trpaslík (Hill Dwarf)'], ['mountain_dwarf', 'Horský trpaslík (Mountain Dwarf)']])],
  ['elf', new Map([['high_elf', 'Vznešený elf (High Elf)'], ['wood_elf', 'Lesní elf (Wood Elf)'], ['drow', 'Temný elf / Drow (Dark Elf)']])],
  ['halfling', new Map([['lightfoot_halfling', 'Půlčík tichošlápek (Lightfoot Halfling)'], ['stout_halfling', 'Půlčík pořízek (Stout Halfling)']])],
  ['gnome', new Map([['forest_gnome', 'Lesní gnóm (Forest Gnome)'], ['rock_gnome', 'Skalní gnóm (Rock Gnome)']])],
]);
const CLASSES = new Map([
  ['barbarian', 'Barbar (Barbarian)'], ['bard', 'Bard (Bard)'], ['cleric', 'Klerik (Cleric)'], ['druid', 'Druid (Druid)'],
  ['fighter', 'Bojovník (Fighter)'], ['monk', 'Mnich (Monk)'], ['paladin', 'Paladin (Paladin)'], ['ranger', 'Hraničář (Ranger)'],
  ['rogue', 'Tulák (Rogue)'], ['sorcerer', 'Čaroděj (Sorcerer)'], ['warlock', 'Černokněžník (Warlock)'], ['wizard', 'Kouzelník (Wizard)'],
]);
const BACKGROUNDS = new Map([
  ['Acolyte', 'Akolyta (Acolyte)'], ['Charlatan', 'Šarlatán (Charlatan)'], ['Criminal', 'Zločinec (Criminal)'],
  ['Entertainer', 'Umělec (Entertainer)'], ['Folk Hero', 'Lidový hrdina (Folk Hero)'], ['Guild Artisan', 'Cechovní řemeslník (Guild Artisan)'],
  ['Hermit', 'Poustevník (Hermit)'], ['Noble', 'Šlechtic (Noble)'], ['Outlander', 'Poutník z divočiny (Outlander)'],
  ['Sage', 'Učenec (Sage)'], ['Sailor', 'Námořník (Sailor)'], ['Soldier', 'Voják (Soldier)'], ['Urchin', 'Dítě ulice (Urchin)'],
]);

function backgroundLabel(value) {
  return value == null ? null : BACKGROUNDS.get(value) ?? value;
}

function backgroundValue(value) {
  if (value == null) return value;
  for (const [stored, display] of BACKGROUNDS) if (value === display) return stored;
  return value;
}
const status = document.querySelector('#load-status');
const card = document.querySelector('#student-card');
const ids = new URLSearchParams(window.location.search).getAll('character_id');
const readOnly = new URLSearchParams(window.location.search).has('mode')
  || Boolean(window.parent && window.parent !== window);
if (new URLSearchParams(window.location.search).get('mode') === 'leader' && window.parent !== window) {
  document.documentElement?.setAttribute('data-leader-embed', 'true');
  document.body?.setAttribute('data-leader-embed', 'true');
}
const playerSessionToken = readOnly ? null : getCurrentUser()?.session_token;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function showError(message) {
  status.textContent = message;
  status.dataset.error = 'true';
}

function showValue(selector, value) {
  const element = document.querySelector(selector);
  element.textContent = value ?? '—';
  element.dataset.empty = String(value == null);
}

function featureList(character) {
  return validFeatures(character.features) ? copyFeatures(character.features) : null;
}

function publishSectionVisibility(rows) {
  document.dispatchEvent?.(new CustomEvent('study-guide-section-visibility', { detail: rows }));
}

function signed(value) {
  return value == null ? '' : value > 0 ? `+${value}` : String(value);
}

let skillStatesRpcEnabled = false;
let skillEditing = false;

let skillRenderer = character => renderSkills(character);

function refreshSkills(character) {
  skillRenderer(character);
}

function renderSkills(character, onToggle = null) {
  const content = document.querySelector('#character-skills');
  const focusedCode = document.activeElement?.dataset?.skillCode;
  content.replaceChildren();
  let proficientCount = 0;
  let expertiseCount = 0;
  for (const skill of SKILLS) {
    const { proficient, state, bonus } = skillValues(character, skill);
    if (state > 0) proficientCount++;
    if (state === 2) expertiseCount++;
    const row = document.createElement('article');
    row.className = 'skill-row';
    const proficiency = document.createElement(onToggle ? 'button' : 'span');
    proficiency.className = onToggle ? 'skill-toggle' : 'skill-proficiency';
    proficiency.dataset.proficient = String(proficient);
    proficiency.textContent = ['○', '●', '●●'][state];
    proficiency.setAttribute('aria-label', skill.czechName + ': ' + ['Bez zdatnosti', 'Zdatnost', 'Kvalifikace'][state]);
    if (onToggle) {
      proficiency.type = 'button';
      proficiency.dataset.skillCode = skill.code;
      proficiency.addEventListener('click', () => onToggle(skill.code));
    } else {
      proficiency.setAttribute('role', 'img');
    }
    const name = document.createElement('span');
    name.className = 'skill-name';
    name.textContent = skill.czechName;
    const englishName = document.createElement('span');
    englishName.className = 'term-english';
    englishName.textContent = ` (${skill.englishName})`;
    name.append(englishName);
    const ability = document.createElement('span');
    ability.className = 'skill-ability';
    ability.textContent = skill.ability.toUpperCase();
    const result = document.createElement('output');
    result.className = 'skill-bonus';
    result.textContent = signed(bonus);
    result.setAttribute('aria-label', `Bonus ${skill.czechName}`);
    row.append(proficiency, name, ability, result);
    content.append(row);
    if (onToggle && focusedCode === skill.code) proficiency.focus?.();
  }
  document.querySelector('#skills-count').textContent = String(proficientCount);
  document.querySelector('#skills-expertise-count').textContent = String(expertiseCount);
}

function skillProficiencies(character) {
  return Object.fromEntries(SKILLS.filter(skill => Object.hasOwn(character.skill_proficiencies ?? {}, skill.code))
    .map(skill => [skill.code, skillValues(character, skill).state]));
}

// Never infer server capabilities from an empty object or retry as booleans.
function validSkillData(character) {
  const values = character.skill_proficiencies;
  return values === undefined || (values !== null && typeof values === 'object'
    && !Array.isArray(values) && Object.entries(values).every(([code, value]) =>
      SKILLS.some(skill => skill.code === code) && (typeof value === 'boolean' || value === 0 || value === 1 || value === 2)));
}

function setupSkills(db, character) {
  const status = document.querySelector('#skills-status');
  const retry = document.querySelector('#skills-retry');
  let desired = skillProficiencies(character);
  let saving = false;
  let failed = false;
  let pendingSave = null;
  const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
  function render(displayCharacter = character) {
    const editable = skillStatesRpcEnabled && validSkillData(displayCharacter);
    renderSkills(displayCharacter, readOnly || !editable || !skillEditing ? null : toggle);
    if (!readOnly && !editable) {
      setStatus('Úprava dovedností není dostupná: ověř dostupnost nové verze a platnost dat.', false);
      retry.hidden = true;
    }
  }
  function setStatus(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
    retry.hidden = !error;
  }
  function persist() {
    if (readOnly || !skillStatesRpcEnabled || !validSkillData(character)) return Promise.resolve();
    if (saving) return pendingSave;
    saving = true; failed = false; setStatus('Ukládám…');
    pendingSave = (async () => {
      try {
      while (true) {
        const saved = { ...desired };
        const updated = await updateCharacterField(db, character.id, 'skill_proficiencies', saved, playerSessionToken, 'states-v1');
        if (same(saved, desired)) {
          character.skill_proficiencies = skillProficiencies(updated);
          break;
        }
      }
      setStatus('Uloženo');
      } catch {
        failed = true;
        setStatus('Změnu zdatnosti se nepodařilo uložit.', true);
      } finally {
        saving = false;
        pendingSave = null;
        render();
      }
    })();
    return pendingSave;
  }
  function toggle(code) {
    if (!skillEditing || !skillStatesRpcEnabled || !validSkillData(character)) return Promise.resolve();
    desired = { ...desired };
    desired[code] = ((desired[code] ?? 0) + 1) % 3;
    character.skill_proficiencies = desired;
    render();
    document.querySelector('#character-skills').children[SKILLS.findIndex(skill => skill.code === code)]?.children[0]?.focus?.();
    return persist();
  }
  retry.addEventListener('click', () => {
    if (failed) return persist();
  });
  skillRenderer = render;
  render();
}

function renderFeatures(character, onEdit, onDelete, disabled = false, onCounter = null) {
  const content = document.querySelector('#character-features');
  const counterControls = new Map();
  content.replaceChildren();
  const features = featureList(character);
  if (!features) {
    content.textContent = 'Neplatná data schopností. Obnov stránku nebo se obrať na vedoucího kroužku.';
    return counterControls;
  }
  if (!features.length) {
    content.textContent = 'Zatím nemáš zapsané žádné schopnosti.';
    return counterControls;
  }
  for (const [index, feature] of features.entries()) {
    const item = document.createElement('article');
    const name = document.createElement('h3');
    name.textContent = feature.name;
    const note = document.createElement('p');
    note.textContent = feature.note ?? '';
    item.append(name, note);
    if (feature.reminder) {
      const reminder = document.createElement('div');
      reminder.className = 'feature-reminder';
      const heading = document.createElement('strong');
      heading.textContent = 'Moje připomínka';
      const text = document.createElement('p');
      text.textContent = feature.reminder;
      reminder.append(heading, text);
      item.append(reminder);
    }
    if (onEdit) {
      const actions = document.createElement('div');
      actions.className = 'feature-item-actions';
      const edit = document.createElement('button');
      edit.type = 'button'; edit.textContent = 'Upravit';
      edit.addEventListener('click', () => onEdit(index));
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Smazat';
      edit.disabled = remove.disabled = disabled;
      remove.addEventListener('click', () => onDelete(index));
      actions.append(edit, remove);
      item.append(actions);
    }
    if (feature.counter) {
      const counter = document.createElement('div');
      counter.className = 'feature-counter';
      const value = document.createElement('output');
      value.className = 'feature-counter-value';
      value.textContent = `${feature.counter.current}/${feature.counter.max}`;
      value.setAttribute('aria-label', `Zbývající body: ${feature.name}`);
      value.setAttribute('aria-live', 'polite');
      value.tabIndex = -1;
      counter.append(value);
      const controls = { value };
      if (onCounter) {
        for (const [action, text, label] of [['minus', '−', 'Odečíst jeden bod'], ['plus', '+', 'Přidat jeden bod'], ['restore', 'Obnovit', 'Obnovit zásobu']]) {
          const button = document.createElement('button');
          button.type = 'button'; button.textContent = text;
          button.setAttribute('aria-label', `${label}: ${feature.name}`);
          button.disabled = disabled || (action === 'minus' ? feature.counter.current === 0 : feature.counter.current === feature.counter.max);
          button.addEventListener('click', () => onCounter(index, action, button));
          controls[action] = button;
          counter.append(button);
        }
      }
      counterControls.set(index, controls);
      item.append(counter);
    }
    content.append(item);
  }
  return counterControls;
}

function setupFeatures(db, character) {
  const form = document.querySelector('#features-form');
  const title = document.querySelector('#features-form-title');
  const name = document.querySelector('#feature-name');
  const note = document.querySelector('#feature-note');
  const reminder = document.querySelector('#feature-reminder');
  const reminderCount = document.querySelector('#feature-reminder-count');
  function updateReminderCount() {
    const count = [...reminder.value].length;
    reminderCount.textContent = `${count}/300`;
    reminderCount.dataset.error = String(count > 300);
  }
  const counterEnabled = document.querySelector('#feature-counter-enabled');
  const counterMax = document.querySelector('#feature-counter-max');
  const save = document.querySelector('#feature-save');
  const cancel = document.querySelector('#feature-cancel');
  const error = document.querySelector('#feature-error');
  const message = document.querySelector('#features-status');
  let editingIndex = null, busy = false, needsRefresh = false, reselectRequired = false;
  // Only this controller owns confirmed features; other field responses never replace it.
  let confirmed = featureList(character);
  let counterBase = { enabled: false, max: null }, counterControls = new Map();
  function loadCounterForm(feature) {
    counterEnabled.checked = Boolean(feature?.counter);
    counterMax.value = feature?.counter ? String(feature.counter.max) : '';
    counterBase = { enabled: counterEnabled.checked, max: feature?.counter?.max ?? null };
  }
  function counterConfigurationChanged() {
    return counterEnabled.checked !== counterBase.enabled
      || (counterEnabled.checked && Number(counterMax.value) !== counterBase.max);
  }
  function clearForm() {
    editingIndex = null; name.value = ''; note.value = ''; error.textContent = '';
    reminder.value = ''; reminder.setAttribute('aria-invalid', 'false'); updateReminderCount();
    reselectRequired = false;
    loadCounterForm(null);
    counterMax.setAttribute('aria-invalid', 'false');
    name.setAttribute('aria-invalid', 'false'); note.setAttribute('aria-invalid', 'false');
  }
  function validationError() {
    if (!/\S/u.test(name.value)) return 'Název schopnosti je povinný.';
    if ([...name.value].length > 100) return 'Název může mít nejvýše 100 znaků.';
    if ([...note.value].length > 2000) return 'Poznámka může mít nejvýše 2 000 znaků.';
    if ([...reminder.value].length > 300) return 'Připomínka může mít nejvýše 300 znaků.';
    if (counterEnabled.checked && !validCounterMaximum()) return 'Maximální počet bodů musí být celé číslo od 1 do 100.';
    return '';
  }
  function validCounterMaximum() {
    const max = Number(counterMax.value);
    return counterMax.value.trim() !== '' && !counterMax.validity.badInput && Number.isInteger(max) && max >= 1 && max <= 100;
  }
  async function changeCounter(index, action, button) {
    if (busy || readOnly || !confirmed) return;
    if (needsRefresh) return refreshConfirmed();
    if (reselectRequired) return;
    const current = confirmed[index]?.counter;
    if (!current || !['minus', 'plus', 'restore'].includes(action)) return;
    if (action === 'minus' ? current.current === 0 : current.current === current.max) return;
    const counter = action === 'restore' ? restoreCounter(current) : changeCounterCurrent(current, action === 'minus' ? -1 : 1);
    const next = confirmed.map((feature, i) => i === index ? patchFeature(feature, { counter }) : feature);
    const hadFocus = document.activeElement === button;
    await store(next, () => {});
    // Replacing the list removes the focused button. Restore keyboard focus without stealing it from another field.
    if (hadFocus && document.activeElement === document.body) {
      const controls = counterControls.get(index);
      const target = controls?.[action]?.disabled ? controls.value : controls?.[action];
      target?.focus();
    }
  }
  async function removeFeature(index) {
    if (busy || readOnly || !confirmed) return;
    if (needsRefresh) return refreshConfirmed();
    if (reselectRequired) return;
    const features = confirmed;
    await store(features.filter((_, itemIndex) => itemIndex !== index), () => {
      if (editingIndex === index) clearForm();
      else if (editingIndex !== null && editingIndex > index) editingIndex--;
    });
  }
  function render() {
    const features = confirmed;
    const renderedCounters = renderFeatures(character, readOnly ? null : index => {
      if (busy || !features) return;
      if (needsRefresh) return refreshConfirmed();
      const keepConfiguration = reselectRequired && counterConfigurationChanged();
      editingIndex = index;
      if (!reselectRequired) { name.value = features[index].name; note.value = features[index].note; reminder.value = features[index].reminder ?? ''; }
      updateReminderCount();
      if (!keepConfiguration) loadCounterForm(features[index]);
      else counterBase = { enabled: Boolean(features[index].counter), max: features[index].counter?.max ?? null };
      reselectRequired = false;
      error.textContent = ''; render(); name.focus();
    }, readOnly ? null : removeFeature, busy, readOnly ? null : changeCounter);
    counterControls = renderedCounters;
    form.hidden = readOnly;
    title.textContent = editingIndex === null ? 'Přidat schopnost' : 'Upravit schopnost';
    save.textContent = editingIndex === null ? 'Přidat schopnost' : 'Uložit změny';
    cancel.hidden = editingIndex === null && !reselectRequired;
    const atLimit = features?.length >= 100 && editingIndex === null && !reselectRequired;
    name.disabled = note.disabled = save.disabled = busy || atLimit || !features || readOnly;
    reminder.disabled = name.disabled;
    counterEnabled.disabled = name.disabled;
    counterMax.disabled = name.disabled || !counterEnabled.checked;
    cancel.disabled = busy || readOnly;
    if (!features) error.textContent = 'Neplatná data schopností. Zápis je zablokovaný; obrať se na vedoucího kroužku.';
    if (atLimit) message.textContent = 'Dosáhl/a jsi maximálního počtu 100 schopností.';
  }
  async function refreshConfirmed() {
    if (busy || readOnly) return;
    busy = true; message.textContent = 'Načítám potvrzené schopnosti…'; render();
    try {
      const loaded = await loadCharacter(db, character.id, playerSessionToken);
      const next = copyFeatures(loaded.features);
      // Without stable IDs, conservatively reselect a draft's target after any changed list,
      // including indistinguishable duplicate names/notes whose counters were reordered.
      const changed = JSON.stringify(next) !== JSON.stringify(confirmed);
      const hasDraft = editingIndex !== null || name.value !== '' || note.value !== '' || reminder.value !== '' || counterEnabled.checked;
      confirmed = next; character.features = next;
      needsRefresh = false;
      if (changed && hasDraft) { editingIndex = null; reselectRequired = true; }
      error.textContent = changed && hasDraft
        ? 'Seznam se změnil. Rozepsaný text zůstává; vyber znovu Upravit u cílové schopnosti, nebo zruš návrh.'
        : 'Potvrzený stav byl načten. Zkontroluj návrh a akci proveď znovu.';
      message.textContent = 'Potvrzený stav načten';
    } catch {
      error.textContent = 'Potvrzené schopnosti se nepodařilo načíst. Rozepsané údaje zůstávají. Zkus to znovu.';
    } finally { busy = false; render(); }
  }
  async function store(nextFeatures, onSuccess) {
    if (busy || readOnly || !confirmed || needsRefresh || reselectRequired) return;
    busy = true; error.textContent = ''; message.textContent = 'Ukládám…'; message.dataset.error = 'false'; render();
    try {
      const updated = await updateCharacterField(db, character.id, 'features', nextFeatures, playerSessionToken);
      confirmed = copyFeatures(updated.features);
      character.features = confirmed; onSuccess(); message.textContent = 'Uloženo';
    } catch {
      needsRefresh = true;
      error.textContent = 'Nepodařilo se potvrdit uložení. Rozepsané údaje zůstávají. Před další změnou znovu zvol akci pro načtení potvrzeného stavu.';
      message.textContent = 'Výsledek uložení není potvrzený'; message.dataset.error = 'true';
    } finally { busy = false; render(); }
  }
  async function submit() {
    if (busy || readOnly || !confirmed) return;
    if (needsRefresh) return refreshConfirmed();
    if (reselectRequired) {
      error.textContent = 'Vyber znovu Upravit u cílové schopnosti, nebo zruš rozepsaný návrh.';
      return;
    }
    const issue = validationError();
    if (issue) {
      error.textContent = issue;
      name.setAttribute('aria-invalid', String(!/\S/u.test(name.value) || [...name.value].length > 100));
      note.setAttribute('aria-invalid', String([...note.value].length > 2000));
      reminder.setAttribute('aria-invalid', String([...reminder.value].length > 300));
      counterMax.setAttribute('aria-invalid', String(counterEnabled.checked && !validCounterMaximum()));
      return;
    }
    const features = confirmed;
    const changes = { name: name.value, note: note.value, reminder: reminder.value };
    let entry = patchFeature(editingIndex === null ? { name: name.value, note: note.value } : features[editingIndex], changes);
    if (editingIndex === null || counterConfigurationChanged()) {
      if (!counterEnabled.checked) delete entry.counter;
      else {
        const max = Number(counterMax.value);
        entry = patchFeature(entry, { counter: entry.counter ? resizeCounter(entry.counter, max) : createCounter(max) });
      }
    }
    const next = editingIndex === null ? [...features, entry] : features.map((feature, index) => index === editingIndex ? entry : feature);
    await store(next, clearForm);
  }
  form.addEventListener('submit', event => { event.preventDefault(); return submit(); });
  cancel.addEventListener('click', () => { if (!busy) { clearForm(); render(); } });
  counterEnabled.addEventListener('change', () => {
    if (busy || readOnly) return;
    counterMax.disabled = !counterEnabled.checked || counterEnabled.disabled;
    counterMax.setAttribute('aria-invalid', 'false');
    error.textContent = '';
  });
  reminder.addEventListener('input', updateReminderCount);
  for (const input of [name, note, reminder, counterMax]) input.addEventListener('input', () => {
    updateReminderCount();
    if (error.textContent) { error.textContent = ''; input.setAttribute('aria-invalid', 'false'); }
  });
  loadCounterForm(null);
  reminder.value = ''; updateReminderCount();
  render();
}

function label(code, labels, fallback) {
  return code == null ? null : labels.get(code) ?? fallback;
}

function setupDiceRoller() {
  const dialog = document.querySelector('#dice-dialog');
  const result = document.querySelector('#dice-result');
  const reroll = document.querySelector('#dice-reroll');
  let lastSides = null;
  const roll = sides => {
    lastSides = sides;
    result.textContent = `Výsledek hodu k${sides}: ${Math.floor(Math.random() * sides) + 1}`;
    reroll.textContent = `Hodit k${sides} znovu`;
    reroll.disabled = false;
  };
  document.querySelector('#dice-toggle').addEventListener('click', () => dialog.showModal());
  document.querySelector('#dice-close').addEventListener('click', () => dialog.close());
  for (const sides of [4, 6, 8, 10, 12, 20]) {
    document.querySelector(`#dice-d${sides}`).addEventListener('click', () => roll(sides));
  }
  reroll.addEventListener('click', () => { if (lastSides) roll(lastSides); });
}

async function setupPortrait(character, reload) {
  const portrait = document.querySelector('#portrait');
  const placeholder = document.querySelector('#portrait-placeholder');
  const message = document.querySelector('#portrait-status');
  const report = (text, error = false) => {
    message.textContent = text;
    message.setAttribute('class', error ? 'portrait-error' : '');
  };
  const upload = document.querySelector('#portrait-upload');
  const remove = document.querySelector('#portrait-remove');
  const file = document.querySelector('#portrait-file');
  let hasImage = character.portrait_path != null;
  let busy = false, uncertain = false;
  const reset = () => {
    portrait.hidden = true;
    portrait.removeAttribute('src');
    placeholder.removeAttribute('hidden');
  };
  const buttons = () => {
    upload.textContent = hasImage ? 'Změnit obrázek' : 'Nahrát obrázek';
    remove.hidden = !hasImage;
    upload.disabled = remove.disabled = file.disabled = busy || uncertain;
  };
  portrait.addEventListener('load', () => {
    if (!portrait.getAttribute('src')) return;
    portrait.hidden = false;
    // SVG does not reflect the HTML hidden property; use the attribute for CSS.
    placeholder.setAttribute('hidden', '');
  });
  portrait.addEventListener('error', () => {
    reset(); report('Obrázek se nepodařilo zobrazit.', true);
  });
  const refresh = async () => {
    reset();
    if (!hasImage) return;
    const url = await portraitImageUrl(character.id);
    hasImage = url !== null;
    if (url) portrait.src = url;
  };
  try { await refresh(); }
  catch { report('Portrét se nepodařilo načíst. Zkuste obnovit stránku.', true); }
  buttons();
  if (readOnly || getCurrentUser()?.role !== 'player') return;
  const change = async (action, selectedFile) => {
    if (busy || uncertain) return;
    busy = true; buttons();
    report('Ukládám portrét…');
    try {
      const result = action === 'upload'
        ? await uploadPortrait(character.id, selectedFile) : await removePortrait(character.id);
      hasImage = result.object_path !== null;
      report(result.cleanup_pending
        ? 'Portrét uložen; úklid starého souboru čeká na dokončení.' : 'Portrét uložen.');
      try { await refresh(); }
      catch { report('Změna byla uložena, ale portrét se nepodařilo načíst. Obnovte stránku.', true); }
    } catch (error) {
      report(error.code === 'FILE_TOO_LARGE' ? error.message : 'Změna portrétu se nezdařila.', true);
      if (error.status === 409 || error.outcome_unknown) {
        uncertain = true;
        try {
          const current = await reload();
          hasImage = current.portrait_path != null;
          await refresh();
          uncertain = false;
          report('Výsledek požadavku nebyl potvrzen. Zobrazen je aktuální stav; můžete zkusit akci znovu.', true);
        } catch {
          reset();
          report('Aktuální stav nelze ověřit. Před další změnou obnovte stránku.', true);
        }
      }
    } finally { busy = false; file.value = ''; buttons(); }
  };
  upload.addEventListener('click', () => { if (!busy && !uncertain) file.click(); });
  file.addEventListener('change', () => {
    const selected = file.files?.[0];
    if (selected) return change('upload', selected);
  });
  remove.addEventListener('click', () => change('remove'));
}

function setupTabs(loadInventoryItems) {
  const names = ['card', 'spells', 'inventory', 'notes'];
  const tabs = names.map(name => document.querySelector('#tab-' + name));
  const panels = names.map(name => document.querySelector('#panel-' + name));
  let active = 0;
  function select(index) {
    // Flush a focused editor through its existing blur handler before hiding it.
    if (index !== active) document.activeElement?.blur();
    active = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (names[index] === 'inventory') void loadInventoryItems();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => { select(i); tab.focus(); });
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? names.length - 1 :
        (i + (event.key === 'ArrowRight' ? 1 : -1) + names.length) % names.length;
      select(index);
      tabs[index].focus();
    });
  });
  const requested = new URLSearchParams(window.location.search).get('tab');
  select(names.indexOf(requested) >= 0 ? names.indexOf(requested) : 0);
  document.querySelector('#student-pages').hidden = false;
}

function setupSpells(db, character) {
  const section = document.querySelector('#spells');
  if (!section) return;
  const form = document.querySelector('#spells-form');
  const title = document.querySelector('#spells-form-title');
  const english = document.querySelector('#spell-english-name');
  const czech = document.querySelector('#spell-czech-name');
  const level = document.querySelector('#spell-level');
  const note = document.querySelector('#spell-note');
  const save = document.querySelector('#spell-save');
  const cancel = document.querySelector('#spell-cancel');
  const addOpen = document.querySelector('#spell-add-open');
  const catalogDialog = document.querySelector('#spell-catalog-dialog');
  const catalogSearch = document.querySelector('#spell-catalog-search');
  const catalogView = document.querySelector('#spell-catalog-view');
  const catalogLevel = document.querySelector('#spell-catalog-level');
  let catalogViewValue = 'all';
  let catalogLevelValue = 'all';
  function radioChoices(group, legend, choices, selected) {
    const caption = document.createElement('legend');
    caption.textContent = legend;
    group.replaceChildren(caption);
    for (const [value, text] of choices) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = group.id;
      input.value = value;
      input.checked = value === selected;
      label.append(input, document.createTextNode(text));
      group.append(label);
    }
  }
  const catalogList = document.querySelector('#spell-catalog-list');
  const catalogStatus = document.querySelector('#spell-catalog-status');
  const catalogOverview = document.querySelector('#spell-catalog-overview');
  const catalogDetail = document.querySelector('#spell-catalog-detail');
  const catalogDetailTitle = document.querySelector('#spell-catalog-detail-title');
  const catalogDetailContent = document.querySelector('#spell-catalog-detail-content');
  const catalogAdd = document.querySelector('#spell-catalog-add');
  const catalogAddStatus = document.querySelector('#spell-catalog-add-status');
  const catalogBack = document.querySelector('#spell-catalog-back');
  const catalogClose = document.querySelector('#spell-catalog-close');
  const catalogTitle = document.querySelector('#spell-catalog-title');
  const rulesStatus = document.querySelector('#spell-rules-status');
  let catalogReturnTarget = null;
  let catalogVisit = null;
  let selectedCatalogSpell = null;
  let addingCatalogSpell = false;
  const formDialog = document.querySelector('#spell-form-dialog');
  const formClose = document.querySelector('#spell-form-close');
  const error = document.querySelector('#spells-error');
  const status = document.querySelector('#spells-status');
  let editingIndex = null, busy = false;
  const noteObserver = new ResizeObserver(entries => {
    for (const entry of entries) {
      const note = entry.target;
      const toggle = note.nextElementSibling;
      if (!note.clientHeight || !toggle?.classList.contains('spell-note-toggle')) continue;
      if (toggle.getAttribute('aria-expanded') === 'true') { toggle.hidden = false; continue; }
      toggle.hidden = note.scrollHeight <= note.clientHeight + 1;
    }
  });
  const spells = () => Array.isArray(character.spells) ? character.spells : [];
  const spellLimit = 100;
  const hasCatalogSpell = id => spells().some(spell => spell.catalog_id === id);
  let catalogSpells = null;
  function openSpellDialog(rulesOpener = null) {
    catalogVisit = { rulesOpener };
    const fromList = Boolean(rulesOpener);
    catalogTitle.textContent = fromList ? 'Pravidla kouzla' : 'Katalog kouzel';
    catalogBack.hidden = fromList;
    catalogOverview.hidden = fromList;
    catalogDetail.hidden = true;
    rulesStatus.hidden = !fromList;
    rulesStatus.textContent = fromList ? 'Načítám pravidla kouzla…' : '';
    selectedCatalogSpell = null;
    catalogDialog.showModal();
    catalogDialog.scrollTop = 0;
    (fromList ? catalogClose : catalogSearch).focus();
    return catalogVisit;
  }
  async function openSpellRules(id, opener) {
    if (catalogDialog.open || formDialog.open) return;
    const visit = openSpellDialog(opener);
    try {
      const entries = await loadSpellCatalog();
      if (!catalogDialog.open || catalogVisit !== visit) return;
      const entry = entries.find(spell => spell.id === id);
      if (!entry) {
        rulesStatus.textContent = 'Pravidla tohoto kouzla v katalogu chybí.';
        return;
      }
      rulesStatus.hidden = true;
      showCatalogDetail(entry, opener);
    } catch {
      if (catalogDialog.open && catalogVisit === visit) {
        rulesStatus.textContent = 'Pravidla se nepodařilo načíst. Zkus to později.';
      }
    }
  }
  const searchKey = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('cs');
  const czechSpellOrder = new Intl.Collator('cs');
  function recommendationFilter() {
    const { level, class_code: classCode, race_code: race, subrace_code: subrace } = character;
    if (level !== 1) return null;
    const subraceChoices = SUBRACES.get(race);
    const matchingSubrace = subraceChoices?.has(subrace) ? subrace : null;
    const knownRace = RACES.has(race) && (!subraceChoices || matchingSubrace);
    if (!CLASSES.has(classCode) && !knownRace) return null;

    return spell => {
      if (spell.level < 0 || spell.level > 1) return false;
      const { classes, races, subraces } = spell.sources ?? {};
      const fromClass = (classCode === 'wizard' || classCode === 'druid') && classes?.includes(classCode);
      const fromRace = RACES.has(race) && races?.includes(race);
      const fromSubrace = matchingSubrace && subraces?.includes(matchingSubrace);
      const highElfCantrip = matchingSubrace === 'high_elf' && spell.level === 0 && classes?.includes('wizard');
      return fromClass || fromRace || fromSubrace || highElfCantrip;
    };
  }
  function showCatalogDetail(spell, opener) {
    const rulesOnly = Boolean(catalogVisit?.rulesOpener);
    selectedCatalogSpell = rulesOnly ? null : spell;
    catalogAdd.hidden = readOnly || rulesOnly;
    catalogAddStatus.hidden = true;
    catalogAddStatus.textContent = '';
    const alreadyAdded = hasCatalogSpell(spell.id);
    catalogAdd.disabled = alreadyAdded;
    catalogAdd.textContent = alreadyAdded ? 'Již přidáno' : 'Přidat do mých kouzel';
    catalogReturnTarget = opener;
    catalogOverview.hidden = true;
    catalogDetail.hidden = false;
    renderSpellCard(spell, catalogDetailTitle, catalogDetailContent, opener => {
      document.dispatchEvent(new CustomEvent('spell-card-guide-open', { detail: { opener } }));
    });
    catalogDialog.scrollTop = 0;
    catalogDetailTitle.focus();
  }
  function renderCatalog() {
    catalogList.replaceChildren();
    catalogList.scrollTop = 0;
    if (!catalogSpells) return;
    const query = searchKey(catalogSearch.value.trim());
    const recommend = !query && catalogViewValue === 'recommended' ? recommendationFilter() : null;
    const matches = catalogSpells.filter(spell =>
      (catalogLevelValue === 'all' || spell.level === Number(catalogLevelValue)) && (recommend
      ? recommend(spell)
      : searchKey(`${spell.english_name} ${spell.czech_name}`).includes(query)));
    if (!matches.length) {
      catalogStatus.textContent = recommend
        ? 'Pro tuto postavu zatím nemáme doporučená kouzla. Vyber „Všechna kouzla“.'
        : 'Žádná kouzla nenalezena';
      return;
    }
    catalogStatus.textContent = '';
    matches.sort((a, b) => a.level - b.level || czechSpellOrder.compare(a.czech_name, b.czech_name)
      || czechSpellOrder.compare(a.english_name, b.english_name));
    let groupLevel = null;
    let groupList = null;
    for (const spell of matches) {
      if (spell.level !== groupLevel) {
        groupLevel = spell.level;
        const group = document.createElement('li');
        group.className = 'spell-catalog-group';
        const heading = document.createElement('h4');
        heading.textContent = spell.level === 0 ? 'Triky' : `Kouzla ${spell.level}. úrovně`;
        groupList = document.createElement('ul');
        group.append(heading, groupList);
        catalogList.append(group);
      }
      const item = document.createElement('li');
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'spell-catalog-open';
      const name = document.createElement('strong');
      name.textContent = `${spell.english_name} (${spell.czech_name})`;
      open.append(name);
      open.addEventListener('click', () => showCatalogDetail(spell, open));
      item.append(open);
      groupList.append(item);
    }
  }
  function reset() {
    editingIndex = null;
    form.reset();
    level.value = '0';
    english.readOnly = czech.readOnly = level.disabled = false;
    title.textContent = 'Přidat kouzlo';
    save.textContent = 'Přidat kouzlo';
    cancel.hidden = true;
    error.textContent = '';
  }
  function spellEntriesByLevel() {
    noteObserver.disconnect();
    const grouped = new Map();
    for (const [index, spell] of spells().entries()) {
      const item = document.createElement('article'); item.className = 'spell-entry';
      const heading = document.createElement('h3'); heading.textContent = `${spell.english_name} (${spell.czech_name})`;
      const spellLevel = document.createElement('p'); spellLevel.textContent = spellLevelName(spell.level);
      const headingRow = document.createElement('div'); headingRow.className = 'spell-entry-heading';
      headingRow.append(heading);
      item.append(headingRow, spellLevel);
      if (spell.catalog_id) {
        const rules = document.createElement('button');
        rules.type = 'button';
        rules.className = 'spell-rules-button';
        rules.setAttribute('aria-haspopup', 'dialog');
        rules.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6v14M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Z"/></svg>';
        rules.append(document.createTextNode('Pravidla'));
        rules.addEventListener('click', () => openSpellRules(spell.catalog_id, rules));
        item.append(rules);
      }
      if (spell.note) {
        const paragraph = document.createElement('p');
        paragraph.className = 'spell-note-preview';
        paragraph.id = `spell-note-preview-${index}`;
        paragraph.textContent = spell.note;
        const noteToggle = document.createElement('button');
        noteToggle.className = 'spell-note-toggle';
        noteToggle.type = 'button';
        noteToggle.hidden = true;
        noteToggle.setAttribute('aria-expanded', 'false');
        noteToggle.setAttribute('aria-controls', paragraph.id);
        noteToggle.textContent = 'Zobrazit více';
        noteToggle.addEventListener('click', () => {
          const expanded = noteToggle.getAttribute('aria-expanded') === 'true';
          noteToggle.setAttribute('aria-expanded', String(!expanded));
          paragraph.classList.toggle('is-expanded', !expanded);
          noteToggle.textContent = expanded ? 'Zobrazit více' : 'Zobrazit méně';
        });
        item.append(paragraph, noteToggle);
        noteObserver.observe(paragraph);
      }
      if (!readOnly) {
        const actions = document.createElement('div'); actions.className = 'spell-actions';
        const catalogSpell = Boolean(spell.catalog_id);
        const editLabel = catalogSpell ? 'Upravit poznámku' : 'Upravit kouzlo';
        const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'spell-icon-button';
        edit.setAttribute('aria-label', editLabel); edit.title = editLabel;
        edit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15z"/></svg>';
        edit.addEventListener('click', () => {
          if (busy) return;
          editingIndex = index;
          english.value = spell.english_name; czech.value = spell.czech_name; level.value = String(spell.level); note.value = spell.note;
          english.readOnly = czech.readOnly = level.disabled = catalogSpell;
          title.textContent = editLabel; save.textContent = 'Uložit změny'; cancel.hidden = false; error.textContent = '';
          formDialog.showModal();
          (catalogSpell ? note : english).focus();
        });
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'spell-icon-button spell-icon-delete';
        remove.setAttribute('aria-label', 'Odstranit kouzlo'); remove.title = 'Odstranit kouzlo';
        remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>';
        remove.addEventListener('click', async () => { await persist(spells().filter((_, itemIndex) => itemIndex !== index)); });
        actions.append(edit, remove); headingRow.append(actions);
      }
      if (!grouped.has(spell.level)) grouped.set(spell.level, []);
      grouped.get(spell.level).push(item);
    }
    return grouped;
  }
  function candidate() {
    return { english_name: english.value.trim(), czech_name: czech.value.trim(), level: Number(level.value), note: note.value };
  }
  function valid(spell) {
    return spell.english_name.length > 0 && spell.english_name.length <= 100
      && spell.czech_name.length > 0 && spell.czech_name.length <= 100
      && Number.isInteger(spell.level) && spell.level >= 0 && spell.level <= 9 && spell.note.length <= 2000;
  }
  async function persist(next) {
    if (readOnly || busy) return false;
    busy = true; save.disabled = cancel.disabled = true; status.textContent = 'Ukládám…'; error.textContent = '';
    try {
      const updated = await updateCharacterField(db, character.id, 'spells', next, playerSessionToken);
      character.spells = updated.spells;
      status.textContent = 'Uloženo'; reset(); renderGroups(); return true;
    } catch {
      error.textContent = 'Nepodařilo se uložit. Rozepsané údaje zůstaly zachované.';
      status.textContent = 'Nepodařilo se uložit'; return false;
    } finally { busy = false; save.disabled = cancel.disabled = false; }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (readOnly || busy) return;
    const next = [...spells()];
    const original = editingIndex === null ? null : next[editingIndex];
    if (editingIndex !== null && !original) return;
    if (note.value.length > 2000) {
      error.textContent = 'Poznámka může mít nejvýše 2 000 znaků.';
      return;
    }
    const spell = original?.catalog_id ? { ...original, note: note.value } : candidate();
    if (!valid(spell)) { error.textContent = 'Vyplň oba názvy a zvol úroveň 0 až 9.'; return; }
    if (editingIndex === null) next.push(spell); else next[editingIndex] = spell;
    if (await persist(next)) formDialog.close();
  });
  cancel.addEventListener('click', () => { reset(); formDialog.close(); });
  addOpen.addEventListener('click', async () => {
    if (readOnly) return;
    if (catalogDialog.open || formDialog.open) return;
    catalogSearch.value = '';
    catalogViewValue = recommendationFilter() ? 'recommended' : 'all';
    catalogLevelValue = 'all';
    radioChoices(catalogView, 'Zobrazit', [['recommended', 'Doporučená'], ['all', 'Všechna']], catalogViewValue);
    catalogStatus.textContent = 'Načítám katalog…';
    catalogList.replaceChildren();
    const visit = openSpellDialog();
    if (catalogSpells) { populateCatalogLevels(); renderCatalog(); return; }
    try {
      catalogSpells = await loadSpellCatalog();
      if (catalogDialog.open && catalogVisit === visit) {
        populateCatalogLevels();
        renderCatalog();
      }
    } catch {
      if (catalogDialog.open && catalogVisit === visit) catalogStatus.textContent = 'Katalog se nepodařilo načíst. Vlastní kouzlo můžeš zadat ručně.';
    }
  });
  catalogSearch.addEventListener('input', renderCatalog);
  catalogView.addEventListener('change', event => {
    catalogViewValue = event.target.value;
    renderCatalog();
  });
  catalogLevel.addEventListener('change', event => {
    catalogLevelValue = event.target.value;
    renderCatalog();
  });
  function populateCatalogLevels() {
    const levels = [...new Set(catalogSpells.map(spell => spell.level))].sort((a, b) => a - b);
    radioChoices(catalogLevel, 'Úroveň', [
      ['all', 'Vše'],
      ...levels.map(level => [String(level), level === 0 ? 'Triky' : `${level}. úroveň`]),
    ], catalogLevelValue);
  }
  function showCatalogOverview() {
    catalogDetail.hidden = true;
    catalogOverview.hidden = false;
    catalogDialog.scrollTop = 0;
    (catalogReturnTarget ?? catalogSearch).focus();
  }
  catalogBack.addEventListener('click', () => {
    if (!catalogVisit?.rulesOpener) showCatalogOverview();
  });
  catalogClose.addEventListener('click', () => catalogDialog.close());
  catalogDialog.addEventListener('close', () => {
    if (catalogDialog.open) return;
    const opener = catalogVisit?.rulesOpener;
    catalogVisit = null;
    if (opener) {
      (opener.isConnected === false ? document.querySelector('#tab-spells') : opener).focus();
    }
  });
  catalogDialog.addEventListener('cancel', event => {
    if (addingCatalogSpell) event.preventDefault();
  });
  catalogAdd.addEventListener('click', async () => {
    if (readOnly || busy || !catalogDialog.open || catalogDetail.hidden || !selectedCatalogSpell) return;
    const { id, english_name, czech_name, level } = selectedCatalogSpell;
    if (hasCatalogSpell(id)) {
      catalogAdd.disabled = true;
      catalogAdd.textContent = 'Již přidáno';
      return;
    }
    if (spells().length >= spellLimit) {
      catalogAddStatus.hidden = false;
      catalogAddStatus.textContent = 'Už máš zapsaných 100 kouzel. Nejdřív jedno odstraň.';
      return;
    }
    const next = [...spells(), { english_name, czech_name, level, note: '', catalog_id: id }];
    addingCatalogSpell = true;
    catalogAdd.disabled = catalogBack.disabled = catalogClose.disabled = true;
    catalogAdd.textContent = 'Přidávám…';
    catalogAddStatus.hidden = true;
    const saved = await persist(next);
    addingCatalogSpell = false;
    catalogAdd.disabled = catalogBack.disabled = catalogClose.disabled = false;
    if (saved) {
      showCatalogOverview();
      catalogStatus.textContent = 'Kouzlo přidáno';
    } else {
      catalogAdd.textContent = 'Přidat do mých kouzel';
      catalogAddStatus.hidden = false;
      catalogAddStatus.textContent = 'Kouzlo se nepodařilo přidat. Zkus to znovu.';
      catalogAdd.focus();
    }
  });
  document.querySelector('#spell-catalog-manual').addEventListener('click', () => {
    catalogDialog.close();
    reset(); status.textContent = ''; formDialog.showModal(); english.focus();
  });
  formClose.addEventListener('click', () => formDialog.close());
  formDialog.addEventListener('close', reset);
  const renderGroups = setupSpellSlots(db, character, spellEntriesByLevel);
  form.hidden = readOnly;
  addOpen.hidden = readOnly;
  section.hidden = false;
  if (readOnly) status.textContent = 'Pouze pro čtení';
}

function setupSpellSlots(db, character, spellEntriesByLevel) {
  const list = document.querySelector('#character-spells');
  const restoreAll = document.querySelector('#spell-slot-restore');
  const adjustments = document.querySelector('#spell-slot-adjustments');
  const settings = document.querySelector('#spell-slot-settings');
  const settingsRows = document.querySelector('#spell-slot-settings-rows');
  const settingsError = document.querySelector('#spell-slot-settings-error');
  const settingsClose = document.querySelector('#spell-slot-settings-close');
  const adjustmentSave = document.querySelector('#spell-slot-adjustment-save');
  const adjustmentReset = document.querySelector('#spell-slot-adjustment-reset');
  const error = document.querySelector('#spell-slot-error');
  const status = document.querySelector('#spell-slot-status');
  const levels = Array.from({ length: 9 }, (_, index) => index + 1);
  const countLimit = 999999999; // Existing persistence limit.
  let draft = [];
  let state = spellSlotStateFromRecord(character);
  let busy = false;
  const automaticMaximum = slotLevel => automaticSpellSlots(character.class_code, character.level)
    .find(row => row.level === slotLevel)?.maximum ?? 0;
  const rowForLevel = slotLevel => state.slots.find(row => row.level === slotLevel) ?? { level: slotLevel, maximum: 0, current: 0 };
  function renderGroups() {
    renderSpellGroups(list, character, state, spellEntriesByLevel(), { busy, onChange: readOnly ? null : persist });
  }
  function render() {
    renderGroups();
    restoreAll.hidden = readOnly;
    restoreAll.disabled = busy || !state.slots.some(row => row.current < row.maximum);
    settings.hidden = readOnly;
    settings.disabled = adjustmentSave.disabled = adjustmentReset.disabled = settingsClose.disabled = busy;
    settingsRows.inert = busy;
    if (readOnly) status.textContent = 'Pouze pro čtení';
  }
  async function persist(nextState) {
    if (busy || readOnly || nextState === state) return false;
    busy = true; error.textContent = ''; status.textContent = 'Ukládám…'; status.dataset.error = 'false'; render();
    try {
      const updated = await updateCharacterField(db, character.id, 'spell_slot_state', serializeSpellSlotState(nextState), playerSessionToken);
      character.spell_slot_state = updated.spell_slot_state;
      state = spellSlotStateFromRecord(character);
      status.textContent = 'Uloženo';
      return true;
    } catch {
      error.textContent = 'Pozice se nepodařilo uložit. Zkus to prosím znovu.';
      status.textContent = 'Nepodařilo se uložit'; status.dataset.error = 'true';
      return false;
    } finally { busy = false; render(); }
  }
  restoreAll.addEventListener('click', () => persist(restoreAllSpellSlots(state)));
  const info = document.querySelector('#spell-slot-info');
  info.addEventListener('click', () => {
    document.querySelector('#supplementary-info').click();
    document.querySelector('#study-guide-spells')?.click();
  });
  function renderSettings() {
    settingsRows.replaceChildren();
    for (const level of levels) {
      const row = document.createElement('div');
      row.className = 'spell-slot-settings-row';
      const label = document.createElement('span');
      label.textContent = `${level}. úroveň`;
      const count = document.createElement('output');
      count.setAttribute('aria-label', `Počet pozic pro ${level}. úroveň`);
      const minus = document.createElement('button');
      const plus = document.createElement('button');
      minus.type = plus.type = 'button';
      minus.textContent = '−';
      plus.textContent = '+';
      minus.setAttribute('aria-label', `Odebrat pozici ${level}. úrovně`);
      plus.setAttribute('aria-label', `Přidat pozici ${level}. úrovně`);
      function update(change = 0) {
        if (busy) return;
        draft[level - 1] = Math.max(0, Math.min(countLimit, draft[level - 1] + change));
        const value = draft[level - 1];
        count.textContent = String(value);
        minus.disabled = value === 0;
        plus.disabled = value === countLimit;
      }
      minus.addEventListener('click', () => update(-1));
      plus.addEventListener('click', () => update(1));
      update();
      row.append(label, minus, count, plus);
      settingsRows.append(row);
    }
  }
  settings.addEventListener('click', () => {
    if (readOnly || busy) return;
    draft = levels.map(level => rowForLevel(level).maximum);
    settingsError.textContent = '';
    renderSettings();
    adjustments.showModal();
  });
  settingsClose.addEventListener('click', () => { if (!busy) adjustments.close(); });
  adjustments.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  adjustmentReset.addEventListener('click', () => {
    if (busy) return;
    draft = levels.map(automaticMaximum);
    renderSettings();
    adjustmentReset.focus();
  });
  adjustmentSave.addEventListener('click', async () => {
    if (busy || readOnly || !adjustments.open) return;
    settingsError.textContent = '';
    let next = state;
    for (const level of levels) {
      const value = draft[level - 1];
      const delta = value - automaticMaximum(level);
      if (value !== rowForLevel(level).maximum || delta !== (state.manualCorrection[level] ?? 0)) {
        next = setManualCorrection(next, level, delta);
      }
    }
    if (next === state || await persist(next)) adjustments.close();
    else settingsError.textContent = error.textContent;
  });
  character.refreshSpellSlots = () => { state = spellSlotStateFromRecord(character); render(); };
  render();
  return renderGroups;
}

function setupInventoryItems(db, characterId) {
  const section = document.querySelector('#inventory');
  const list = document.querySelector('#inventory-items-list');
  const message = document.querySelector('#inventory-items-status');
  const add = document.querySelector('#inventory-item-add');
  let items = [];
  let requested = false;
  let deleting = false;
  const openForm = readOnly ? null : setupInventoryItemForm(db, characterId, playerSessionToken, (saved, updating) => {
    const next = updating ? items.map(item => item.id === saved.id ? saved : item) : [...items, saved];
    const updatedButton = render(next, saved.id);
    return updating ? updatedButton : add;
  });
  if (openForm) {
    add.hidden = false;
    add.addEventListener('click', () => { if (!deleting) openForm(null); });
  }
  section.hidden = false;

  async function removeItem(item, row) {
    if (deleting || !window.confirm(`Opravdu smazat předmět „${item.name}“?`)) return;
    deleting = true;
    const buttons = [add, ...list.querySelectorAll('button')];
    for (const button of buttons) button.setAttribute('aria-disabled', 'true');
    delete message.dataset.error;
    message.textContent = 'Mažu předmět…';
    let nextFocus;
    try {
      const { error } = await db.rpc('player_delete_inventory_item', {
        p_session_token: playerSessionToken, p_character_id: characterId, p_item_id: item.id,
      });
      if (error) throw error;
      if (row.contains(document.activeElement)) {
        const neighbor = row.nextElementSibling ?? row.previousElementSibling;
        nextFocus = neighbor?.querySelector('.inventory-item-delete') ?? add;
      }
      items = items.filter(current => current.id !== item.id);
      row.remove();
      list.hidden = items.length === 0;
      message.textContent = items.length ? 'Předmět byl smazán.' : 'Zatím nemáš žádné předměty.';
    } catch {
      message.dataset.error = 'true';
      message.textContent = 'Předmět se nepodařilo smazat. Zkus to znovu.';
    } finally {
      deleting = false;
      for (const button of buttons) button.removeAttribute('aria-disabled');
      nextFocus?.focus();
    }
  }

  function render(next, focusId) {
    const content = document.createDocumentFragment();
    let focus;
    for (const item of next) {
      const row = document.createElement('li');
      const heading = document.createElement('div');
      heading.className = 'inventory-item-heading';
      const name = document.createElement('h4');
      name.textContent = item.name;
      heading.append(name);
      if (openForm) {
        const actions = document.createElement('div');
        actions.className = 'inventory-item-actions';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'inventory-item-edit';
        edit.setAttribute('aria-label', 'Upravit předmět');
        edit.setAttribute('aria-haspopup', 'dialog');
        edit.title = 'Upravit předmět';
        edit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15z"/></svg>';
        edit.addEventListener('click', () => { if (!deleting) openForm(item); });
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'inventory-item-delete';
        remove.setAttribute('aria-label', 'Smazat předmět');
        remove.title = 'Smazat předmět';
        remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>';
        remove.addEventListener('click', () => removeItem(item, row));
        actions.append(edit, remove);
        heading.append(actions);
        if (item.id === focusId) focus = edit;
      }
      const meta = document.createElement('p');
      meta.className = 'inventory-item-meta';
      for (const detail of inventoryItemDetails(item)) {
        const part = document.createElement('span');
        part.textContent = detail;
        meta.append(part);
      }
      row.append(heading, meta);
      if (item.note) {
        const note = document.createElement('p');
        note.className = 'inventory-item-note';
        note.textContent = item.note;
        row.append(note);
      }
      content.append(row);
    }
    list.replaceChildren(content);
    items = next;
    list.hidden = items.length === 0;
    delete message.dataset.error;
    message.textContent = items.length ? '' : 'Zatím nemáš žádné předměty.';
    return focus;
  }
  return async () => {
    if (requested) return;
    requested = true;
    delete message.dataset.error;
    message.textContent = 'Načítám předměty…';
    try {
      let data;
      if (readOnly) {
        data = await window.parent.loadLeaderInventoryItems(characterId);
      } else {
        const response = await db.rpc('player_inventory_items', {
          p_session_token: playerSessionToken, p_character_id: characterId,
        });
        if (response.error) throw response.error;
        data = response.data;
      }
      if (!Array.isArray(data)) throw new Error('Neplatná odpověď inventáře.');
      render(data);
      if (openForm) add.disabled = false;
    } catch {
      requested = false;
      message.textContent = 'Předměty se nepodařilo načíst. Zkus přepnout na jinou záložku a vrátit se do Inventáře.';
      message.dataset.error = 'true';
    }
  };
}

function setupNotes(db, character) {
  const section = document.querySelector('#notes');
  const display = document.querySelector('#character-notes');
  const input = document.querySelector('#edit-notes');
  const toggle = document.querySelector('#notes-toggle');
  const message = document.querySelector('#notes-status');
  const error = document.querySelector('#error-notes');
  const help = document.querySelector('#notes-help');
  const hint = document.querySelector('#notes-hint');
  const counter = document.querySelector('#notes-count');
  display.classList.add('markdown-content');
  function updateCounter() {
    const count = [...input.value].length;
    counter.textContent = count.toLocaleString('cs-CZ') + ' / 20 000';
    counter.dataset.error = String(count > 20000);
  }
  let editing = false, busy = false, failed = false;
  let savedTimer = null;
  function clearSavedTimer() {
    clearTimeout(savedTimer);
    savedTimer = null;
  }
  function render() {
    if (character.notes) renderBasicMarkdown(display, character.notes);
    else display.textContent = 'Studentský sešit zatím není vyplněný.';
    display.dataset.empty = String(!character.notes);
    display.hidden = editing || failed;
    input.hidden = !(editing || failed);
    hint.hidden = counter.hidden = input.hidden;
    help.hidden = input.hidden;
    updateCounter();
    input.disabled = busy || readOnly;
    toggle.disabled = readOnly;
    toggle.textContent = editing ? 'Ukončit editaci' : '✎ Upravit sešit';
    toggle.setAttribute('aria-pressed', String(editing));
  }
  input.value = character.notes ?? '';
  render();
  section.hidden = false;
  if (readOnly) {
    toggle.hidden = true;
    input.readOnly = true;
    message.textContent = 'Pouze pro čtení';
    return;
  }
  function validate() {
    // Match the server's character count, rather than UTF-16 code units.
    return [...input.value].length <= 20000;
  }
  input.addEventListener('input', () => {
    updateCounter();
    if (validate()) {
      error.textContent = '';
      input.setAttribute('aria-invalid', 'false');
    } else {
      error.textContent = 'Studentský sešit může mít nejvýše 20 000 znaků.';
      input.setAttribute('aria-invalid', 'true');
    }
  });
  async function save() {
    if (busy || (!editing && !failed)) return;
    if (!validate()) {
      clearSavedTimer();
      failed = true;
      error.textContent = 'Studentský sešit může mít nejvýše 20 000 znaků.';
      input.setAttribute('aria-invalid', 'true');
      message.textContent = 'Nepodařilo se uložit';
      message.dataset.error = 'true';
      render();
      return;
    }
    const value = input.value === '' ? null : input.value;
    if (value === character.notes && !failed) return;
    clearSavedTimer();
    busy = true;
    error.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    message.textContent = 'Ukládám…';
    message.dataset.error = 'false';
    render();
    try {
      const updated = await updateCharacterField(db, character.id, 'notes', value, playerSessionToken);
      character.notes = updated.notes;
      input.value = character.notes ?? '';
      failed = false;
      message.textContent = 'Uloženo';
      savedTimer = setTimeout(() => {
        message.textContent = '';
        savedTimer = null;
      }, 2000);
    } catch {
      failed = true;
      error.textContent = 'Nepodařilo se uložit. Pro opakování klikni do pole a znovu jej opusť.';
      message.textContent = 'Nepodařilo se uložit';
      message.dataset.error = 'true';
    } finally {
      busy = false;
      render();
    }
  }
  input.addEventListener('blur', event => {
    if (event?.relatedTarget && help.contains(event.relatedTarget)) return;
    return save();
  });
  toggle.addEventListener('click', async () => {
    const saving = editing ? save() : null;
    editing = !editing;
    render();
    if (editing) input.focus();
    await saving;
  });
}

function setupStoryBackground(db, character) {
  const section = document.querySelector('#story-background');
  const display = document.querySelector('#character-story-background');
  const input = document.querySelector('#edit-story-background');
  const toggle = document.querySelector('#story-background-toggle');
  const message = document.querySelector('#story-background-status');
  const error = document.querySelector('#error-story-background');
  const hint = document.querySelector('#story-background-hint');
  const counter = document.querySelector('#story-background-count');
  const info = document.querySelector('.story-background-info');
  const help = document.querySelector('#story-background-dialog');
  const helpClose = document.querySelector('#story-background-dialog-close');
  let editing = false, busy = false, failed = false;
  let savedTimer = null;
  function updateCounter() {
    const count = [...input.value].length;
    counter.textContent = count.toLocaleString('cs-CZ') + ' / 5 000';
    counter.dataset.error = String(count > 5000);
  }
  function clearSavedTimer() {
    clearTimeout(savedTimer);
    savedTimer = null;
  }
  function render() {
    display.textContent = character.story_background || 'Příběhové pozadí zatím není vyplněné.';
    display.dataset.empty = String(!character.story_background);
    display.hidden = editing || failed;
    input.hidden = !(editing || failed);
    hint.hidden = counter.hidden = input.hidden;
    updateCounter();
    input.disabled = busy || readOnly;
    toggle.hidden = readOnly;
    toggle.disabled = readOnly;
    toggle.textContent = editing ? 'Ukončit editaci' : '✎ Upravit pozadí';
    toggle.setAttribute('aria-pressed', String(editing));
    message.textContent = readOnly ? 'Pouze pro čtení' : message.textContent;
  }
  input.value = character.story_background ?? '';
  render();
  section.hidden = false;
  const openHelp = event => {
    event.preventDefault();
    event.stopPropagation();
    if (!help.open) help.showModal();
    info.setAttribute('aria-expanded', 'true');
  };
  info?.addEventListener('click', openHelp);
  info?.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') openHelp(event);
  });
  helpClose?.addEventListener('click', () => help.close());
  help?.addEventListener('close', () => {
    info.setAttribute('aria-expanded', 'false');
    info.focus({ preventScroll: true });
  });
  if (readOnly) return;
  function validate() {
    return [...input.value].length <= 5000;
  }
  input.addEventListener('input', () => {
    updateCounter();
    if (validate()) {
      error.textContent = '';
      input.setAttribute('aria-invalid', 'false');
    } else {
      error.textContent = 'Příběhové pozadí může mít nejvýše 5 000 znaků.';
      input.setAttribute('aria-invalid', 'true');
    }
  });
  async function save() {
    if (busy || (!editing && !failed)) return;
    if (!validate()) {
      clearSavedTimer();
      failed = true;
      error.textContent = 'Příběhové pozadí může mít nejvýše 5 000 znaků.';
      input.setAttribute('aria-invalid', 'true');
      message.textContent = 'Nepodařilo se uložit';
      message.dataset.error = 'true';
      render();
      return;
    }
    const value = input.value === '' ? null : input.value;
    if (value === character.story_background && !failed) return;
    clearSavedTimer();
    busy = true;
    error.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    message.textContent = 'Ukládám…';
    message.dataset.error = 'false';
    render();
    try {
      const updated = await updateCharacterField(db, character.id, 'story_background', value, playerSessionToken);
      character.story_background = updated.story_background;
      input.value = character.story_background ?? '';
      failed = false;
      message.textContent = 'Uloženo';
      savedTimer = setTimeout(() => {
        message.textContent = '';
        savedTimer = null;
      }, 2000);
    } catch {
      failed = true;
      error.textContent = 'Nepodařilo se uložit. Pro opakování klikni do pole a znovu jej opusť.';
      message.textContent = 'Nepodařilo se uložit';
      message.dataset.error = 'true';
    } finally {
      busy = false;
      render();
    }
  }
  input.addEventListener('blur', () => save());
  toggle.addEventListener('click', async () => {
    const saving = editing ? save() : null;
    editing = !editing;
    render();
    if (editing) input.focus();
    await saving;
  });
}

function enableEditing(db, character) {
  const toggle = document.querySelector('#edit-toggle');
  const saveStatus = document.querySelector('#save-status');
  const fields = [
    { key: 'name', slot: 'name' },
    { key: 'race_code', slot: 'race', choices: RACES },
    { key: 'subrace_code', slot: 'subrace', choices: new Map(), subrace: true },
    { key: 'class_code', slot: 'class', choices: CLASSES },
    { key: 'background', slot: 'background', text: true, display: backgroundLabel, normalize: backgroundValue },
    { key: 'level', slot: 'level' },
    { key: 'xp', slot: 'xp', resource: true },
    { key: 'ac', slot: 'ac', resource: true },
    { key: 'ac_note', slot: 'ac_note', text: true },
    { key: 'current_hp', slot: 'current_hp', resource: true, hp: true },
    { key: 'max_hp', slot: 'max_hp', resource: true, hp: true },
    ...['str', 'dex', 'con', 'int', 'wis', 'cha'].map(key => ({ key, slot: key, ability: true })),
  ];
  let editing = false;
  let pending = 0;
  const failures = new Set();
  let hpBusy = false;
  const delta = document.querySelector('#hp-delta');
  const hpMinus = document.querySelector('#hp-minus');
  const hpPlus = document.querySelector('#hp-plus');
  delta.value = '1';
  const hpError = document.querySelector('#hp-error');
  const thresholds = [null, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
  const emptyChoices = new Map();
  const subraceChoices = () => SUBRACES.get(character.race_code) ?? emptyChoices;
  const subraceField = fields.find(field => field.subrace);
  function syncSubrace() {
    const choices = subraceChoices();
    document.querySelector('#subrace-field').hidden = choices.size === 0;
    subraceField.setChoices?.(choices);
    showValue('#character-subrace', label(character.subrace_code, choices, 'Neznámá podrasa'));
  }
  function refreshResources() {
    for (const key of ['xp', 'current_hp', 'max_hp']) showValue(`#character-${key}`, character[key]);
    const bonus = proficiencyBonus(character.level);
    document.querySelector('#character-proficiency-bonus').textContent = bonus ? `+${bonus}` : '';
    const threshold = thresholds[character.level];
    document.querySelector('#xp-next').textContent = character.xp == null || !threshold ? '' :
      character.xp >= threshold ? 'Máš dost XP na další úroveň.' : `Do další úrovně: ${threshold - character.xp}`;
    delta.disabled = hpBusy || character.max_hp == null || character.current_hp == null;
    hpMinus.disabled = delta.disabled;
    hpPlus.disabled = delta.disabled;
    document.querySelector('#hp-hint').textContent = character.max_hp == null ? 'Nejdřív nastav maximální HP.' :
      character.current_hp == null ? 'Nejdřív nastav aktuální HP přes tužku.' : '';
    for (const key of ['current_hp', 'max_hp']) document.querySelector(`#edit-${key}`).disabled = hpBusy;
  }
  refreshResources();
  if (!readOnly) delta.addEventListener('input', () => {
    if (validHpAmount()) {
      hpError.textContent = failures.has('hp-delta') ? 'Nepodařilo se uložit. Zkuste změnu znovu.' : '';
      delta.setAttribute('aria-invalid', 'false');
    }
  });
  function validHpAmount() {
    return validHpDelta(delta.value, delta.validity.badInput);
  }
  // character obsahuje potvrzená data; hodnoty inputů jsou lokální drafty.
  function confirmCurrentHp(value) {
    const input = document.querySelector('#edit-current_hp');
    const hasDraft = failures.has('current_hp') || String(input.value) !== String(character.current_hp ?? '');
    character.current_hp = value;
    if (!hasDraft) input.value = value ?? '';
  }
  async function changeHp(direction) {
    if (readOnly || delta.disabled || hpBusy) return;
    if (!validHpAmount()) {
      hpError.textContent = 'Zadej kladný celý počet HP.';
      delta.setAttribute('aria-invalid', 'true');
      return;
    }
    const value = adjustedHp(character, direction, delta.value);
    hpError.textContent = '';
    delta.setAttribute('aria-invalid', 'false');
    if (value === character.current_hp) return;
    hpBusy = true; pending++; failures.delete('hp-delta'); refreshResources(); updateStatus();
    try {
      const updated = await updateCharacterField(db, character.id, 'current_hp', value, playerSessionToken);
      confirmCurrentHp(updated.current_hp);
    } catch {
      failures.add('hp-delta');
      hpError.textContent = 'Nepodařilo se uložit. Zkuste změnu znovu.';
    } finally {
      hpBusy = false; pending--; refreshResources(); updateStatus();
    }
  }
  if (!readOnly) {
    hpMinus.addEventListener('click', () => changeHp(-1));
    hpPlus.addEventListener('click', () => changeHp(1));
  }
  function updateStatus() {
    saveStatus.textContent = failures.size ? 'Nepodařilo se uložit' : pending ? 'Ukládám…' : 'Uloženo';
    saveStatus.dataset.error = String(failures.size > 0);
  }
  for (const field of fields) {
    const input = field.input = document.querySelector(`#edit-${field.slot}`);
    const error = document.querySelector(`#error-${field.slot}`);
    if (field.choices) {
      field.setChoices = choices => {
        field.choices = choices;
        input.replaceChildren();
        const placeholder = field.subrace ? 'Vyber podrasu' : '— nevybráno —';
        for (const [value, text] of [['', placeholder], ...field.choices]) {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = text;
          input.append(option);
        }
        // Neznámý uložený kód nesmí pouhým blur zmizet nebo se změnit na NULL.
        if (character[field.key] != null && !field.choices.has(character[field.key])) {
          const option = document.createElement('option');
          option.value = character[field.key];
          option.textContent = 'Neznámá uložená hodnota';
          option.disabled = true;
          input.append(option);
        }
        input.value = character[field.key] ?? '';
      };
      field.setChoices(field.subrace ? subraceChoices() : field.choices);
    }
    input.value = field.display ? field.display(character[field.key]) ?? '' : character[field.key] ?? '';
    if (field.ability) {
      input.readOnly = true;
      input.tabIndex = -1;
    }
    let displayedScore = character[field.key];
    function showModifier(value) {
      if (!field.ability) return;
      displayedScore = value;
      const { modifier, proficient, save } = abilityValues(character, field.key, value);
      document.querySelector(`#modifier-${field.key}`).textContent = modifier == null ? '' : modifier > 0 ? `+${modifier}` : String(modifier);
      document.querySelector(`#save-${field.key}`).textContent = save == null ? '' : save > 0 ? `+${save}` : String(save);
      document.querySelector(`#save-proficiency-${field.key}`).hidden = !proficient;
      refreshSkills({ ...character, [field.key]: value });
    }
    if (field.ability) field.refreshSave = () => showModifier(displayedScore);
    showModifier(character[field.key]);
    if (readOnly) {
      input.disabled = true;
      input.readOnly = true;
      input.tabIndex = -1;
      continue;
    }
    function validate() {
      let value = input.value;
      let message = '';
      if (field.key === 'name') {
        if (!value.trim()) message = 'Jméno nemůže být prázdné.';
      } else if (field.text) {
        // Count Unicode code points like PostgreSQL char_length, including emoji.
        if (field.key === 'background' && [...value].length > 100) message = 'Zázemí může mít nejvýše 100 znaků.';
        value = value === '' ? null : field.normalize ? field.normalize(value) : value;
      } else if (field.resource) {
        value = value === '' ? null : Number(value);
        const minimum = 0;
        if (input.validity.badInput || (value !== null && (!Number.isSafeInteger(value) || value < minimum))) {
          message = `Zadej celé číslo od ${minimum}, nebo pole vyprázdni.`;
        } else if (field.key === 'current_hp' && value !== null && value > (character.max_hp ?? 0)) {
          message = character.max_hp == null ? 'Nejdřív nastav maximální HP.' : 'Aktuální HP nesmí přesáhnout maximum.';
        }
      } else if (field.key === 'level' || field.ability) {
        value = value === '' ? null : Number(value);
        if (input.validity.badInput || (value !== null && (!Number.isInteger(value) || value < 1 || value > 20))) {
          message = field.ability ? 'Zadej celé číslo od 1 do 20.' : 'Level musí být celé číslo od 1 do 20, nebo prázdný.';
        }
      } else if (field.text) {
        value = value === '' ? null : value;
      } else {
        value = value === '' ? null : value;
        if (value !== null && !field.choices.has(value) && value !== character[field.key]) message = 'Vyberte hodnotu ze seznamu.';
      }
      return { value, message };
    }
    field.clearValidation = () => {
      if (!field.validationError) return;
      field.validationError = false;
      error.textContent = failures.has(field.key) ? 'Nepodařilo se uložit. Zkuste změnu znovu.' : '';
      input.setAttribute('aria-invalid', 'false');
    };
    input.addEventListener('input', () => {
      const { value, message } = validate();
      if (!message) field.clearValidation();
      showModifier(message ? null : value);
    });
    input.addEventListener('blur', async event => {
      if (event?.relatedTarget?.closest?.('[data-study-guide-open-topic]')) return;
      if ((!editing && !field.ability && !failures.has(field.key)) || input.disabled) return;
      const { value, message } = validate();
      field.validationError = Boolean(message);
      error.textContent = message || (failures.has(field.key) ? 'Nepodařilo se uložit. Zkuste změnu znovu.' : '');
      input.setAttribute('aria-invalid', String(Boolean(message)));
      if (message) {
        if (field.key === 'background') {
          // Keep the draft editable even after closing the pencil editor.
          failures.add(field.key);
          updateStatus();
          return;
        }
        input.value = field.display ? field.display(character[field.key]) ?? '' : character[field.key] ?? '';
        showModifier(character[field.key]);
        return;
      }
      if (value === character[field.key] && !failures.has(field.key)) return;
      input.disabled = true;
      if (field.hp) { hpBusy = true; refreshResources(); }
      pending++;
      failures.delete(field.key);
      error.textContent = '';
      updateStatus();
      try {
        const lowerHp = field.key === 'max_hp' && value !== null && character.current_hp > value;
        const updated = lowerHp ? await lowerCharacterHp(db, character.id, value, playerSessionToken) : await updateCharacterField(db, character.id, field.key, value, playerSessionToken);
        if (field.key === 'max_hp') {
          confirmCurrentHp(updated.current_hp);
        }
        // Jiný souběžný zápis mohl vrátit starší hodnoty ostatních polí.
        character[field.key] = updated[field.key];
        input.value = field.display ? field.display(character[field.key]) ?? '' : character[field.key] ?? '';
        if (field.key === 'race_code') {
          // Authorized RPC clears this in the same UPDATE only when the race actually changed.
          character.subrace_code = updated.subrace_code ?? null;
          syncSubrace();
        }
        showModifier(character[field.key]);
        if (field.key === 'level' || field.key === 'class_code') {
          character.spell_slot_state = updated.spell_slot_state;
          character.refreshSpellSlots?.();
          for (const ability of fields) ability.refreshSave?.();
        }
        const display = field.choices ? label(updated[field.key], field.choices, 'Neznámá hodnota') : field.display ? field.display(updated[field.key]) : updated[field.key];
        if (!field.ability) showValue(`#character-${field.slot}`, display);
      } catch {
        // Technický detail loguje datová vrstva.
        failures.add(field.key);
        error.textContent = 'Nepodařilo se uložit. Pro opakování klikni do pole a znovu jej opusť.';
      } finally {
        input.disabled = false;
        if (field.hp) hpBusy = false;
        refreshResources();
        pending--;
        updateStatus();
        renderEditing();
      }
    });
  }
  syncSubrace();
  if (readOnly) {
    toggle.hidden = true;
    toggle.disabled = true;
    for (const control of [delta, hpMinus, hpPlus]) {
      control.disabled = true;
      control.hidden = true;
    }
    document.querySelector('#hp-hint').textContent = '';
    saveStatus.textContent = 'Pouze pro čtení';
    return;
  }
  function renderEditing() {
    skillEditing = editing;
    refreshSkills(character);
    document.querySelector('#portrait-controls').hidden = !editing || getCurrentUser()?.role !== 'player';
    for (const field of fields) {
      if (!editing && field.key !== 'background') field.clearValidation();
      const editable = editing || failures.has(field.key);
      if (field.ability) {
        field.input.readOnly = !editable;
        field.input.tabIndex = editable ? 0 : -1;
        continue;
      }
      field.input.hidden = !editable;
      document.querySelector(`#character-${field.slot}`).hidden = editable;
    }
    document.querySelector('#subrace-field').hidden = subraceChoices().size === 0;
    document.querySelector('#edit-icon').hidden = editing;
    document.querySelector('#close-icon').hidden = !editing;
    toggle.setAttribute('aria-pressed', String(editing));
    toggle.setAttribute('aria-label', editing ? 'Ukončit editaci' : 'Upravit průkaz');
    toggle.title = editing ? 'Ukončit editaci' : 'Upravit průkaz';
  }
  toggle.addEventListener('click', () => {
    // I klávesové/programové zavření vyvolá běžný blur před skrytím pole.
    if (editing && fields.some(field => field.input === document.activeElement)) document.activeElement.blur();
    editing = !editing;
    renderEditing();
  });
}

if (!ids.length) {
  showError('Chybí odkaz na postavu. Otevřete deník pomocí odkazu s parametrem character_id.');
} else if (ids.length !== 1 || !uuid.test(ids[0])) {
  showError('Odkaz na postavu není platný. Parametr character_id musí obsahovat jedno platné UUID.');
} else {
  try {
    let db, character;
    if (readOnly) {
      const modes = new URLSearchParams(window.location.search).getAll('mode');
      if (modes.length !== 1 || modes[0] !== 'leader' || window.parent === window
          || window.parent.location.origin !== window.location.origin
          || typeof window.parent.loadLeaderCharacter !== 'function') {
        throw new Error('Leader session required');
      }
      document.querySelector('#home-link').hidden = true;
      character = await window.parent.loadLeaderCharacter(ids[0]);
      publishSectionVisibility(CHARACTER_SECTIONS.map(section => ({ section_id: section.id, is_visible: true })));
    } else {
      const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SKILL_STATES_RPC_ENABLED } = await import('./config.local.js');
      skillStatesRpcEnabled = SKILL_STATES_RPC_ENABLED === true;
      if (!SUPABASE_URL?.startsWith('https://') || SUPABASE_URL.includes('YOUR_PROJECT') ||
          !SUPABASE_PUBLISHABLE_KEY?.startsWith('sb_publishable_') || SUPABASE_PUBLISHABLE_KEY.includes('REPLACE_ME')) {
        throw new Error('Neplatná konfigurace Supabase.');
      }
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm');
      db = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      character = await loadCharacter(db, ids[0], playerSessionToken);
      const visibilityRows = await db.rpc('character_section_visibility', { p_session_token: playerSessionToken });
      if (visibilityRows.error) throw visibilityRows.error;
      if (!Array.isArray(visibilityRows.data)) throw new Error('Neplatná odpověď nastavení viditelnosti.');
      const abilitiesSetting = visibilityRows.data.find(row => row.section_id === 'abilities');
      document.querySelector('#abilities').hidden = abilitiesSetting?.is_visible !== true;
      const featuresSetting = visibilityRows.data.find(row => row.section_id === 'features');
      document.querySelector('#features').hidden = featuresSetting?.is_visible !== true;
      const skillsSetting = visibilityRows.data.find(row => row.section_id === 'skills');
      document.querySelector('#skills').hidden = skillsSetting?.is_visible !== true;
      publishSectionVisibility(visibilityRows.data);
    }
    showValue('#character-name', character.name);
    showValue('#character-race', label(character.race_code, RACES, 'Neznámá rasa'));
    const subraceChoices = SUBRACES.get(character.race_code) ?? new Map();
    document.querySelector('#subrace-field').hidden = subraceChoices.size === 0;
    showValue('#character-subrace', label(character.subrace_code, subraceChoices, 'Neznámá podrasa'));
    showValue('#character-class', label(character.class_code, CLASSES, 'Neznámé povolání'));
    showValue('#character-background', backgroundLabel(character.background));
    showValue('#character-level', character.level);
    showValue('#character-ac', character.ac);
    showValue('#character-ac_note', character.ac_note);
    setupDiceRoller();
    enableEditing(db, character);
    setupSpells(db, character);
    setupNotes(db, character);
    setupStoryBackground(db, character);
    setupFeatures(db, character);
    setupSkills(db, character);
    setupTabs(setupInventoryItems(db, character.id));
    if (!readOnly) {
      const gameLink = document.querySelector('#game-link');
      gameLink.hidden = false;
      gameLink.addEventListener('click', event => {
        document.activeElement?.blur();
        const unsavedText = [['notes', 'edit-notes'], ['story_background', 'edit-story-background']]
          .some(([field, id]) => document.querySelector('#' + id).value !== (character[field] ?? ''));
        const saving = ['save-status', 'notes-status', 'story-background-status']
          .some(id => {
            const message = document.querySelector('#' + id);
            return message.textContent === 'Ukládám…' || message.dataset.error === 'true';
          });
        if (unsavedText || saving) {
          event.preventDefault();
          document.querySelector('#game-navigation-status').textContent = 'Nejdřív dokonči uložení změn v deníku. Potom znovu zvol Vstoupit do hry.';
        } else document.querySelector('#game-navigation-status').textContent = '';
      });
    }
    card.hidden = false;
    if (readOnly) document.querySelector('#abilities').hidden = false;
    if (readOnly) document.querySelector('#skills').hidden = false;
    if (readOnly) document.querySelector('#features').hidden = false;
    status.textContent = '';
    await setupPortrait(character, () => loadCharacter(db, character.id, playerSessionToken));
  } catch (error) {
    console.error('Načtení deníku selhalo:', error);
    showError('Postavu se nepodařilo načíst. Ověřte odkaz a přístup k postavě a zkuste stránku obnovit.');
  }
}
