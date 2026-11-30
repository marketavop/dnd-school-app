# EXPERTISE-02 — výpočty a přechod klienta

Společná funkce `skillState` v `public/character-rules.js` čte true jako 1, false/0/chybějící jako 0 a čísla 1/2 jako příslušný stav. Neznámé klíče, pole, null, řetězce, zlomky a ostatní hodnoty nedávají zdatnost. Normalizace je pouze pro čtení: uložený objekt se nemění. `skillValues` počítá modifikátor + bonus zdatnosti × stav a zachovává boolean `proficient` pro existující renderery. Výpočty záchran, vlastností a bonusu zdatnosti se nemění.

Studentský průkaz i Studijní panel již importují stejný `skillValues`. Panel proto nepotřebuje úpravu produkčního souboru. Dosavadní symbol zdatnosti nadále nerozlišuje Kvalifikaci; vizuální rozlišení patří do EXPERTISE-03.

## Bezpečnost zápisu

Průkaz zachovává původní objekt v lokálním stavu včetně explicitních false. Dvoustavový editor funguje pouze pro známé klíče s boolean hodnotami (nebo chybějící objekt). U číselného, smíšeného nebo neplatného objektu jsou dovednosti jen pro čtení, s vysvětlující zprávou. Guard je i v toggle a persist; retry jej neobejde. Načtení nikdy neprovádí konverzní zápis. Ostatní údaje se ukládají samostatnými jedno-položkovými patchi.

Tento ticket nezavádí číselný zápis. Boolean editor dál používá starou tříparametrovou variantu RPC. Po migraci EXPERTISE-01 ji server pro dovednosti odmítne, včetně `{}`. Klient nezjišťuje verzi serveru podle hodnot objektu, neodesílá marker states-v1 a při zamítnutí nezkouší fallback. U prázdného objektu totiž nelze z dat poznat starý a nový backend. Stará stránka tak může zobrazit chybu uložení, ale její zápis nezmění nová data.

EXPERTISE-03 musí připravit číselnou serializaci zachovávající 2, nové ovládání a explicitní výběr protokolu podle koordinovaného nasazení (nikoli heuristiky prázdného objektu). Pro novou variantu `player_update_character` musí poslat `p_skill_format: 'states-v1'` a nesmí downgradeovat při chybě. Podpora čtení obou formátů z EXPERTISE-02 sama o sobě není důvod nasadit migraci. Do dokončení EXPERTISE-03 je numerická editace záměrně nedostupná. Konflikty současných kompatibilních editorů nad celým objektem zůstávají samostatným rizikem stávajícího modelu.

## Ověření

Nezávislá očekávání A–E pro stavy 0/1/2: A 3/5/7; B 3/6/9; C −1/1/3; D 0/2/4; E 5/11/17. Test je provádí pro všech 18 dovedností podle nezávislé mapy vlastností. Dále ověřuje boolean kompatibilitu, neplatné hodnoty, prázdný objekt, izolaci ostatních dovedností a záchran, přepočet úrovně/vlastnosti a neměnnost dat. Skutečný renderer panelu je spuštěn s mock DOM a společnými výpočty; průkaz je ověřen existující stránkovou testovací infrastrukturou. Test průkazu ověřuje nulový počet zápisů při načtení i retry pro číselné a neplatné objekty.

SQL, skutečný PostgREST a prohlížečové scénáře nejsou v tomto ticketu provedené. Nevzniká nové prostředí ani závislost. Migrace EXPERTISE-01 a její testy zůstávají připravené a nenasazené. Studijní příručka v tomto ticketu zůstává obsahově beze změny.

Prošly `character-skills.cjs` (včetně A–E a rendereru panelu), `character-page.cjs`, `study-guide.cjs`, `player-character.cjs`, `characters.cjs` a `spell-slots.cjs`. `git diff --check` prošel. Bez migrace živé DB, commitu, push nebo deploymentu.
