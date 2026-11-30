# EXPERTISE-01 — datový základ (připraveno, nenasazeno)

## Současný tok

- Historická migrace `20261113120000_character_skill_proficiencies.sql` přidala jediný JSONB sloupec s NOT NULL, výchozím `{}` a kontrolou 18 známých klíčů s boolean hodnotami.
- Aktuální RPC definice jsou v `20261117100000_spell_slot_state.sql`. `player_character` čte přes `require_session(..., 'player')` a vazbu `user_characters`. `player_update_character` přijímá právě jedno pole a nahrazuje celý objekt zdatností. Stejnou vazbou autorizuje UPDATE. `leader_character` čte s rolí leader; zápis pro leader neexistuje. Session a grants se nemění.
- `public/characters.js`: `loadCharacter`, `updateCharacterField` přenášejí JSON bez konverze. `public/character.js`: `skillProficiencies` zachová pouze `=== true`, editor sestaví celý objekt booleanů a ukládá jej přes RPC. `public/character-rules.js`: `skillValues` čte pouze `=== true`. Studijní panel a náhled Vedoucího sdílejí renderer/výpočty; nemají vlastní nový formát.
- Boolean fixture obsahují `character-skills.cjs`, `character-page.cjs`, `game-layout-recovery.cjs` a historické SQL testy subras/kouzel/slotů. Historické testy se nadále spouštějí pro vlastní historický stav; nový SQL test na ně navazuje a teprve poté aplikuje novou migraci.

## Migrace a protokol

`20261126120000_skill_expertise_states.sql` v jedné transakci uzamkne tabulku, ověří starou validaci a při neočekávaném stavu přeruší celou operaci. Odstraní starý CHECK, převede true→1 a false→0, zachová chybějící klíče a `{}`, nahradí validátor a obnoví CHECK. Nemění žádný další sloupec. Nový validátor povoluje jen JSON objekt se stejnými 18 klíči a číselnými hodnotami 0/1/2 (číselně ekvivalentní 1.0 je totéž JSONB číslo jako 1); SQL NULL odmítá NOT NULL/CHECK. Nevzniká žádná hodnota 2 převodem.

Nová čtyřparametrová varianta `player_update_character` vyžaduje pro dovednosti `p_skill_format: 'states-v1'`. Nemá default parametru. Tříparametrové RPC deleguje bez markeru: ostatní pole fungují dál, všechny zápisy dovedností včetně prázdného objektu se odmítnou. Nový klient tedy volá stejné RPC jméno s explicitním čtvrtým argumentem. Nová varianta zachovává původní session, vlastnictví, jedno-položkový patch i všechny ostatní kontroly. Má stejné execute grants jako původní RPC; validátor nadále nemá veřejné execute oprávnění.

Marker je rozlišení protokolu, nikoliv oprávnění. Oprávněný nový klient smí záměrně odeslat `{}` nebo změnit 2 na 1/0. Neřeší se konflikty dvou kompatibilních klientů; stávající chování je poslední zápis celého objektu vyhrává.

## Rizika a pořadí nasazení

Samotnou migraci nyní NENASAZOVAT. Starý klient čísla zobrazí jako nezdatné a jeho normalizace by všechna čísla odstranila. Odmítnutí booleanů samo nestačí, protože starý klient může odeslat `{}`. Verzovaný protokol odmítá i tuto cestu.

1. EXPERTISE-02/03 musí dokončit společné čtení starých booleanů i nových čísel, zachování stavu 2 v editoru a normalizaci, výpočty, UI obou pohledů a zápis s markerem. Ověřit také read-only náhledy, chybové hlášení starého klienta a obnovení stránky po aktualizaci. Do staré DB nesmí nový klient předčasně posílat číselný formát.
2. Připravit kompatibilní frontend k vydání, zablokovat editaci dovedností po dobu přechodu a pořídit schválenou zálohu. Spustit předkontrolu a uchovat původní objekty pro přesné srovnání.
3. V koordinovaném okně aplikovat migraci a vydat klient se zapnutým novým protokolem. Obnovit PostgREST schema cache (migrace posílá NOTIFY), vynutit nové načtení klienta. Staré otevřené stránky mají při pokusu o zápis dovedností dostat chybu; ostatní údaje mohou dál ukládat.
4. Provést následné kontroly včetně přesné rovnosti převodu vůči záloze a oprávnění přes reálné RPC. Rollback nesmí prostě převést 2 na boolean; vyžaduje samostatné rozhodnutí a zálohu.

## Kontrolní SQL (pouze čtení)

Před migrací — očekává se nula neplatných řádků:

```sql
SELECT id, skill_proficiencies FROM public.characters
WHERE app_private.valid_skill_proficiencies(skill_proficiencies) IS NOT TRUE;
SELECT count(*) AS characters, count(*) FILTER (WHERE skill_proficiencies = '{}') AS empty
FROM public.characters;
SELECT e.key, e.value, count(*) FROM public.characters c
CROSS JOIN LATERAL jsonb_each(c.skill_proficiencies) e GROUP BY e.key, e.value;
```

Po migraci — první dotaz nula řádků; bezprostředně po převodu počet Expertise nula. Počty klíčů a hodnot 1/0 musí odpovídat dřívějším true/false; počty postav a prázdných objektů se nezmění:

```sql
SELECT id FROM public.characters
WHERE app_private.valid_skill_proficiencies(skill_proficiencies) IS NOT TRUE;
SELECT count(*) AS expertise_entries FROM public.characters c
CROSS JOIN LATERAL jsonb_each(c.skill_proficiencies) e WHERE e.value = '2'::jsonb;
SELECT e.key, e.value, count(*) FROM public.characters c
CROSS JOIN LATERAL jsonb_each(c.skill_proficiencies) e GROUP BY e.key, e.value;
```

Přesnou kontrolu všech ostatních polí a konverze každé postavy proti snapshotu obsahuje `tests/skill-expertise-migration.sql`. SQL testy jsou připravené pro již dostupnou prázdnou izolovanou databázi, nikdy pro produkci. Obsahují prázdný objekt, jednu zdatnost z předchozí fixture, true/false, všech 18 klíčů, validní/nevalidní stavy, persistenci, čtení hráčem a Vedoucím a odmítnutí cizí/leader/neplatné session i starého zápisu. Neověřují produkční session kryptografii: používají existující deterministickou session fixture.

SQL migrace ani SQL testy nebyly spuštěny: izolovaná testovací DB není poskytnuta a tento ticket zakazuje její vytvoření. Ověření skutečného PostgreSQL běhu, PostgREST rozlišení overloadů a přístupu pod skutečnými DB rolemi zůstává před nasazením nutné. Živá DB nebyla změněna.

Dostupné automatické regrese prošly: `character-skills.cjs`, `character-page.cjs`, `study-guide.cjs`, `characters.cjs`, `player-character.cjs`, `session-guards.cjs`, `spell-slots.cjs`. Tyto výsledky ověřují stávající klientský tok, nikoli nové SQL. `git diff --check` prošel; nové neindexované soubory byly navíc samostatně zkontrolovány na koncové mezery. Browserové testy vyžadující nedostupný Playwright se nespouštěly. Nebyla instalována závislost ani vytvořeno prostředí; bez commitu, push či deploymentu.
