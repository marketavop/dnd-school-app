import { renderSpellCardGuide } from './spell-card-guide.js';
// Local presentation only: never replace the card DOM or change its editor/tab state.
const trigger = document.querySelector('#supplementary-info');
const dialog = document.querySelector('#study-guide');
const overview = document.querySelector('#study-guide-overview');
const detail = document.querySelector('#study-guide-detail');
const topics = [...overview.querySelectorAll('[data-study-guide-topic]')];
const categoryTabs = [...overview.querySelectorAll('[role="tab"]')];
const categoryPanels = [...overview.querySelectorAll('[data-study-guide-category-panel]')];
const detailCategory = document.querySelector('#study-guide-detail-category');
const back = document.querySelector('#study-guide-back');
const defaultCategory = 'levels';
const categoryTitles = {
  levels: 'Úrovně',
  races: 'Rasy',
  classes: 'Povolání',
  backgrounds: 'Zázemí',
  mechanics: 'Mechaniky',
};
let selectedTopic;
let cardGuideOpener = null;
let selectedCategory = defaultCategory;
const content = dialog.querySelector('.study-guide-content');
const mechanicsTab = document.querySelector('#study-guide-category-mechanics');
const mechanicTopics = topics.filter(topic => topic.dataset.studyGuideSection);
const proficiencyBonusTopic = topics.find(topic => topic.dataset.studyGuideTopic === 'proficiency-bonus');
const contextualLinks = [...document.querySelectorAll('[data-study-guide-open-topic]')];

function categoryOf(topic) {
  return topic.closest('[data-study-guide-category-panel]').dataset.studyGuideCategoryPanel;
}

function showCategory(category) {
  selectedCategory = category;
  for (const tab of categoryTabs) {
    const selected = tab.dataset.studyGuideCategory === category;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  for (const panel of categoryPanels) panel.hidden = panel.dataset.studyGuideCategoryPanel !== category;
}

function showOverview() {
  showCategory(selectedCategory === 'mechanics' && mechanicsTab.hidden ? defaultCategory : selectedCategory);
  overview.hidden = false;
  detail.hidden = true;
  content.scrollTop = 0;
}

trigger.addEventListener('click', () => {
  selectedCategory = defaultCategory;
  showOverview();
  dialog.showModal();
});
for (const tab of categoryTabs) {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  tab.dataset.studyGuideCategory = panel.dataset.studyGuideCategoryPanel;
  tab.addEventListener('click', () => showCategory(tab.dataset.studyGuideCategory));
  tab.addEventListener('keydown', event => {
    const visibleTabs = categoryTabs.filter(item => !item.hidden);
    const index = visibleTabs.indexOf(tab);
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = visibleTabs.at(index - 1); break;
      case 'ArrowRight': next = visibleTabs[(index + 1) % visibleTabs.length]; break;
      case 'Home': next = visibleTabs[0]; break;
      case 'End': next = visibleTabs.at(-1); break;
      default: return;
    }
    event.preventDefault();
    showCategory(next.dataset.studyGuideCategory);
    next.focus();
  });
}
for (const topic of topics) {
  topic.addEventListener('click', () => {
    selectedTopic = topic;
    const category = categoryOf(topic);
    showCategory(category);
    for (const item of topics) {
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== topic;
    }
    overview.hidden = true;
    detail.hidden = false;
    back.textContent = `← Zpět na ${categoryTitles[category].toLocaleLowerCase('cs')}`;
    detailCategory.textContent = `${categoryTitles[category]} · D&D 5e (2014)`;
    content.scrollTop = 0;
    if (topic.dataset.studyGuideTopic === 'spell-card') {
      renderSpellCardGuide(document.querySelector('#study-guide-spell-card-content'));
    }
    document.querySelector(`#study-guide-${topic.dataset.studyGuideTopic}-title`).focus({ preventScroll: true });
  });
}
for (const link of contextualLinks) {
  link.addEventListener('click', () => {
    const topic = topics.find(item => item.dataset.studyGuideTopic === link.dataset.studyGuideOpenTopic);
    if (!topic || topic.closest('li').hidden) return;
    if (!dialog.open) trigger.click();
    topic.click();
  });
}
back.addEventListener('click', () => {
  showOverview();
  // Let the browser reveal a topic near the bottom of the list on small screens.
  if (categoryOf(selectedTopic) === selectedCategory && !selectedTopic.closest('li').hidden) {
    selectedTopic.focus();
  } else {
    categoryTabs.find(tab => tab.dataset.studyGuideCategory === selectedCategory).focus();
  }
});
document.querySelector('#study-guide-close').addEventListener('click', () => dialog.close());
// Native modal behavior handles Escape and keeps keyboard focus inside the dialog.
dialog.addEventListener('close', () => {
  const target = cardGuideOpener ?? trigger;
  cardGuideOpener = null;
  target.focus({ preventScroll: true });
});
document.addEventListener?.('spell-card-guide-open', event => {
  const topic = topics.find(item => item.dataset.studyGuideTopic === 'spell-card');
  if (!topic || topic.closest('li').hidden) return;
  cardGuideOpener = event.detail.opener;
  cardGuideOpener.focus({ preventScroll: true });
  if (!dialog.open) dialog.showModal();
  topic.click();
});

function applyMechanicVisibility(rows) {
  const visible = new Set(rows.filter(row => row?.is_visible === true).map(row => row.section_id));
  let anyVisible = false;
  for (const topic of mechanicTopics) {
    const isVisible = visible.has(topic.dataset.studyGuideSection);
    topic.closest('li').hidden = !isVisible;
    anyVisible ||= isVisible;
  }
  if (proficiencyBonusTopic) {
    proficiencyBonusTopic.closest('li').hidden = !visible.has('abilities') && !visible.has('skills');
  }
  for (const link of contextualLinks) {
    const topic = topics.find(item => item.dataset.studyGuideTopic === link.dataset.studyGuideOpenTopic);
    link.hidden = !topic || topic.closest('li').hidden;
  }
  mechanicsTab.hidden = !anyVisible;
  if (!anyVisible && selectedCategory === 'mechanics') showCategory(defaultCategory);
}

document.addEventListener?.('study-guide-section-visibility', event => {
  applyMechanicVisibility(Array.isArray(event.detail) ? event.detail : []);
});
