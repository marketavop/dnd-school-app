// node tests/study-guide.cjs — local guide transitions; native dialog keyboard
// behavior and responsive layout still require a real browser check.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');
const html = readFileSync(resolve(__dirname, '../public/character.html'), 'utf8');
const css = readFileSync(resolve(__dirname, '../public/styles.css'), 'utf8');
const races = ['human', 'elf', 'halfling', 'dwarf', 'gnome', 'half-elf', 'half-orc', 'tiefling'];
const classes = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'];
const classArticles = [...html.matchAll(/<article id="study-guide-class-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(classArticles.map(match => match[1]), classes);
assert.equal((html.match(/<h4>Schopnosti podle úrovní<\/h4>/g) || []).length, 4);
assert.equal((html.match(/<summary>1\. úroveň \(Level 1\)<\/summary>/g) || []).length, 4);
assert.doesNotMatch(html, /Doplnění pravidlového obsahu/);
const implementedLevelClasses = {
  barbarian: /Zuřivost \(Rage\)/,
  fighter: /Druhý dech \(Second Wind\)/,
  monk: /Bojová umění \(Martial Arts\)/,
  rogue: /Zákeřný útok \(Sneak Attack\)/,
};
for (const [, id, body] of classArticles) {
  const levelSections = body.match(/<h4>Schopnosti podle úrovní<\/h4>/g) || [];
  const levelOneItems = body.match(/<summary>1\. úroveň \(Level 1\)<\/summary>/g) || [];
  const isImplemented = Object.hasOwn(implementedLevelClasses, id);
  assert.equal(levelSections.length, Number(isImplemented), `${id}: level section belongs only to implemented classes`);
  assert.equal(levelOneItems.length, Number(isImplemented), `${id}: exactly one Level 1 item`);
  if (isImplemented) {
    assert.match(body, implementedLevelClasses[id], `${id}: its own level-one feature is in its article`);
    assert.doesNotMatch(body, /TODO|TBD|PLACEHOLDER|Doplnění pravidlového obsahu/i, `${id}: no placeholder text`);
    for (const [otherId, feature] of Object.entries(implementedLevelClasses)) {
      if (otherId !== id) assert.doesNotMatch(body, feature, `${id}: does not contain ${otherId}'s feature`);
    }
  }
}
const guideMarkup = html.match(/<dialog id="study-guide"[^>]*>([\s\S]*?)<\/dialog>/)?.[1];
assert.ok(guideMarkup, 'study guide dialog markup exists');
const guideIds = [...guideMarkup.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(guideIds).size, guideIds.length, 'study guide IDs are unique');
const visibleBackslash = String.fromCharCode(92);
const visibleBacktick = String.fromCharCode(96);
const forbiddenEscapes = new RegExp(visibleBackslash + visibleBackslash + '(?:r' + visibleBackslash + visibleBackslash + 'n|r|n)|'
  + visibleBacktick + '(?:r' + visibleBacktick + 'n|r|n)|%0[ad]|&#(?:13|10);', 'i');
assert.doesNotMatch(guideMarkup, forbiddenEscapes, 'guide markup has no visible line-break escape sequences');
assert.match(guideMarkup, /[ěščřžýáíéůúďťň]/i, 'Czech diacritics are preserved');
for (const [, id, body] of [...html.matchAll(/<article id="study-guide-race-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)]) {
  assert.doesNotMatch(body, /Schopnosti podle úrovní|Doplnění pravidlového obsahu/, id);
}
for (const [, id, body] of [...html.matchAll(/<article id="study-guide-background-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g), ...html.matchAll(/<article id="study-guide-mechanic-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)]) {
  assert.doesNotMatch(body, /Schopnosti podle úrovní|Doplnění pravidlového obsahu/, id);
}
const barbar = classArticles[0][2];
const fighter = classArticles.find(match => match[1] === 'fighter')[2];
const monk = classArticles.find(match => match[1] === 'monk')[2];
const rogue = classArticles.find(match => match[1] === 'rogue')[2];
assert.match(barbar, /Zacházení se zvířaty \(Animal Handling\)/);
assert.match(barbar, /Dokud nemáš oblečenou těžkou zbroj, máš při Zuřivosti/);
assert.match(fighter, /\(a\) drátěná zbroj \(Chain Mail\), nebo/);
assert.doesNotMatch(fighter, /kroužková zbroj/);
assert.match(fighter, /Pokud splňuješ pravidla pro boj dvěma zbraněmi a provedeš útok druhou zbraní jako bonusovou akci/);
assert.match(fighter, /modifikátor Obratnosti \+3.*zranění 1k6 \+ 3/);
assert.match(fighter, /Zacházení se zvířaty \(Animal Handling\)/);
assert.match(monk, /Když ve svém tahu provedeš akci Útok a zaútočíš úderem beze zbraně nebo mnišskou zbraní, můžeš bonusovou akcí provést jeden úder beze zbraně/);
assert.doesNotMatch(monk, /pokud tvůj útok zasáhne/i);
assert.match(rogue, /dvě dovednosti, ve kterých již máš zdatnost/);
assert.match(rogue, /Kvalifikace neznamená zdvojnásobení celého bonusu dovednosti/);
for (const example of ['Modifikátor Obratnosti je +3', 'bonus zdatnosti +2', 'běžná zdatnost v Plížení dává +5', 'S Kvalifikací je bonus Plížení +7']) assert.ok(rogue.toLowerCase().includes(example.toLowerCase()), example);
assert.match(rogue, /Aplikace automaticky vypočítá bonus včetně dvojnásobného bonusu zdatnosti/);
assert.match(rogue, /Zdatnosti a Kvalifikaci se zlodějským náčiním aplikace automaticky nepočítá/);
assert.match(rogue, /Do běžného rozhovoru můžeš ukrýt tajnou zprávu/);
assert.match(rogue, /Předání takové zprávy trvá čtyřikrát déle/);
assert.match(rogue, /Znáš také tajné značky a symboly/);
assert.doesNotMatch(rogue, /ověřením Moudrosti \(Vnímání\).*Mrštnosti rukou/);
const rogueSkillList = rogue.match(/<strong>Důležité vlastnosti:[\s\S]*?<\/details>[\s\S]*?<strong>Dovednosti:<\/strong> ([^<]+)<\/li>/)?.[1]
  ?? rogue.match(/<strong>Dovednosti:<\/strong> ([^<]+)<\/li>/)?.[1];
assert.ok(rogueSkillList, 'rogue skill choices are present');
assert.deepEqual(
  [...rogueSkillList.matchAll(/\(([A-Za-z ]+)\)/g)].map(match => match[1]),
  ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Performance', 'Persuasion', 'Sleight of Hand', 'Stealth'],
);
assert.match(rogueSkillList, /^vyber si 4 /);
assert.match(html.slice(html.indexOf('id="study-guide-class-barbarian"'), html.indexOf('id="study-guide-class-bard"')), /<h4>Schopnosti podle úrovní<\/h4>/);
for (const phrase of ['12 + oprava Odolnosti', '1k12', 'lehké a střední zbroje', 'jednoduché a vojenské zbraně',
  'Síla (STR) a Odolnost (CON)', 'vyber si 2', '2 použití Zuřivosti', 'bonusovou akcí', 'nejvýše 1 minutu',
  'bodnému, drtivému a sečnému zranění', 'důkladný odpočinek', '10 + oprava Obratnosti (DEX) + oprava Odolnosti (CON)',
  'obouruční sekera', 'čtyři oštěpy']) assert.ok(barbar.includes(phrase), phrase);
const backgrounds = ['acolyte', 'charlatan', 'criminal', 'entertainer', 'folk-hero', 'guild-artisan', 'hermit', 'noble', 'outlander', 'sage', 'sailor', 'soldier', 'urchin'];
const mechanics = ['abilities', 'skills', 'features', 'spells'];
const mechanicTopics = ['abilities', 'proficiency-bonus', 'skills', 'features', 'spells'];
const categories = ['levels', 'races', 'classes', 'backgrounds', 'mechanics'];
const classLabels = {
  barbarian: 'Barbar (Barbarian)', bard: 'Bard (Bard)', cleric: 'Klerik (Cleric)', druid: 'Druid (Druid)',
  fighter: 'Bojovník (Fighter)', monk: 'Mnich (Monk)', paladin: 'Paladin (Paladin)', ranger: 'Hraničář (Ranger)',
  rogue: 'Tulák (Rogue)', sorcerer: 'Čaroděj (Sorcerer)', warlock: 'Černokněžník (Warlock)', wizard: 'Kouzelník (Wizard)',
};
const backgroundLabels = {
  acolyte: 'Akolyta (Acolyte)', charlatan: 'Šarlatán (Charlatan)', criminal: 'Zločinec (Criminal)', entertainer: 'Umělec (Entertainer)',
  'folk-hero': 'Lidový hrdina (Folk Hero)', 'guild-artisan': 'Cechovní řemeslník (Guild Artisan)', hermit: 'Poustevník (Hermit)',
  noble: 'Šlechtic (Noble)', outlander: 'Poutník z divočiny (Outlander)', sage: 'Učenec (Sage)', sailor: 'Námořník (Sailor)',
  soldier: 'Voják (Soldier)', urchin: 'Dítě ulice (Urchin)',
};
const buttons = [...html.matchAll(/<button id="(study-guide-[^"]+)" type="button" data-study-guide-topic="([^"]+)"[^>]*aria-controls="([^"]+)">/g)];
assert.deepEqual(buttons.map(match => match[2]), ['level-1', ...races, ...classes, ...backgrounds, ...mechanicTopics]);
assert.deepEqual([...html.matchAll(/id="study-guide-category-([^"]+)" type="button" role="tab" aria-selected="(true|false)"/g)]
  .map(([, category, selected]) => [category, selected]), categories.map(category => [category, String(category === 'levels')]));
const levelArticle = html.match(/<article id="study-guide-level-one"[^>]*>([\s\S]*?)<\/article>/)[1];
assert.match(levelArticle, /<h3[^>]*>1\. úroveň \(Level 1\)<\/h3>/);
assert.doesNotMatch(levelArticle, /Schopnosti podle úrovní|Doplnění pravidlového obsahu/, 'general Levels topic has no class abilities');
assert.match(levelArticle, /celkem 300 XP/);
assert.match(levelArticle, /bonus zdatnosti \+2/);
assert.match(levelArticle, /Úroveň si zvyšuj až podle pokynů Vypravěče\./);
for (const [, id, topic] of buttons.filter(match => races.includes(match[2]))) {
  const expected = {
    human: 'Člověk (Human)', elf: 'Elf (Elf)', halfling: 'Půlčík (Halfling)', dwarf: 'Trpaslík (Dwarf)',
    gnome: 'Gnóm (Gnome)', 'half-elf': 'Půlelf (Half-Elf)', 'half-orc': 'Půlork (Half-Orc)', tiefling: 'Tiefling (Tiefling)',
  }[topic];
  assert.match(html.match(new RegExp(`<button id="${id}"[^>]*>([\\s\\S]*?)</button>`))[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(), new RegExp(`^${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}→$`));
}
const articles = [...html.matchAll(/<article id="study-guide-race-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(articles.map(match => match[1]), races);
for (const [, id, body] of articles) {
  assert.equal((body.match(/<h4>/g) || []).length, ['elf', 'halfling', 'dwarf', 'gnome'].includes(id) ? 5 : 4, `${id}: expected guide sections`);
  assert.match(body, /<h4>Rasové vlastnosti<\/h4>/);
  assert.match(body, /<h4>Příklad<\/h4>/);
  if (['elf', 'halfling', 'dwarf', 'gnome'].includes(id)) assert.match(body, /<h4>Podrasy/);
}
const subraceCodes = [...html.matchAll(/data-subrace-code="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(subraceCodes, ['high_elf', 'wood_elf', 'drow', 'lightfoot_halfling', 'stout_halfling', 'hill_dwarf', 'mountain_dwarf', 'forest_gnome', 'rock_gnome']);
assert.equal(subraceCodes.length, 9, 'all supported subraces are present');
const elf = articles.find(match => match[1] === 'elf')[2];
assert.match(elf, /Citlivost na sluneční světlo/);
assert.match(elf, /Od 1\. úrovně.*Od 3\. úrovně.*Od 5\. úrovně/);
const rockGnome = articles.find(match => match[1] === 'gnome')[2];
assert.match(rockGnome, /nejvýše tři/);
assert.match(rockGnome, /24 hodin/);
assert.match(articles[3][2], /dvojnásobek zdatnostního bonusu/);
assert.match(articles[7][2], /Sesílací vlastností je Charisma/);
assert.match(articles[7][2], /Každé z těchto dvou kouzel.*jednou.*důkladném odpočinku/);
assert.match(articles.find(match => match[1] === 'halfling')[2], /<h3[^>]*>Půlčík \(Halfling\)<\/h3>/);
assert.doesNotMatch(articles.find(match => match[1] === 'halfling')[2], /Hobit/);
const backgroundArticles = [...html.matchAll(/<article id="study-guide-background-([^\"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(backgroundArticles.map(match => match[1]), backgrounds);
assert.equal((html.match(/Zdroj pravidel/g) || []).length, 1, 'one shared source note');
for (const [, id, body] of backgroundArticles) {
  assert.match(body, new RegExp(`<h3[^>]*>${backgroundLabels[id].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h3>`), `${id}: exact bilingual title`);
  assert.match(body, /<h3[^>]*>[^<]+ \([^<]+\)<\/h3>/, `${id}: bilingual title`);
  assert.match(body, /<details><summary>Podrobnosti<\/summary>/, `${id}: collapsible details`);
  assert.match(body, /<strong>Dovednosti:<\/strong>/, `${id}: skills`);
}
const laterClassArticles = [...html.matchAll(/<article id="study-guide-class-([^\"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(classArticles.map(match => match[1]), classes);
for (const [, id, body] of laterClassArticles) {
  assert.match(body, new RegExp(`<h3[^>]*>${classLabels[id].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h3>`), `${id}: exact bilingual title`);
  assert.match(body, /<h3[^>]*>[^<]+ \([^<]+\)<\/h3>/, `${id}: bilingual title`);
  assert.match(body, /<p><strong>Chceš|<p><strong>Chces/, `${id}: quick card`);
  assert.match(body, /<details><summary>Podrobnosti<\/summary>/, `${id}: collapsible details`);
  assert.match(body, /<strong>Důležité vlastnosti:<\/strong>/, `${id}: key abilities`);
}
const proficiencyBonusArticle = html.match(/<article id="study-guide-mechanic-proficiency-bonus"[^>]*>([\s\S]*?)<\/article>/)[1];
assert.match(proficiencyBonusArticle,/17\.–20\.<\/td><td>\+6/);
assert.match(proficiencyBonusArticle, /<h3[^>]*>Bonus zdatnosti/);
const mechanicArticles = [...html.matchAll(/<article id="study-guide-mechanic-([^\"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
assert.deepEqual(mechanicArticles.map(match => match[1]), ['abilities', 'skills', 'proficiency-bonus', 'features', 'spells']);
const skillArticle = mechanicArticles.find(match=>match[1]==='skills')[2];
const skillOverview = skillArticle.match(/<h4>Přehled všech 18 dovedností<\/h4>([\s\S]*?)<h4>Zdatnost \(Proficiency\)/)[1];
assert.equal((skillOverview.match(/<strong>[^<]+\([A-Za-z ]+\):<\/strong>/g)||[]).length,18);
assert.match(skillArticle,/●● Kvalifikace/);
assert.match(skillArticle, /Povolání \(Class\)/);
assert.match(skillArticle, /Rasa \(Race\)/);
assert.match(skillArticle, /Zázemí \(Background\)/);
assert.match(skillArticle, /Další schopnosti \(Features\)/);
assert.match(skillArticle, /Arkána \(Arcana\)/);
assert.match(skillArticle, /Mrštnost rukou \(Sleight of Hand\)/);
assert.match(skillArticle, /Plížení \(Stealth\)/);
const paladin = laterClassArticles.find(match => match[1] === 'paladin')[2];
assert.match(paladin, /Léčivý dotek \(Lay on Hands\)/);
assert.match(paladin, /Kamarádovi zbývají jen 2 HP.*obnovíš mu 3 HP.*Teď má 5 HP/);
assert.match(paladin, /vyžaduje akci.*Nejde o bonusovou akci ani o seslání kouzla/);
assert.equal((html.match(/data-study-guide-topic="proficiency-bonus"/g)||[]).length,1);
for (const [, id, body] of mechanicArticles) {
  if (!['abilities', 'proficiency-bonus', 'skills'].includes(id)) assert.match(body, id === 'spells' ? /<details><summary>Jak fungují úrovně\?<\/summary>/ : /<details><summary>Podrobnosti<\/summary>/, `${id}: collapsible details`);
}
const skillsMechanic = mechanicArticles.find(match => match[1] === 'skills')[2];
assert.doesNotMatch(skillsMechanic, /<details|<summary|Co znamená 18 Dovedností/);
assert.match(skillsMechanic, /<h3[^>]*>Dovednosti a zdatnost/);
assert.match(skillsMechanic, /<h4>Co jsou dovednosti\?<\/h4>/);
assert.equal((html.match(/data-study-guide-section=/g) || []).length, mechanics.length);
assert.match(css, /\[data-study-guide-category-panel="mechanics"\] \.study-guide-topics \{ grid-template-columns: minmax\(0, 1fr\); \}/);
const contextualLinks = [...html.matchAll(/<button id="([^"]+)"[^>]*data-study-guide-open-topic="([^"]+)"[^>]*aria-haspopup="dialog"[^>]*aria-controls="study-guide"[^>]*aria-label="([^"]+)"/g)];
assert.deepEqual(contextualLinks.map(([, id, topic]) => [id, topic]), [
  ['proficiency-bonus-help', 'proficiency-bonus'], ['abilities-help', 'abilities'], ['skills-help', 'skills'],
]);
assert.ok(contextualLinks.every(([, , , label]) => label.length > 0), 'context help buttons have accessible names');
assert.match(html, /<span class="save-proficiency" aria-hidden="true">●<\/span> Zdatnost v záchranném hodu podle povolání\./);
assert.match(html, /○ Bez zdatnosti/);
assert.match(html, /●<\/span> Zdatnost \(Proficiency\)/);
assert.match(html, /●●<\/span> Kvalifikace \(Expertise\)/);
assert.equal((html.match(/id="abilities-help"/g) || []).length, 1);
assert.equal((html.match(/id="skills-help"/g) || []).length, 1);
const elements = new Map();
const documentHandlers = {};
let focused;
const document = { addEventListener(event, handler) { documentHandlers[event] = handler; }, dispatchEvent(event) { documentHandlers[event.type]?.(event); }, querySelectorAll(selector) {
  if (selector === '[data-study-guide-open-topic]') return contextualLinks.map(([, id]) => document.querySelector(`#${id}`));
  return [];
}, querySelector(selector) {
  if (!elements.has(selector)) elements.set(selector, {
    id: selector.startsWith('#') ? selector.slice(1) : selector,
    hidden: false, scrollTop: 100, handlers: {}, dataset: {},
    addEventListener(event, handler) { this.handlers[event] = handler; },
    click() { this.handlers.click?.(); },
    setAttribute(name, value) { this[name] = value; },
    querySelector: selector => document.querySelector(selector),
    querySelectorAll: selector => selector.includes('[role="tab"]')
      ? categories.map(category => document.querySelector(`#study-guide-category-${category}`))
      : selector.includes('[data-study-guide-category-panel]')
        ? categories.map(category => document.querySelector(`#study-guide-${category}-panel`))
        : buttons.map(match => document.querySelector(`#${match[1]}`)),
    focus() { focused = this; },
    showModal() { this.open = true; },
    close() { this.open = false; this.handlers.close(); },
  });
  return elements.get(selector);
} };
document.getElementById = id => document.querySelector(`#${id}`);
const get = document.getElementById;
for (const category of categories) {
  const panelId = `study-guide-${category}-panel`;
  const tab = get(`study-guide-category-${category}`);
  tab.getAttribute = name => name === 'aria-controls' ? panelId : null;
  tab.hidden = category === 'mechanics';
  get(panelId).dataset.studyGuideCategoryPanel = category;
}
for (const [, id, topic, target] of buttons) {
  const button = document.getElementById(id);
  button.dataset = { studyGuideTopic: topic };
  const category = categories.find(category => html.match(new RegExp(`<section id="study-guide-${category}-panel"[^>]*>([\\s\\S]*?)</section>`))[1]
    .includes(`id="${id}"`));
  if (mechanics.includes(topic)) button.dataset.studyGuideSection = topic;
  button.getAttribute = name => name === 'aria-controls' ? target : null;
  button.topicParent = { hidden: category === 'mechanics' };
  button.closest = selector => selector === 'li' ? button.topicParent : get(`study-guide-${category}-panel`);
}
for (const [, id, topic] of contextualLinks) {
  const link = get(id);
  link.dataset = { studyGuideOpenTopic: topic };
}
vm.runInNewContext(readFileSync(resolve(__dirname, '../public/study-guide.js'), 'utf8'), { document });
const click = id => get(id).handlers.click();
click('supplementary-info');
assert.equal(get('study-guide').open, true);
assert.equal(get('study-guide-overview').hidden, false);
assert.equal(get('study-guide-detail').hidden, true);
assert.equal(get('study-guide-levels-panel').hidden, false);
assert.equal(get('study-guide-races-panel').hidden, true);
assert.equal(get('study-guide-classes-panel').hidden, true);
assert.equal(get('study-guide-backgrounds-panel').hidden, true);
click('study-guide-level-1');
assert.equal(get('study-guide-level-one').hidden, false);
assert.equal(get('study-guide-detail-category').textContent, 'Úrovně · D&D 5e (2014)');
assert.equal(get('study-guide-back').textContent, '← Zpět na úrovně');
assert.equal(focused, get('study-guide-level-1-title'));
click('study-guide-back');
assert.equal(get('study-guide-levels-panel').hidden, false);
assert.equal(focused, get('study-guide-level-1'));
get('study-guide-category-levels').handlers.keydown({ key: 'ArrowRight', preventDefault() {} });
assert.equal(focused, get('study-guide-category-races'));
assert.equal(get('study-guide-races-panel').hidden, false);
click('study-guide-category-classes');
assert.equal(get('study-guide-races-panel').hidden, true);
assert.equal(get('study-guide-classes-panel').hidden, false);
assert.equal(get('study-guide-backgrounds-panel').hidden, true);
click('study-guide-category-backgrounds');
assert.equal(get('study-guide-races-panel').hidden, true);
assert.equal(get('study-guide-classes-panel').hidden, true);
assert.equal(get('study-guide-backgrounds-panel').hidden, false);
click('study-guide-acolyte');
assert.equal(get('study-guide-back').textContent, '← Zpět na zázemí');
assert.equal(get('study-guide-detail-category').textContent, 'Zázemí · D&D 5e (2014)');
click('study-guide-back');
assert.equal(get('study-guide-backgrounds-panel').hidden, false);
click('study-guide-category-races');
document.dispatchEvent({ type: 'study-guide-section-visibility', detail: [
  { section_id: 'abilities', is_visible: true }, { section_id: 'features', is_visible: true }, { section_id: 'spells', is_visible: true },
] });
assert.equal(get('study-guide-category-mechanics').hidden, false);
assert.equal(get('study-guide-mechanics-panel').hidden, true);
assert.equal(get('study-guide-abilities').closest('li').hidden, false);
assert.equal(get('study-guide-proficiency-bonus').closest('li').hidden, false);
assert.equal(get('study-guide-skills').closest('li').hidden, true);
assert.equal(get('study-guide-features').closest('li').hidden, false);
assert.equal(get('abilities-help').hidden, false);
assert.equal(get('proficiency-bonus-help').hidden, false);
assert.equal(get('skills-help').hidden, true);
click('abilities-help');
assert.equal(get('study-guide').open, true);
assert.equal(get('study-guide-mechanic-abilities').hidden, false);
assert.equal(get('study-guide-mechanic-skills').hidden, true);
assert.equal(get('study-guide-category-mechanics')['aria-selected'], 'true');
assert.equal(document.querySelector('.study-guide-content').scrollTop, 0);
assert.equal(focused, get('study-guide-abilities-title'));
click('study-guide-back');
assert.equal(get('study-guide-mechanics-panel').hidden, false);
click('study-guide-close');
assert.equal(focused, get('supplementary-info'));
click('proficiency-bonus-help');
assert.equal(get('study-guide-mechanic-proficiency-bonus').hidden, false);
assert.equal(focused, get('study-guide-proficiency-bonus-title'));
click('study-guide-close');
click('skills-help');
assert.equal(get('study-guide').open, false, 'unavailable skills topic cannot be opened contextually');
document.dispatchEvent({ type: 'study-guide-section-visibility', detail: [{ section_id: 'skills', is_visible: true }] });
assert.equal(get('skills-help').hidden, false);
assert.equal(get('abilities-help').hidden, true);
click('skills-help');
assert.equal(get('study-guide-mechanic-skills').hidden, false);
assert.equal(get('study-guide-mechanic-abilities').hidden, true);
assert.equal(focused, get('study-guide-skills-title'));
click('study-guide-back');
click('study-guide-close');
document.dispatchEvent({ type: 'study-guide-section-visibility', detail: [
  { section_id: 'abilities', is_visible: true }, { section_id: 'skills', is_visible: true },
  { section_id: 'features', is_visible: true }, { section_id: 'spells', is_visible: true },
] });
click('study-guide-close');
click('supplementary-info');
click('study-guide-spells');
assert.equal(get('study-guide-mechanic-spells').hidden, false);
assert.equal(focused, get('study-guide-spells-title'));
click('study-guide-back');
assert.equal(get('study-guide-mechanics-panel').hidden, false);
document.dispatchEvent({ type: 'study-guide-section-visibility', detail: [] });
assert.equal(get('study-guide-category-mechanics').hidden, true);
assert.equal(get('study-guide-proficiency-bonus').closest('li').hidden, true);
assert.equal(get('study-guide-mechanics-panel').hidden, true);
assert.equal(get('study-guide-levels-panel').hidden, false);
document.dispatchEvent({ type: 'study-guide-section-visibility', detail: [{ section_id: 'skills', is_visible: true }] });
assert.equal(get('study-guide-category-mechanics').hidden, false);
assert.equal(get('study-guide-proficiency-bonus').closest('li').hidden, false);
document.dispatchEvent({ type: 'study-guide-section-visibility', detail: [] });
for (const topic of [...races, ...classes, ...backgrounds]) {
  click(`study-guide-${topic}`);
  assert.equal(focused, get(`study-guide-${topic}-title`));
  assert.equal(get('study-guide-level-one').hidden, true);
  for (const other of races) assert.equal(get(`study-guide-race-${other}`).hidden, other !== topic);
  for (const other of backgrounds) assert.equal(get(`study-guide-background-${other}`).hidden, other !== topic);
  for (const other of classes) assert.equal(get(`study-guide-class-${other}`).hidden, other !== topic);
  if (classes.includes(topic)) {
    assert.equal(get('study-guide-back').textContent, '← Zpět na povolání');
    assert.equal(get('study-guide-detail-category').textContent, 'Povolání · D&D 5e (2014)');
  }
  click('study-guide-back');
  assert.equal(focused, get(`study-guide-${topic}`));
}
for (const topic of ['human', 'barbarian', 'fighter', 'monk', 'rogue', 'human']) {
  click(`study-guide-${topic}`);
  assert.equal(focused, get(`study-guide-${topic}-title`), `${topic}: repeated open focuses its article`);
  assert.equal(get(`study-guide-${topic.startsWith('barbar') || ['fighter', 'monk', 'rogue'].includes(topic) ? 'study-guide-class-' + topic : 'study-guide-race-' + topic}`).hidden, false);
  click('study-guide-back');
  assert.equal(get('study-guide-detail').hidden, true, `${topic}: repeated close returns to topics`);
}
click('study-guide-human');
assert.equal(get('study-guide-overview').hidden, true);
assert.equal(get('study-guide-detail').hidden, false);
assert.equal(focused, get('study-guide-human-title'));
click('study-guide-back');
assert.equal(get('study-guide-overview').hidden, false);
assert.equal(get('study-guide-detail').hidden, true);
assert.equal(focused, get('study-guide-human'));
click('study-guide-human');
click('study-guide-close');
assert.equal(get('study-guide').open, false);
assert.equal(focused, get('supplementary-info'));
click('supplementary-info');
assert.equal(get('study-guide-detail').hidden, true);
assert.equal(get('study-guide-levels-panel').hidden, false);
// The guide may only access its own DOM and the existing trigger: no editor,
// tab, navigation or storage dependencies are supplied to its execution context.
assert.ok([...elements.keys()].every(key => key.includes('study-guide') || key === '#supplementary-info'
  || contextualLinks.some(([, id]) => key === `#${id}`)));
console.log('PASS: default Levels, original topics and visibility, contextual spell help, keyboard navigation, focus restoration and DOM isolation');
