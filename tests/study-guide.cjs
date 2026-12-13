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
assert.equal((html.match(/<h4>Schopnosti podle úrovní<\/h4>/g) || []).length, 12);
assert.equal((html.match(/<summary>1\. úroveň \(Level 1\)<\/summary>/g) || []).length, 12);
assert.doesNotMatch(html, /Doplnění pravidlového obsahu/);
const implementedLevelClasses = {
  barbarian: /Zuřivost \(Rage\)/,
  bard: /Bardova inspirace \(Bardic Inspiration\)/,
  cleric: /Božská doména \(Divine Domain\)/,
  druid: /Druidština \(Druidic\)/,
  fighter: /Druhý dech \(Second Wind\)/,
  monk: /Bojová umění \(Martial Arts\)/,
  paladin: /Božský smysl \(Divine Sense\)/,
  ranger: /Oblíbený nepřítel \(Favored Enemy\)/,
  rogue: /Zákeřný útok \(Sneak Attack\)/,
  sorcerer: /Vlna divoké magie \(Wild Magic\)/,
  warlock: /Paktová magie \(Pact Magic\)/,
  wizard: /Zotavení mystiky \(Arcane Recovery\)/,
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
const bard = classArticles.find(match => match[1] === 'bard')[2];
const cleric = classArticles.find(match => match[1] === 'cleric')[2];
const druid = classArticles.find(match => match[1] === 'druid')[2];
const paladinGuide = classArticles.find(match => match[1] === 'paladin')[2];
const rangerGuide = classArticles.find(match => match[1] === 'ranger')[2];
const wizard = classArticles.find(match => match[1] === 'wizard')[2];
const sorcerer = classArticles.find(match => match[1] === 'sorcerer')[2];
const warlock = classArticles.find(match => match[1] === 'warlock')[2];
for (const phrase of ['6 + oprava Odolnosti (CON)', '1k6', 'Odolnost (CON) a Charisma (CHA)', '4 triky a 2 kouzla 1. úrovně',
  '2 kouzelné pozice 1. úrovně', 'zná svá kouzla', 'důkladném odpočinku', 'Dračí rodokmen (Draconic Bloodline)',
  'Divoká magie (Wild Magic)', 'bílý/chlad', 'bronzový/blesk', 'černý/kyselina', 'měděný/kyselina',
  'modrý/blesk', 'mosazný/oheň', 'rudý/oheň', 'stříbrný/chlad', 'zelený/jed', 'zlatý/oheň',
  'zdvojnásobíš bonus zdatnosti', '13 + oprava Obratnosti', 'Metamagii (Metamagic) na 3. úrovni',
  'Přílivy chaosu (Tides of Chaos)', 'čarodějné body (Sorcery Points)']) {
  assert.ok(sorcerer.includes(phrase), `sorcerer guide includes ${phrase}`);
}
for (const phrase of ['8 + oprava Odolnosti (CON)', '1k8', 'Moudrost (WIS) a Charisma (CHA)',
  '2 triky a 2 černokněžníkova kouzla 1. úrovně', 'jednu paktovou pozici 1. úrovně', 'krátkém nebo důkladném odpočinku',
  'Rozšířené seznamy kouzel', 'Arcivíla (The Archfey)', 'Běs (The Fiend)', 'Prastarý (The Great Old One)', 'Vílí vzezření (Fey Presence)', 'Požehnání Temného (Dark One&#39;s Blessing)',
  'Probuzená mysl (Awakened Mind)', 'Pakt čepele (Pact of the Blade)', 'Pakt řetězu (Pact of the Chain)',
  'Pakt rukověti (Pact of the Tome)', 'až na 3. úrovni']) {
  assert.ok(warlock.includes(phrase), `warlock guide includes ${phrase}`);
}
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
for (const phrase of ['8 + oprava Odolnosti (CON)', '1k8', 'ruční kuše', 'dlouhé meče', 'tři hudební nástroje',
  'Obratnost (DEX) a Charisma (CHA)', 'libovolné 3', '2 triky a 4 kouzla 1. úrovně',
  'SO záchrany kouzla', 'bonusu zdatnosti +2 a opravě Charismatu +3', 'máš SO 13 a útočnou opravu +5',
  'rituál', 'o 10 minut déle', '60 stop (12 sáhů, 12 polí)', 'Během následujících 10 minut',
  'po hodu d20, ale předtím, než Vypravěč oznámí výsledek', 'nejméně 1', 'nemůžeš povzbudit sám sebe',
  'použití inspirace ani její trvání automaticky nesleduje', 'Bardskou kolej si vybereš až na 3. úrovni']) {
  assert.ok(bard.includes(phrase), `bard guide includes ${phrase}`);
}
assert.match(bard, /může jednou přičíst k ověření vlastnosti \(včetně dovednosti\), hodu na útok nebo záchrannému hodu/);
for (const phrase of ['8 + oprava Odolnosti (CON)', '1k8', 'lehké a střední zbroje, štíty', 'všechny jednoduché zbraně',
  'Moudrost (WIS) a Charisma (CHA)', 'vyber si 2 z Historie (History), Lékařství (Medicine), Náboženství (Religion), Přesvědčování (Persuasion) a Vhled (Insight)',
  '3 klerické triky', '2 kouzelné pozice 1. úrovně', 'oprava Moudrosti + úroveň klerika, nejméně 1',
  'Při WIS 16 (+3) si na 1. úrovni připravíš 4 běžná kouzla', 'celkem tedy 6 připravených kouzel, ale stále jen 2 pozice',
  'nejméně 1 minutu za každou úroveň každého připravovaného kouzla', 'Stejné připravené kouzlo můžeš seslat znovu',
  'Bonus k útoku kouzlem', 'SO záchrany kouzla', 'pokud ho máš připravené', 'o 10 minut déle',
  'svatý symbol', 'Božská přízeň (Channel Divinity)', 'až na 2. úrovni', 'Kněžský balíček',
  'pokynů vedoucího kroužku']) {
  assert.ok(cleric.includes(phrase), `cleric guide includes ${phrase}`);
}
const domainSections = [...cleric.matchAll(/<details><summary>(Doména [^<]+)<\/summary>([\s\S]*?)<\/details>/g)];
assert.deepEqual(domainSections.map(([, title]) => title), [
  'Doména Bouře (Tempest Domain)', 'Doména Příroda (Nature Domain)', 'Doména Světlo (Light Domain)',
  'Doména Šalba (Trickery Domain)', 'Doména Válka (War Domain)', 'Doména Znalost (Knowledge Domain)', 'Doména Život (Life Domain)',
]);
const domainSpells = {
  'Doména Bouře (Tempest Domain)': ['Hromová vlna (Thunderwave)', 'Oblak mlhy (Fog Cloud)'],
  'Doména Příroda (Nature Domain)': ['Mluv se zvířaty (Speak with Animals)', 'Přátelství zvířat (Animal Friendship)'],
  'Doména Světlo (Light Domain)': ['Hořící ruce (Burning Hands)', 'Vílí oheň (Faerie Fire)'],
  'Doména Šalba (Trickery Domain)': ['Přestrojení (Disguise Self)', 'Zmam osobu (Charm Person)'],
  'Doména Válka (War Domain)': ['Přízeň bohů (Divine Favor)', 'Štít víry (Shield of Faith)'],
  'Doména Znalost (Knowledge Domain)': ['Rozkaz (Command)', 'Určení (Identify)'],
  'Doména Život (Life Domain)': ['Požehnání (Bless)', 'Zhoj zranění (Cure Wounds)'],
};
const domainFeatures = {
  'Doména Bouře (Tempest Domain)': ['Bonusové zdatnosti (Bonus Proficiencies)', 'Hněv bouřky (Wrath of the Storm)', '2k8 bleskového nebo hromového zranění', 'Použití: oprava Moudrosti, nejméně 1'],
  'Doména Příroda (Nature Domain)': ['Akolyta přírody (Acolyte of Nature)', 'jeden druidský trik', 'Zacházení se zvířaty (Animal Handling)', 'Bonusová zdatnost (Bonus Proficiency)'],
  'Doména Světlo (Light Domain)': ['Bonusový trik (Bonus Cantrip)', 'Ochranný záblesk (Warding Flare)', 'reakcí způsobit nevýhodu', 'Rozhodni se před určením'],
  'Doména Šalba (Trickery Domain)': ['Požehnání šejdíře (Blessing of the Trickster)', 'Akcí se dotkneš jiného ochotného tvora než sebe', 'výhodu k ověřením Obratnosti (Plížení/Stealth)', '1 hodinu'],
  'Doména Válka (War Domain)': ['Bonusové zdatnosti (Bonus Proficiencies)', 'Válečný kněz (War Priest)', 'akci Útok', 'bonusovou akcí jednou zaútočit zbraní', 'Počet použití je oprava Moudrosti, nejméně 1'],
  'Doména Znalost (Knowledge Domain)': ['Požehnání znalosti (Blessings of Knowledge)', 'Naučíš se dva jazyky', 'dvojnásobný bonus zdatnosti', 'Kvalifikaci (Expertise)'],
  'Doména Život (Life Domain)': ['Bonusová zdatnost (Bonus Proficiency)', 'Následovník života (Disciple of Life)', '2 + úroveň kouzla'],
};
for (const [, title, body] of domainSections) {
  for (const spell of domainSpells[title]) assert.ok(body.includes(spell), `${title}: includes ${spell}`);
  for (const feature of domainFeatures[title]) assert.ok(body.includes(feature), `${title}: includes ${feature}`);
}
for (const phrase of ['2k8 bleskového nebo hromového zranění', 'reakci', 'jeden druidský trik', 'Zacházení se zvířaty (Animal Handling)',
  'těžké zbroje', 'trik Světlo (Light)', 'Ochranný záblesk (Warding Flare)', 'nevýhodu k jeho hodu na útok',
  'jiného ochotného tvora než sebe', 'Válečný kněz (War Priest)', 'bonusovou akcí jednou zaútočit zbraní',
  'Naučíš se dva jazyky', 'dvojnásobný bonus zdatnosti', 'Kvalifikaci (Expertise)',
  'Následovník života (Disciple of Life)', '2 + úroveň kouzla', '1k8 + 3 + 3 životů']) {
  assert.ok(cleric.includes(phrase), `cleric domains include ${phrase}`);
}
for (const phrase of ['8 + oprava Odolnosti (CON)', '1k8', 'bylinkářská souprava (Herbalism Kit)',
  'Inteligence (INT) a Moudrost (WIS)', 'vyber si 2 z Arkána (Arcana)', 'Zacházení se zvířaty (Animal Handling)', 'kovové zbroje ani nepoužívají kovové štíty',
  'se nevztahuje na všechny kovové předměty ani zbraně', 'Druidština (Druidic)',
  'ověřením Moudrosti (Vnímání) se SO 15', 'Znalci druidštiny si jich automaticky všimnou',
  '2 druidské triky', '2 pozice kouzel 1. úrovně', 'oprava Moudrosti + úroveň druida, nejméně 1',
  'Po důkladném odpočinku můžeš seznam připravených kouzel změnit', 'pokud ho máš připravené',
  'o 10 minut déle', 'dřevěný štít', 'Zvířecí podobu získáš až na 2. úrovni', 'Druidský kruh si také zvolíš až na 2. úrovni',
  'pokynů vedoucího kroužku']) {
  assert.ok(druid.includes(phrase), `druid guide includes ${phrase}`);
}
for (const phrase of ['10 + oprava Odolnosti (CON)', '1k10', 'všechny zbroje a štíty', 'všechny jednoduché a vojenské zbraně',
  'Moudrost (WIS) a Charisma (CHA)', 'Atletika (Athletics)', 'Vhled (Insight)', 'vyber si 2 z',
  'Božský smysl (Divine Sense)', 'Léčivý dotek (Lay on Hands)', '60 stop (12 sáhů, 12 polí)',
  'Do konce svého následujícího tahu', 'běsů (Fiends), nebešťanů (Celestials) a nemrtvých (Undead)',
  'úplným krytem', 'posvěcených nebo znesvěcených míst a předmětů', '1 + oprava Charismatu (CHA)',
  'neodhalí všechny nestvůry', 'obecné přesvědčení', 'přesnou identitu nebo jméno',
  '5 × úroveň paladina', 'Akcí se dotkneš tvora', 'můžeš i sebe',
  'rozdělit mezi více použití', 'utratit 5 bodů za vyléčení jedné nemoci', 'neutralizaci jednoho jedu',
  'nemrtvé (Undead) ani výtvory (Constructs)', 'ne po krátkém', 'automaticky nepočítá',
  'až na 2. úrovni', 'Boží úder (Divine Smite)', 'Božské zdraví (Divine Health)', 'Posvátná přísaha (Sacred Oath)',
  'drátěnou zbroj', 'svatý symbol', 'podle pokynů vedoucího kroužku']) {
  assert.ok(paladinGuide.includes(phrase), `paladin guide includes ${phrase}`);
}
assert.match(paladinGuide, /Na 1\. úrovni ze svého povolání nemáš triky, připravená paladinská kouzla ani kouzelné pozice/);
assert.match(paladinGuide, /1 \+ oprava Charismatu \(CHA\)[\s\S]*?Při CHA 16 \(\+3\) máš 4 použití/);
assert.match(paladinGuide, /Každá nemoc a každý jed stojí samostatných 5 bodů/);
const favoredTypes = ['Běsi (Fiends)', 'draci (Dragons)', 'elementálové (Elementals)', 'nebešťané (Celestials)',
  'nemrtví (Undead)', 'obludy (Monstrosities)', 'obři (Giants)', 'rostliny (Plants)', 'slizy (Oozes)',
  'víly (Fey)', 'výtvory (Constructs)', 'zrůdy (Aberrations)', 'zvířata (Beasts)'];
for (const phrase of favoredTypes) assert.ok(rangerGuide.toLowerCase().includes(phrase.toLowerCase()), `ranger favored enemy includes ${phrase}`);
for (const phrase of ['10 + oprava Odolnosti (CON)', '1k10', 'lehké a střední zbroje, štíty',
  'všechny jednoduché a vojenské zbraně', 'Síla (STR) a Obratnost (DEX)', 'vyber si 3 z',
  'Plížení (Stealth)', 'Zacházení se zvířaty (Animal Handling)', 'Vyšetřování (Investigation)',
  'dvě konkrétní humanoidní rasy', 'gnoly a orky', 'výhodu k ověřením Moudrosti (Přežití)',
  'ověřením Inteligence, když si o nich vybavuješ informace', 'jeden jazyk podle výběru',
  'automatický bonus k útoku ani ke zranění', 'trvalou Kvalifikaci v Přežití',
  'Arktida (Arctic)', 'Bažina (Swamp)', 'Hory (Mountain)', 'Hvozd neboli les (Forest)',
  'Pláně (Grassland)', 'Pobřeží (Coast)', 'Poušť (Desert)', 'Temné říše (Underdark)',
  'ověření Inteligence nebo Moudrosti související s oblíbeným terénem', 'dvojnásobný bonus zdatnosti',
  'běžný bonus zdatného Přežití +5', '3 + 2 × 2 = +7', 'Nenastavuj trvalou Kvalifikaci',
  'alespoň hodinu v oblíbeném terénu', 'Těžký terén nezpomaluje cestování družiny',
  'Družina se neztratí, pokud to nezpůsobí magie', 'stále si všímáš nebezpečí',
  'pohybovat nenápadně běžným tempem', 'dvojnásobné množství jídla',
  'přesný počet tvorů, jejich velikostní kategorii a stáří jejich stop',
  'Hodinová podmínka se vztahuje na cestovní výhody', 'při pohybu v boji',
  'až na 2. úrovni', 'Lovce (Hunter)', 'Pána zvířat (Beast Master)', 'dlouhý luk', '20 šípy']) {
  assert.ok(rangerGuide.includes(phrase), `ranger guide includes ${phrase}`);
}
assert.match(rangerGuide, /Na 1\. úrovni ze svého povolání nemáš triky, známá hraničářská kouzla ani kouzelné pozice/);
assert.match(rangerGuide, /Pokud už jiný účinek bonus zdatnosti zdvojnásobil, nezdvojnásobuješ ho znovu/);
assert.match(rangerGuide, /Hodinová podmínka se vztahuje na cestovní výhody, ne na předchozí situační dvojnásobný bonus/);
assert.match(rangerGuide, /případnou rasovou magii nebo rasový trik používáš podle jejich vlastních pravidel/i);
for (const phrase of ['6 + oprava Odolnosti (CON)', '1k6', 'dýky, šipky, praky, hole a lehké kuše',
  'Historie (History), Lékařství (Medicine), Arkána (Arcana), Náboženství (Religion), Pátrání (Investigation) a Vhled (Insight)',
  '6 kouzel 1. úrovně', '2 hodiny a stojí 50 zl', '3 triky', '2 pozice kouzel 1. úrovně',
  'opravě Inteligence + úroveň kouzelníka (nejméně 1)', 'při INT 16 máš opravu +3 a na 1. úrovni si připravíš 4 kouzla',
  'alespoň 1 minutu', 'nemusíš ho mít připravené', 'Zotavení mystiky (Arcane Recovery)',
  'Jednou za den při krátkém odpočinku', 'polovinu tvé úrovně kouzelníka zaokrouhlenou nahoru',
  '6. úrovně nebo vyšší', 'obnovit jednu pozici 1. úrovně', 'nezvyšuje tvůj běžný počet pozic',
  'Mystickou tradici si vybereš až na 2. úrovni']) {
  assert.ok(wizard.includes(phrase), `wizard guide includes ${phrase}`);
}
assert.match(wizard, /pokud ho máš v knize; nemusíš ho mít připravené/);
assert.doesNotMatch(wizard, /Obnova magie \(Arcane Recovery\)/, 'all wizard guide mentions use the PHB name');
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
const mechanics = ['abilities', 'skills', 'features', 'spells', 'spell-card'];
const mechanicTopics = ['abilities', 'proficiency-bonus', 'skills', 'features', 'spells', 'spell-card'];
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
assert.match(rockGnome, /po 24 hodinách přestane fungovat, pokud ho za 1 hodinu neopravíš/);
assert.match(rockGnome, /S kutilským nářadím můžeš za 1 hodinu a materiál za 10 zl\./);
assert.match(rockGnome, /rozebráním získáš materiál zpět/);
assert.match(rockGnome, /<strong>Zapalovač:<\/strong> Vytváří malý plamínek, kterým můžeš zapálit svíčku, pochodeň nebo táborový oheň\. Každé použití vyžaduje jednu akci\. Zapalovač můžeš používat opakovaně, dokud zařízení funguje\./);
assert.doesNotMatch(rockGnome, /Zapalovač funguje jen jednou/);
const storyHelp = html.match(/<div class="story-background-help-content">([\s\S]*?)<\/div>\s*<\/div>\s*<\/dialog>/)?.[1];
assert.ok(storyHelp, 'story background help exists');
assert.match(storyHelp, /Příběhové pozadí je tvůj vlastní příběh/);
assert.match(storyHelp, /tvůj příběh nemusí odpovídat zázemí, které si vybereš ve Studentském průkazu/);
assert.match(storyHelp, /Klidně kombinuj různé nápady nebo vymysli něco úplně vlastního/);
for (const label of ['Mudrc (Sage)', 'Cechovní řemeslník (Guild Artisan)', 'Lidový hrdina (Folk Hero)', 'Šlechtic (Noble)', 'Uličník (Urchin)', 'Akolyta (Acolyte)', 'Umělec (Entertainer)', 'Námořník (Sailor)', 'Poustevník (Hermit)', 'Šarlatán (Charlatan)', 'Zločinec (Criminal)']) {
  assert.ok(storyHelp.includes(label), `story background sample retained: ${label}`);
}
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
assert.deepEqual(mechanicArticles.map(match => match[1]), ['abilities', 'skills', 'proficiency-bonus', 'features', 'spells', 'spell-card']);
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
  if (!['abilities', 'proficiency-bonus', 'skills', 'spell-card'].includes(id)) assert.match(body, id === 'spells' ? /<details><summary>Jak fungují úrovně\?<\/summary>/ : /<details><summary>Podrobnosti<\/summary>/, `${id}: collapsible details`);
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
  if (mechanics.includes(topic)) button.dataset.studyGuideSection = topic === 'spell-card' ? 'spells' : topic;
  button.getAttribute = name => name === 'aria-controls' ? target : null;
  button.topicParent = { hidden: category === 'mechanics' };
  button.closest = selector => selector === 'li' ? button.topicParent : get(`study-guide-${category}-panel`);
}
for (const [, id, topic] of contextualLinks) {
  const link = get(id);
  link.dataset = { studyGuideOpenTopic: topic };
}
vm.runInNewContext(readFileSync(resolve(__dirname, '../public/study-guide.js'), 'utf8').replace("import { renderSpellCardGuide } from './spell-card-guide.js';", readFileSync(resolve(__dirname, '../public/spell-card-guide.js'), 'utf8').replaceAll('export function', 'function')), { document });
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

// Shared card topic is complete, read-only and follows the spells visibility.
const contentSource = readFileSync(resolve(__dirname, '../public/spell-card-guide.js'), 'utf8');
const contentHtml = JSON.parse(contentSource.match(/const spellCardGuideHtml = (.*);/)[1]);
assert.equal((contentHtml.match(/<details>/g) || []).length, 13);
assert.equal((contentHtml.match(/<summary>/g) || []).length, 13);
assert.doesNotMatch(contentHtml, /<details open|<script|<input|<button/);
for (const phrase of ['Spell Level', 'Schools of Magic', 'Spell Attack', 'Saving Throw', 'Spellcasting Focus', '100 GP', '1 000 GP', '10 minut', '8 + bonus zdatnosti', 'SO 12', 'Thaumaturgy', 'Goodberry', 'Identify', 'Awaken']) assert.ok(contentHtml.includes(phrase), phrase);
document.dispatchEvent({type:'study-guide-section-visibility', detail:[{section_id:'spells',is_visible:true}]});
const helpOpener = { focus() { focused = this; } };
document.dispatchEvent({type:'spell-card-guide-open',detail:{opener:helpOpener}});
assert.equal(get('study-guide-mechanic-spell-card').hidden, false);
assert.equal(get('study-guide-overview').hidden, true);
assert.equal(get('study-guide-spell-card-content').innerHTML, contentHtml);
click('study-guide-close');
assert.equal(focused, helpOpener);
get('study-guide-spell-card-content').innerHTML = 'previous expanded content';
document.dispatchEvent({type:'spell-card-guide-open',detail:{opener:helpOpener}});
assert.equal(get('study-guide-spell-card-content').innerHTML, contentHtml);
click('study-guide-close');
document.dispatchEvent({type:'study-guide-section-visibility',detail:[]});
document.dispatchEvent({type:'spell-card-guide-open',detail:{opener:helpOpener}});
assert.equal(get('study-guide').open, false);

console.log('PASS: default Levels, original topics and visibility, contextual spell help, keyboard navigation, focus restoration and DOM isolation');
