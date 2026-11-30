# EXPERTISE-03 — ovládání a persistence

Tlačítko dovednosti v editačním režimu průkazu cykluje 0 → 1 → 2 → 0. Symboly ○/●/●● a přístupný název popisují aktuální stav. Používá nativní button (myš, dotyk, Enter/mezerník), minimální plochu 32 × 32 px a zachovává fokus při překreslení. Minimální legenda je přímo u nadpisu dovedností. Mimo editaci a v náhledu Vedoucího se vykresluje span bez handleru. Studijní panel používá stejný symbol i společný výpočet, bez editace. Viditelnost sekcí se nemění.

Autosave zachovává stávající frontu: při probíhajícím požadavku se mění požadovaný lokální objekt; odpověď staršího požadavku nepřepíše novější volbu a fronta odešle poslední objekt. Převádí se pouze platné hodnoty známých dovedností a zachovávají se všechny přítomné klíče i stavy 0. Neplatný nebo neočekávaný objekt nelze upravovat. Načtení nezapisuje. Při chybě zůstává změna lokálně, je viditelná chyba a tlačítko opakování; úspěch se hlásí až po potvrzení serveru.

## Nasazovací pojistka

Nové RPC se aktivuje pouze explicitním `SKILL_STATES_RPC_ENABLED = true` v lokální konfiguraci klienta. V příkladu konfigurace je false; chybějící hodnota také znamená false. V tomto režimu jsou dovednosti pouze ke čtení, bez pokusů o číselný zápis. Přepínač se nesmí zapnout před migrací EXPERTISE-01 a ověřením její dostupnosti. Není to automatická detekce serveru ani bezpečnostní oprávnění. Pokud je konfigurace chybná a RPC chybí, požadavek skončí viditelnou chybou bez fallbacku a nic se neuloží.

Po zapnutí klient posílá `player_update_character` s `p_session_token`, `p_character_id`, `p_patch: {skill_proficiencies: {...}}` a `p_skill_format: 'states-v1'`. Autorizační ochrany jsou na serveru. Starý tříparametrový protokol se pro tyto zápisy nepoužívá. Změna ostatních polí nadále používá původní samostatné patche. Žádná migrace nebyla v tomto ticketu spuštěna a konfigurace živého klienta nebyla změněna.

## Ověření a omezení

Prošly dostupné Node regrese: character-page, character-skills, characters, player-character, study-guide, spell-slots, character-sections a dice-leader. Test průkazu pokrývá dva celé cykly, okamžité bonusy +3/+5/+7, marker a payload, zachování jiné Expertise, boolean načtení, nulový zápis při načtení, neplatná data, vypnutý protokol, chybu RPC bez fallbacku, retry, souběžná kliknutí do více dovedností a read-only Vedoucího. Test panelu spouští jeho skutečný renderer s mock DOM a ověřuje symboly i výsledky A–E. `git diff --check` prošel.

Neprovedeno: skutečná persistence v Supabase, PostgreSQL/PostgREST integrační scénáře, reálná klávesnice/dotyk a vizuální kontrola mobilního přetékání v prohlížeči. Nativní ovládání a CSS jsou připravené; jejich praktické ověření a zapnutí konfigurace patří do koordinovaného nasazení. Neinstalovaly se závislosti ani nové prostředí. Bez commitu, push a deploymentu. Rozpracované soubory EXPERTISE-01/02 jsou zachované; dokumenty těchto etap popisují jejich tehdejší stav, tento dokument doplňuje nynější stav.
