export function validSpellCatalogId(id) {
  return typeof id === 'string' && id.length <= 100 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id);
}

let catalogSpells = null;
let catalogLoad = null;
export function loadSpellCatalog() {
  if (catalogSpells) return Promise.resolve(catalogSpells);
  if (!catalogLoad) {
    catalogLoad = (async () => {
      const response = await fetch('./spell-catalog.json');
      if (!response.ok) throw new Error('Catalog unavailable');
      const catalog = await response.json();
      if (!Array.isArray(catalog.spells) || !catalog.spells.every(spell =>
        spell && validSpellCatalogId(spell.id)
        && typeof spell.english_name === 'string' && typeof spell.czech_name === 'string' && Number.isInteger(spell.level))) {
        throw new Error('Invalid catalog');
      }
      catalogSpells = catalog.spells;
      return catalogSpells;
    })().finally(() => { catalogLoad = null; });
  }
  return catalogLoad;
}

export function renderSpellCard(spell, catalogDetailTitle, catalogDetailContent) {
  catalogDetailTitle.textContent = `${spell.english_name} (${spell.czech_name})`;
  catalogDetailContent.replaceChildren();
  function field(label, value, container = catalogDetailContent) {
    if (value === undefined || value === null || value === '') return;
    const paragraph = document.createElement('div');
    paragraph.className = 'spell-catalog-field';
    const caption = document.createElement('strong');
    caption.textContent = `${label}: `;
    paragraph.append(caption, document.createTextNode(String(value)));
    container.append(paragraph);
    return paragraph;
  }
  const subtitle = document.createElement('p');
  subtitle.className = 'spell-catalog-subtitle';
  subtitle.textContent = [spell.level === 0 ? 'Trik (0. úroveň)' : `${spell.level}. úroveň`, spell.school?.czech_name].filter(Boolean).join(' · ');
  catalogDetailContent.append(subtitle);
  field('Účinek', spell.short_effect_cs);
  const mechanics = document.createElement('div');
  mechanics.className = 'spell-catalog-mechanics';
  catalogDetailContent.append(mechanics);
  field('Seslání', spell.casting_time_cs, mechanics);
  field('Dosah', spell.range_cs, mechanics);
  field('Trvání', spell.duration_cs, mechanics);
  field('Vyhodnocení', spell.resolution_cs, mechanics);
  const components = spell.components;
  if (components) {
    const codes = [components.verbal && 'V', components.somatic && 'S', components.material_cs && 'M'].filter(Boolean);
    if (codes.length) catalogDetailContent.append(renderComponentsHelp(codes));
    field('Materiální složka', components.material_cs);
  }
  field('Koncentrace', typeof spell.concentration === 'boolean' ? (spell.concentration ? 'Ano' : 'Ne') : null, mechanics);
  field('Rituál', typeof spell.ritual === 'boolean' ? (spell.ritual ? 'Ano' : 'Ne') : null, mechanics);
  field('Podmínky', spell.description_cs);
  field('Na vyšších úrovních', spell.higher_levels_cs);
}

function renderComponentsHelp(codes) {
  const details = document.createElement('details');
  details.className = 'spell-components-help';
  details.open = false;
  const summary = document.createElement('summary');
  summary.title = 'Vysvětlit složky V/S/M';
  const label = document.createElement('span');
  label.className = 'spell-components-label';
  label.textContent = `Složky: ${codes.join(', ')}`;
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/></svg>';
  summary.append(label, icon);
  const explanations = document.createElement('ul');
  for (const [heading, text] of [
    ['V – verbální:', 'musíš pronést magická slova.'],
    ['S – somatická:', 'musíš provést magická gesta.'],
    ['M – materiální:', 'potřebuješ materiální složku uvedenou u kouzla.'],
  ]) {
    const item = document.createElement('li');
    const caption = document.createElement('strong');
    caption.textContent = heading;
    item.append(caption, document.createTextNode(' ' + text));
    explanations.append(item);
  }
  details.append(summary, explanations);
  return details;
}
