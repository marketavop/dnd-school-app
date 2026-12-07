// node tests/character-skills.cjs — metadata a výpočty D&D 5e 2014.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');

const source = readFileSync(resolve(__dirname, '../public/character-rules.js'), 'utf8')
  .replaceAll('export const', 'const')
  .replaceAll('export function', 'function')
  + '\nmodule.exports = { SKILLS, skillValues, skillState, abilityValues, proficiencyBonus };';
const context = { module: { exports: {} } };
vm.runInNewContext(source, context);
const { SKILLS, skillValues, skillState, abilityValues, proficiencyBonus } = context.module.exports;

const abilityModifiers = [-5,-4,-4,-3,-3,-2,-2,-1,-1,0,0,1,1,2,2,3,3,4,4,5];
for (let score = 1; score <= 20; score++) {
  assert.equal(abilityValues({ level: 1 }, 'str', score).modifier, abilityModifiers[score - 1], `ability score ${score}`);
}
assert.equal(abilityValues({ level: 1 }, 'str', null).modifier, null, 'blank ability stays blank');
const proficiencyBonuses = [2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6];
for (let level = 1; level <= 20; level++) {
  assert.equal(proficiencyBonus(level), proficiencyBonuses[level - 1], `proficiency bonus level ${level}`);
}
for (const level of [null, 0, 21, 1.5]) assert.equal(proficiencyBonus(level), 0);

const expectedAbilities = {
  acrobatics: 'dex', animal_handling: 'wis', arcana: 'int', athletics: 'str', deception: 'cha',
  history: 'int', insight: 'wis', intimidation: 'cha', investigation: 'int', medicine: 'wis',
  nature: 'int', perception: 'wis', performance: 'cha', persuasion: 'cha', religion: 'int',
  sleight_of_hand: 'dex', stealth: 'dex', survival: 'wis',
};

assert.equal(SKILLS.length, 18);
assert.deepEqual(Object.fromEntries(SKILLS.map(({ code, ability }) => [code, ability])), expectedAbilities);
assert.ok(SKILLS.every(skill => skill.czechName && skill.englishName));

const character = { level: 1, str: 10, dex: 14, con: 10, int: 12, wis: 8, cha: 16, skill_proficiencies: { stealth: true } };
const stealth = SKILLS.find(skill => skill.code === 'stealth');
const arcana = SKILLS.find(skill => skill.code === 'arcana');
assert.equal(skillValues(character, stealth).modifier, 2);
assert.equal(skillValues(character, stealth).proficient, true);
assert.equal(skillValues(character, stealth).bonus, 4);
assert.equal(skillValues(character, arcana).proficient, false);
assert.equal(skillValues(character, arcana).bonus, 1);
assert.equal(skillValues({ ...character, dex: 18 }, stealth).bonus, 6);
assert.equal(skillValues({ ...character, level: 5 }, stealth).bonus, 5);

console.log('PASS: 18 skill metadata mappings, proficiency, and level recalculation');

// Independently specified expected results, exercised across all 18 skills.
for (const [label, level, score, expected] of [
  ['A',1,16,[3,5,7]], ['B',5,16,[3,6,9]], ['C',1,8,[-1,1,3]],
  ['D',1,10,[0,2,4]], ['E',17,20,[5,11,17]],
]) {
  for (const [code, ability] of Object.entries(expectedAbilities)) {
    const skill = SKILLS.find(item => item.code === code);
    for (const state of [0,1,2]) {
      const record = { level, [ability]:score, skill_proficiencies:{[code]:state} };
      const before = JSON.stringify(record);
      assert.equal(skillValues(record,skill).bonus,expected[state],label+' '+code+' state '+state);
      assert.equal(JSON.stringify(record),before);
    }
  }
  console.log('PASS: expertise scenario '+label+': '+expected.join(', '));
}
for (const [input,expected] of [[true,1],[false,0],[0,0],[1,1],[2,2],[undefined,0],[null,0],['2',0],[3,0],[-1,0],[1.5,0],[{},0],[[],0]]) {
  assert.equal(skillState({stealth:input},'stealth'),expected);
}
assert.equal(skillState({unknown:2},'unknown'),0);
for(const input of [null,[],{},'bad',undefined]) assert.equal(skillState(input,'stealth'),0);
const expert = {level:1,class_code:'rogue',dex:16,skill_proficiencies:{stealth:2}};
assert.equal(skillValues({...expert,skill_proficiencies:{}},stealth).bonus,3);
assert.equal(skillValues(expert,SKILLS.find(skill=>skill.code==='acrobatics')).bonus,3);
assert.equal(abilityValues(expert,'dex').save,5);
assert.equal(skillValues({...expert,dex:18},stealth).bonus,8);
assert.equal(skillValues({...expert,level:5},stealth).bonus,9);
assert.equal(skillValues({...expert,skill_proficiencies:{stealth:true}},stealth).bonus,5);
assert.equal(skillValues({...expert,skill_proficiencies:{stealth:false}},stealth).bonus,3);
assert.equal(skillValues({...expert,dex:null},stealth).bonus,null);

// Exercise the actual panel renderer with the same shared rules, without a browser dependency.
const panelSource = readFileSync(resolve(__dirname, '../public/game-panel.js'), 'utf8');
assert.ok(panelSource.split('\n').some(line => line.startsWith('import ') && line.includes('skillValues') && line.includes("from './character-rules.js'")));
const renderSource = panelSource.slice(panelSource.indexOf('const signed ='), panelSource.indexOf('function featureList('));
function element() {
  return {children:[],textContent:'',append(...items){this.children.push(...items);},replaceChildren(){this.children=[];},setAttribute(){}};
}
const list = element();
const panelContext = {SKILLS,skillValues,document:{createElement:element},$:()=>list};
vm.createContext(panelContext);
vm.runInContext(renderSource+';this.render = renderSkills;',panelContext);
for(const [level,score,expected] of [[1,16,[3,5,7]],[5,16,[3,6,9]],[1,8,[-1,1,3]],[1,10,[0,2,4]],[17,20,[5,11,17]]]) {
  for(const state of [0,1,2,true,false]) {
    panelContext.render({level,dex:score,skill_proficiencies:{stealth:state}});
    const row=list.children[SKILLS.findIndex(s=>s.code==='stealth')];
    assert.equal(row.children[0].textContent, ['○','●','●●'][state===true?1:state===false?0:state]);
    const value=expected[state===true?1:state===false?0:state];
    assert.equal(row.children[2].textContent,value>0?'+'+value:String(value));
  }
}
console.log('PASS: actual game panel renderer uses shared expertise calculations');
