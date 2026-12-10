# PROJECT BRIEF --- Webová aplikace pro dětské D&D

**Verze:** 1.1.29
**Stav dokumentu:** aktualizovaný scope a přijatá rozhodnutí pro MVP\
**Pravidlový základ:** D&D 5e (2014)\
**Cílová skupina:** přibližně 10 uživatelů\
**Deadline první hratelné verze:** přibližně 20 dní od zahájení vývoje

### Změny ve verzi 1.1.29

- sjednocen aktuální stav produktu, dokončených ticketů, implementace a backlogu podle akceptovaného DOC-AUDIT-01; doplněny pravidlové zdroje a způsob spolupráce,
- upřesněny Inventář, Studijní příručka, kouzelné pozice, pravítko, rozsah MVP a historická roadmapa; úplné ověření kouzelnických tabulek a korekcí zůstává backlogem.

### Změny ve verzi 1.1.28

- ABILITY-01 až ABILITY-05 jsou nasazené v produkci a akceptované; integrovaná manuální UAT skončila 52/52 PASS,
- ABILITY-UX-01 je dokončené a uživatelsky akceptované: ve Studijním panelu se schopnosti s počítadlem zobrazují první, se zachováním vzájemného pořadí obou skupin a původních indexů pro zápisy; pořadí uložených dat, Studentského průkazu a Nezapomeň! se nemění.

### Změny ve verzi 1.1.27 (historické)

- schváleno rozšíření Schopností DEC-ABILITY-01 až DEC-ABILITY-10: univerzální počítadlo, oddělená připomínka, odvozený přehled Nezapomeň!, rozsah editace, hranice ovládání, zachování spotřeby při změně maxima, serializace zápisů, ochrana rozepsaných změn a limity,
- (historický záznam) rozšíření `features-v1` nad `characters.features` bylo plánované; jeho dokončení a nasazení jsou popsány ve v1.1.29 a §35,
- roadmapa rozšíření Schopností obsahuje ABILITY-01 až ABILITY-05 a související dokumentační a checkpoint tickety (historický záznam; dokončení viz v1.1.29 a §35).

### Změny ve verzi 1.1.26 (historické)

- dokončeny EXPERTISE-01/02/03, EXPERTISE-ACTIVATION-01, SKILL-COUNT-01, GUIDE-SKILL-01 včetně oprav GUIDE-SKILL-01-FIX-01/02 a GUIDE-SKILL-02 včetně GUIDE-SKILL-02-FIX-01,
- dovednosti používají třístavový model, počítadlo zdatností a kontextovou výukovou nápovědu; akceptace EXPERTISE proběhla 18/18 PASS, SKILL-COUNT-01 byl manuálně ověřen, retesty FIX-02 6/6 a FIX-01 9/9 PASS,
- aktualizována persistence `skill_proficiencies`, obsah Studijní příručky a tehdejší stav roadmapy; otevřený backlog z této historické verze byl následně uzavřen nebo aktualizován (viz §35).

### Změny ve verzi 1.1.25 (historické)

- GUIDE-01, GUIDE-02A a GUIDE-02B jsou dokončené a akceptované: Studijní příručka má kategorie Úrovně, obecný obsah první úrovně a rozbalitelné schopnosti první úrovně u Barbara, Bojovníka, Mnicha a Tuláka; proběhly rozšířené strukturální a obsahové regresní testy a obsahové opravy těchto povolání,
- AUDIT-01 a ANALYSIS-01 nepotvrdily chyby v kontrolovaných základních herních výpočtech, audit pravidlového obsahu však nebyl úplný; Expertise tehdy současná implementace nepodporovala a Studentský průkaz i Studijní panel používaly společnou výpočetní logiku dovedností,
- schválené rozšíření dovedností bylo tehdy plánované s prioritou **Důležité**; backlog EXPERTISE/SKILL-COUNT/GUIDE-SKILL/RULES-TEST byl následně aktualizován verzí 1.1.26.

### Změny ve verzi 1.1.24 (historické)

- Studijní panel hráče se otevírá jako pravý překryv nad mapou; mapa nemění rozměry ani kameru a po zavření je znovu plně viditelná,
- strukturovaný Inventář byl tehdy implementovaný a živě akceptovaný ve větvi `feature/structured-inventory`; pozdější merge do `main` a produkční stav jsou uvedeny v1.1.29 a §19.

### Změny ve verzi 1.1.23 (historické)

- po první ostré hře se strukturovaný Inventář přesouvá z **Budoucnosti – vzdálené** do priority **Důležité**; jde o schválené, zatím neimplementované rozšíření mimo původní MVP,
- každý předmět bude samostatný záznam s názvem, typem z devíti kategorií, množstvím, případnou cenou v GP, označením Neprodejné a nepovinnou poznámkou,
- hráč bude předměty spravovat v Studentském průkazu i Studijním panelu nad stejnými daty, Vedoucí zůstává read-only a operace musí být serverově autorizované,
- textové pole `inventory` je pouze testovací historický základ; jeho řízené odstranění nevyžaduje migraci a Markdown se na strukturované položky nevztahuje.

Poznámka: záznamy verzí 1.1.23–1.1.28 výše popisují stav a rozhodnutí tehdejší
verze. Pozdější změny jsou shrnuté v novějších položkách changelogu a v
aktuálních §§7–40; historická tvrzení jako „zatím neimplementované“ se
nepoužívají jako současný stav.

### Změny ve verzi 1.1.22 (historické)

- Spell sloty jsou implementované: SLOT-01 výpočet podle D&D 5e (2014), SLOT-02 persistence v `characters.spell_slot_state` přes existující autorizovaná RPC, SLOT-03 Studentský průkaz a SLOT-04 Studijní panel,
- manuální čerpání a obnova slotů v obou pohledech sdílejí stav; funkčnost byla ručně ověřena,
- záložka Kouzla používá přehled po úrovních s klikacími diamanty slotů, nastavením počtu a hromadnou obnovou, ručním seznamem kouzel, náhledem poznámek a kompaktními akcemi,
- Studijní panel zobrazuje kompaktní seznam kouzel po úrovních; správa seznamu a celkového počtu slotů zůstává ve Studentském průkazu,
- UI používá angličtinu s českým překladem v závorkách; SLOT-05 má kontextovou nápovědu, ale úplná pravidlová nápověda ve Studijní příručce a její propojení ještě vyžadují akceptaci,
- katalog kouzel, filtrování a úplné herní karty zůstávají **Později**; SQL integrační kontrakt přes `psql` nebyl doložen, ručně ověřeno bylo nasazení migrace a praktické fungování uloženého stavu.

### Změny ve verzi 1.1.21 (historické)

- Spell sloty se přesouvají z priority **Později** do **Důležité**; mají přednost před katalogem kouzel, nejsou podmínkou MVP,
- maximum slotů se má automaticky odvozovat z povolání a úrovně podle D&D 5e (2014) s ruční korekcí; při změně povolání nebo úrovně se korekce ruší,
- dítě sloty ručně čerpá a obnovuje včetně tlačítka „Obnovit všechny pozice“; při level-upu se zachová počet spotřebovaných pozic,
- Studentský průkaz a Studijní panel mají používat společný stav v Supabase; bez automatického sesílání a systému odpočinků. Jde o schválený návrh, nikoli potvrzenou implementaci.

### Změny ve verzi 1.1.20 (historické)

- schváleno rozšíření ruční evidence kouzel o společný katalog D&D 5e (2014), doporučení podle povolání a úrovně a úplné herní karty s prioritou **Později**,
- dítě si kouzla vybírá podle pokynů PJ a může zobrazit i kouzla mimo doporučení; pravidlové údaje budou pouze ke čtení a vlastní poznámka editovatelná,
- stručný účinek a mechaniky budou součástí budoucí záložky Kouzla Studentského průkazu a Studijní panel nabídne rychlý přístup během hry,
- statický katalog a persistence výběrů a poznámek v Supabase jsou schválený návrh, nikoli potvrzená implementace; ruční evidence kouzel v MVP zůstává zachována.

### Změny ve verzi 1.1.19

- GUI Vedoucího ve větvi `feature/leader-gui` má dokončené kompaktní sekce **Hráči**, **Mapy** a **NPC** ve schváleném stylu Academia Magna Illistrass; změny nemění role, navigaci, herní logiku, databázi ani priority MVP,
- sekce **Hráči** používá na široké obrazovce dvousloupcové rozložení: vlevo kompaktní seznam postav a vpravo read-only Studentský průkaz; vybraná postava má zřetelné zvýraznění a na úzké obrazovce se seznam přirozeně přesune nad průkaz,
- Vedoucí u každé hráčské postavy vidí jméno a sekundárně username vlastníka; stejné označení je v panelu Scéna. Username poskytuje pouze backendově autorizovaná cesta Vedoucího, ne hráčské rozhraní; účet s více postavami proto zobrazuje stejný username u každé své postavy,
- společné přepínače viditelnosti průkazu jsou přístupné kompaktní kapsle s výraznými stavy zapnuto/vypnuto; ukládání, načítání i výchozí hodnoty zůstávají beze změny,
- read-only náhled průkazu Vedoucího měří skutečnou výšku vloženého obsahu po načtení, změně postavy i změně záložky. Průkaz se posouvá hlavním scrollbarem stránky bez samovolného růstu iframe; nevyplněné hodnoty zůstávají označené pomlčkou a dvojjazyčné popisky Vlastností se zalamují uvnitř karet,
- knihovna **Mapy** používá kompaktní řádky s autorizovanými náhledy, lazy loadingem a placeholderem při skutečné chybě obrázku. Aktivní mapa má jemné zlaté zvýraznění; formulář Nová mapa je vzhledově sjednocený s formulářem NPC,
- sekce **NPC** používá jednotné portréty, placeholder s iniciálou bez obrázku, výchozím způsobem sbalený formulář Nové NPC a kompaktní ovládání. Po úspěšném vytvoření se formulář vyčistí a sbalí; při chybě zůstane otevřený s vyplněnými údaji,
- akce v Mapách a NPC mají jednotnou významovou hierarchii: Nahrát/Změnit obrázek, Připravit, Vytvořit a Přidat jsou primární; Odstranit obrázek, Aktivovat, Obnovit seznam a Zrušit sekundární; Smazat mapu a Smazat NPC jsou destruktivní. Hierarchie je viditelná i bez hoveru a funguje ve světlém i tmavém režimu.

### Změny ve verzi 1.1.18

- Pravítko se přesouvá z priority **Později** do MVP. Zůstává omezené na lokální měření po polích; dotykové ovládání přes pointer události je součástí požadavku pro mobily a tablety.

- první obsahová sada Studijní příručky obsahuje 33 hlavních témat: 8 ras, 12 povolání a 13 zázemí; rozšířená Mechanika a Úrovně jsou samostatné,
- příručka používá kompaktní přehled kategorií, krátké dětské kartičky a rozbalitelné podrobnosti,
- UI a výpočty 18 Dovedností byly mergnuty do `main`; dřívější pracovní větev již není aktuálním stavem implementace,
- další vysvětlení nad dokončený obsah se řídí §14 a backlogem §35.

- merge `591f35d` na `main` dokončil Schopnosti (Features) jako rozbalovací sekci pod Vlastnostmi: název + poznámka, CRUD, persistence a read-only přístup Vedoucího,
- společná řízená viditelnost je dostupná v GUI Vedoucího, Studentském průkazu a Studijním panelu; ukládá se v Supabase a změny se načítají po obnovení, realtime viditelnosti zůstává **Později**,
- mobilní UX používá kompaktní Úroveň/XP/HP/AC v rozložení 2 × 2 a Vlastnosti ve 2 sloupcích × 3 řadách; desktopové rozložení se nemění,
- databázový základ Dovedností obsahuje `skill_proficiencies`, validaci a autorizované RPC; SQL integrační testy nejsou prezentovány jako úspěšné,
- merge zahrnuje bezpečnostní opravy přístupu k postavám a portrétům.

### Změny ve verzi 1.1.14

- ruční zpřístupňování mechanických částí funguje v GUI Vedoucího, Studentském průkazu a Studijním panelu,
- nastavení je společné pro všechny postavy a ukládá se do Supabase; změna se hráčům projeví po obnovení stránky,
- automatická realtime synchronizace viditelnosti se odkládá do **Později**, protože současné realtime kanály nemají potřebná oprávnění a okamžitá synchronizace není pro první použití nezbytná,
- ostatní schválená pravidla viditelnosti zůstávají zachována.

### Změny ve verzi 1.1.13

- potvrzen výběr rasy existujícím dropdownem ve Studentském průkazu; svět Vypravěče nabízí osm ras bez drakorozeného, bez změny pravidel D&D 5e (2014) a bez automatických rasových bonusů,
- koncept Doplňujícího infa upřesněn jako **Studijní příručka**, dostupná pouze z `character.html` existující informační ikonou,
- schváleno responzivní modální zobrazení s přehledem témat a detailem tématu; na mobilu přes celou obrazovku,
- prvním MVP obsahem byly informace o osmi rasách ve struktuře **Kdo je to? / V čem vyniká? / Rasové vlastnosti / Příklad**; texty jsou vedeny odděleně od briefu,
- ruční zpřístupňování mechanických částí podle verze 1.1.12 zůstává v prioritě **Důležité**; nejde o odemykání obsahu příručky.

### Změny ve verzi 1.1.12

- schváleno společné ruční zpřístupňování dalších mechanických částí Studentského průkazu Vedoucím; jde o budoucí funkci s prioritou **Důležité**, nikoliv povinné MVP,
- základ průkazu, Inventář a Studentský sešit zůstávají vždy viditelné; při zavedení systému zůstanou viditelné také stávající Vlastnosti a záchranné hody, nové volitelné části budou výchozím způsobem skryté,
- společné nastavení bude uložené v Supabase a synchronizované přes realtime; skrytí nemaže data ani nenarušuje výpočty a implementace nesmí předběhnout dokončení serverové autorizace Studentského průkazu,
- pro mapy byl produktově upřesněn návrh **Pravítka** s prioritou **Později**; nejde o rozšíření MVP,
- pravítko umožní hráči i Vedoucímu libovolně měřit vzdálenost mezi dvěma poli čtvercové mřížky, kde **1 pole = 5 ft**,
- začátek a konec měření se přichytávají ke středům polí; diagonální kroky se počítají stejně jako přímé podle jednoduchého pravidla D&D 5e (2014),
- během tažení se zobrazuje čára a vzdálenost ve ft; po uvolnění tlačítka myši obojí okamžitě zmizí a zapnutý režim pravítka zůstává aktivní,
- měření bude čistě lokální, bez persistence, realtime synchronizace, automatické kontroly dosahu nebo omezování pohybu tokenů.

### Změny ve verzi 1.1.11

- vizuální podoba záložky **Průkaz** ve `character.html` byla produktově schválena; další redesign je uzavřen, povoleny jsou konkrétní opravy čitelnosti, responzivity a funkčních chyb,
- pro všechny tři záložky **Průkaz / Inventář / Sešit** je schválen společný vizuální jazyk: světlé okolí stránky, pergamenová čtecí plocha a tmavomodrý podklad se starozlatým rámem; Inventář a Sešit si zachovávají své odlišné vnitřní uspořádání,
- pro titulky byl zvolen **Cormorant Garamond**; dekorace mají podporovat charakter královské fantasy akademie, nikoli překrývat obsah,
- názvy základních D&D mechanik na průkazu se uvádějí česky s anglickými termíny podle D&D 5e (2014), aby se děti učily běžnou terminologii,
- atributové karty používají rozpoznávací ikony, kruhové hodnoty a dvojjazyčné popisky modifikátoru a záchranného hodu; popisky jsou nad čísly a obě skupiny odděluje jemná zlatá linka,
- otevřená drobná UX kontrola: ověřit dostatek místa pro dvojjazyčné popisky bez osamocených dvojteček a bez přetečení; případné rozšíření desktopového kontejneru je podmíněno vizuální akceptací,
- před uzavřením `feature/character-visual-style` je nutná poslední vizuální, funkční a Git kontrola; samotný commit ani merge nejsou tímto dokumentem potvrzené.

### Změny ve verzi 1.1.10

- schválený hlavní vizuální směr je **královská fantasy akademie**; akademický atlas zůstává doplňkovou inspirací,
- dokončena stylizace loginu a homepage hráče i Vedoucího; tyto obrazovky prošly vizuální a funkční akceptací,
- zachována navigace, dvě klikací karty hráče a čtyři klikací karty Vedoucího,
- vizuální sjednocení Studentského průkazu i okolního UI herní obrazovky pokračovalo v pozdějších etapách; aktuální stav a hranice akceptace jsou popsány v §39.

### Změny ve verzi 1.1.9

- dokončen režim **Mapa / Obrázek** pro aktivní scénu,
- `map` je běžná mapa s mřížkou a tokeny; `image` je obrázek bez mřížky a tokenů,
- Vedoucí nastavuje režim v přípravě map,
- oba režimy používají existující knihovnu map a přepínání aktivní mapy,
- režim Obrázek zachovává lokální zoom a posouvání; tokeny se pouze skryjí a jejich interakce se zablokují,
- uložené pozice tokenů ani viditelnost NPC se při přepnutí režimu nemění; při návratu na mapu se původní tokeny obnoví,
- přepnutí režimu se synchronizuje klientům přes existující realtime,
- funkce prošla automatickými testy a osmi akceptačními scénáři se skutečným Supabase a dvěma klienty.

### Změny ve verzi 1.1.8

- reorganizace Vedoucího je implementovaná a ověřená se skutečným Supabase a dvěma klienty,
- homepage Vedoucího má sekce Domů, Hráči, Mapy a NPC s konzistentní navigací,
- globální správa definic NPC je na homepage; herní obrazovka slouží vedení aktivní scény,
- Scéna a Kostky používají vzájemně výlučné pravé panely; Scéna obsahuje hráče a NPC na aktivní mapě,
- nová umístění NPC vznikají v databázi přímo jako skrytá a skrytá NPC se neposílají hráčům,
- kompletní vizuální redesign zůstává vyhrazen závěrečné fázi MVP,
- serverová autorizace Studentského průkazu byla tehdy otevřená; později byla implementována autorizovanými RPC. Aktuální stav testů konkrétních SQL bezpečnostních regresí není tímto historickým záznamem potvrzen.

### Změny ve verzi 1.1.7

- ruční zoom a pan mapy jsou po implementaci a živém ověření součástí aktuálního MVP; kamera každého uživatele zůstává čistě lokální,
- zoom/pan se nepersistuje ani nesynchronizuje a nesmí měnit mapové souřadnice, grid, token positions ani realtime herní stav,
- player přístup k Studentskému průkazu musí být serverově autorizovaný platnou session a vlastnictvím postavy; `character_id` v URL je navigační údaj, nikoli autorizační důkaz,
- hráč smí číst a měnit pouze své postavy; přímý pokus o čtení nebo změnu cizí postavy musí být odmítnut i mimo UI,
- nejbližší priorita po mapách/NPC je zabezpečit player cestu deníku a až poté doplňovat další chybějící části deníku.

### Změny ve verzi 1.1.6

- změněn produktový model NPC na základě reálné potřeby Vedoucího při přípravě hry,
- NPC nyní existuje jednou v jednoduchém globálním seznamu a může být přidáno na libovolný počet map,
- oddělujeme **definici NPC** (jméno + volitelný obrázek) od **umístění NPC na mapě** (mapa, pozice, visible/hidden),
- `Přidat na mapu` vytváří pouze umístění; `Odebrat z mapy` maže pouze umístění a NPC zůstává v seznamu,
- `Smazat NPC` je samostatná destruktivní akce nad globálním seznamem a musí být v UI jasně odlišena od odebrání z mapy,
- stejné NPC se v MVP nezadává opakovaně pro každou mapu; tím naplňujeme pravidlo „jednu informaci zadáváme pokud možno pouze jednou“,
- hidden NPC zůstává součástí MVP; hráči hidden umístění nesmí dostávat jako spoiler data.

### Změny ve verzi 1.1.5

- Supabase je potvrzený backend pro aktuální MVP; už není veden pouze jako pracovní kandidát,
- upload map v MVP podporuje formáty PNG, JPEG a WebP,
- jedna nahrávaná mapa může mít maximálně 50 MB a maximální rozměry 6144 × 6144 px,
- aplikace v MVP mapy automaticky nezmenšuje, nepřevádí ani nekomprimuje; soubor mimo limity se odmítne,
- omezení velikosti a rozměrů chrání výkon klientů před příliš velkými AI generovanými mapami; automatické zpracování obrázků je Později.

### Změny ve verzi 1.1.4

- dokončena persistence současného custom loginu přes `sessionStorage`,
- chráněné stránky `index.html`, `character.html` a `game.html` po načtení nejdřív ověřují uloženou session přes `public.validate_session`,
- platná session přežije refresh bez nového zadání hesla; neplatná nebo expirovaná session se odstraní a uživatel se vrátí na login,
- přechodná síťová chyba sama o sobě uloženou session nemaže,
- explicitní logout čistí paměťový auth stav i `sessionStorage`,
- platnost nově vydávaných custom session tokenů byla prodloužena z 30 minut na 8 hodin,
- záchranné hody jsou zobrazené přímo v kartách vlastností,
- save proficiency se v aktuálním MVP automaticky odvozuje z `class_code`; pro saves nepřidáváme nové DB sloupce ani ruční checkboxy,
- výsledný bonus záchranného hodu je dopočítaný z modifikátoru vlastnosti a proficiency bonusu podle levelu,
- proficiency u záchranného hodu je v read-only UI označena malou plnou tečkou `●`.

### Změny ve verzi 1.1.3

- zpřesněna informační architektura hráčského `game.html`,
- ve viditelném UI již nepoužíváme označení „deník“; používáme `Studentský průkaz` a `Studijní panel`,
- jméno postavy v horní liště slouží jako ovladač Studijního panelu,
- kostky mají samostatný ovladač s ikonou kostky vedle jména postavy,
- Studijní panel a panel Kostky používají stejný pravý prostor a jsou vzájemně výlučné,
- Studijní panel obsahuje záložky `Přehled` a `Vlastnosti`,
- panel Kostky obsahuje kostky, poslední hod a společný realtime roll log,
- každý záznam roll logu obsahuje jméno postavy, typ kostky a výsledek,
- spodní herní lišta s kostkami se nepoužívá.

### Změny ve verzi 1.1.2

- globální vizuální směr aplikace je **akademický atlas / školní registr magické akademie**,
- schválený návrh akademie „Academia Magna Illistrass“ slouží jako vizuální reference pro barevnost, typografický charakter, rámečky, dělení panelů a heraldické akcenty,
- styl se aplikuje postupně: nejdřív `character.html`, potom `index.html`, nakonec okolní UI `game.html`,
- samotný map-space a mapová logika se kvůli vizuálnímu sjednocení nemění,
- zachován scope guard: atmosféra ano, těžké textury, ornamentální přeplácanost a nové frameworky ne.

------------------------------------------------------------------------

## 1. Vize projektu

Vytváříme jednoduchou webovou aplikaci pro online hraní D&D 5e 2014 s
dětmi v prostředí kouzelnické školy.

Nechceme vytvořit vlastní Roll20, Foundry ani univerzální VTT.
Existující nástroje jsou pro děti příliš složité: vyžadují znalost
rozhraní a často i znalost pravidel ještě před tím, než dítě začne
skutečně hrát.

Hlavní princip projektu:

> **Dítě nemá ovládat VTT. Má hrát D&D.**

Postava vzniká postupně během příběhu a výuky. Aplikace poskytuje místo
pro zapisování naučených mechanických informací, pomáhá s rutinní
matematikou a poskytuje jednoduchý společný herní prostor s mapou.

Aplikace nemá učit pravidla místo PJ a nemá hrát za dítě.

------------------------------------------------------------------------

## 2. Produktové principy

-   **PJ vede hru → dítě vede svou postavu → aplikace hlídá mechanickou
    rutinu.**
-   **Aplikace nabízí. PJ instruuje. Dítě provádí.**
-   **Dítě rozhoduje o postavě. Aplikace počítá rutinní matematiku. PJ
    vysvětluje proč.**
-   Strukturovat informaci neznamená automatizovat její pravidla.
-   Jednu informaci zadáváme pokud možno pouze jednou.
-   Neimplementujeme mechaniku jen proto, že existuje v D&D. Musí ji
    skutečně potřebovat naše kampaň.
-   Web je mechanická podpora online D&D. Papírový deník slouží primárně
    pro lore, školu, příběh a vlastní dlouhodobé zápisky. Webový Studentský
    sešit slouží pro pracovní poznámky potřebné při online hraní.
-   Na mapě optimalizujeme pro rychlé použití. V plném deníku pro správu
    a učení.
-   Jednoduché, dokončené a pochopitelné řešení má přednost před
    dokonalou architekturou.
-   Nová funkce je standardně „Později", dokud neprokážeme, že ji první
    hraní potřebuje.

------------------------------------------------------------------------

## 3. Kontext vývoje

Vývojářka je testerka/analytička se základy HTML, CSS, JavaScriptu, VS
Code a Gitu. Cílem není pouze nechat aplikaci vygenerovat AI, ale při
vývoji jí rozumět.

Počítáme konzervativně přibližně se 4 hodinami práce denně. Vyšší
dostupnost je rezerva, nikoliv důvod rozšiřovat scope.

Pracovní technický směr:

-   vanilla HTML/CSS/JavaScript,
-   Cloudflare pro web/deployment,
-   externí služba pro autentizaci, data a realtime,
-   backend pro autentizaci, data a realtime: Supabase,
-   Git pro zdrojový kód, nikoliv herní stav.

Technologický směr není nezměnitelný. Stack se nemá měnit bez
konkrétního problému, který změna řeší.

Realtime synchronizace je kritická technická část a musí být ověřena
velmi brzy.

### Codex

Codex používáme jako implementačního pomocníka, ne jako produktového
architekta.

Úkoly pro Codex mají být malé a testovatelné. Ticket má podle potřeby
obsahovat:

-   problém,
-   cíl,
-   rozsah,
-   co je mimo rozsah,
-   acceptance criteria,
-   co se nesmí měnit,
-   testovací scénáře.

První technický spike má ověřit: **dva klienti + jedna mapa + jeden
token + synchronizovaná změna pozice**.

------------------------------------------------------------------------

## 4. Role a účty

Existují přesně dvě role:

1.  **Hráč**
2.  **Vedoucí**

Vedoucí zahrnuje PJ i organizátora. Oba mají stejná oprávnění.

Třetí role nevznikne, dokud nebude existovat konkrétní problém, který
dvě role nedokážou vyřešit.

Účty dětí budou vytvořeny předem. MVP nemá self-registration.

Platí:

> **1 účet = 1 dítě. Jeden účet může mít více postav.**

Každá postava má vlastní deník a vlastní hráčský token.

Přesný způsob výběru aktivní postavy / přepínání mezi více postavami není
zatím uzavřen. Současný flow přes `character_id` zůstává do dalšího
produktového rozhodnutí beze změny.

`character_id` v URL slouží pouze k navigaci a výběru konkrétní postavy.
Nesmí fungovat jako autorizační důkaz.

Hráč může číst a upravovat pouze deníky svých postav. Každé chráněné čtení
a každý zápis player cesty musí serverově ověřit:

-   platnou `session_token`,
-   identitu přihlášeného hráče,
-   že požadovaná postava patří tomuto hráči.

Přímý request s cizím `character_id` musí být odmítnut i v případě, že uživatel
obejde běžné UI.

Vedoucí může číst deníky všech hráčských postav, ale v MVP je neupravuje.

### Přihlášení a session

Aktuální MVP používá stávající custom login nad backendovým RPC, nikoli Supabase Auth.
Po úspěšném přihlášení se ověřená identita a `session_token` uloží do
`sessionStorage`. Při načtení `index.html`, `character.html` a `game.html` se
uložený token nejdřív ověří přes `public.validate_session`.

Platí:

-   platná session přežije refresh bez nového zadání hesla,
-   chráněný obsah se inicializuje až po úspěšném ověření session,
-   neplatný nebo expirovaný token se odstraní a uživatel se vrátí na login,
-   přechodná síťová chyba sama o sobě uloženou session nemaže,
-   explicitní logout čistí paměťový auth stav i `sessionStorage`,
-   nové session tokeny mají platnost 8 hodin.

Pro MVP nevytváříme refresh-token systém, `Remember me` ani širší auth
refaktor.

------------------------------------------------------------------------

## 5. Základní uživatelský flow

Po přihlášení hráč uvidí jednoduchou domovskou stránku se dvěma hlavními
akcemi:

-   **Můj deník**
-   **Vstoupit do hry**

Aktuální hlavní stránky:

-   `index.html` — homepage / rozcestník,
-   `character.html` — Deník postavy,
-   `game.html` — herní/mapová stránka.

Navigace zachovává `character_id` v URL. Z `character.html` i `game.html`
vede jednoduchý návrat `← Domů`.

Toto flow bylo ručně UX ověřeno s Vypravěčem a bez konkrétního důvodu se
nemění.

Máme jednu skupinu/kampaň, takže neexistuje výběr kampaně.

Vedoucí navíc vidí kompaktní seznam hráčských postav a může otevřít jejich
Studentské průkazy read-only. U každé postavy je vedle herního jména uveden
méně výrazný username vlastníka; chybějící username se nezobrazuje. Toto
označení je dostupné jen backendově autorizovanému Vedoucímu a nemění přístup
hráčů k údajům jiných účtů.

Na široké obrazovce je seznam vlevo vedle právě otevřeného průkazu. Vybraná
postava je jednoznačně zvýrazněná; na úzké obrazovce se seznam zobrazí nad
průkazem jako responzivní mřížka.

Homepage Vedoucího má samostatné sekce **Domů**, **Hráči**, **Mapy** a
**NPC**. Navigace je ve všech sekcích stejná a zachovává přepínání přes
`view=` včetně návratu, refresh a historie prohlížeče. Globální správa NPC
nevyžaduje aktivní mapu.

Homepage zachovává dvě celé klikací karty hráče **Můj deník** a
**Vstoupit do hry** a čtyři celé klikací karty Vedoucího **Vstoupit do hry**,
**Hráči**, **Mapy** a **NPC**. Vizuální stylizace tuto strukturu ani navigaci nemění.

Nevytváříme dashboard, uživatelský profil, notifikace ani složité
nastavení.

------------------------------------------------------------------------

## 6. Vznik postavy

Postava nevzniká pomocí character-builder wizardu.

Vzniká postupně během příběhu. Například dítě dostane dopis z akademie,
podpisem vznikne jméno postavy, během cesty se učí používat kostky a ve
škole postupně objevuje a zapisuje další části deníku.

> **Pořadí vyplňování postavy určuje příběh a PJ, nikoliv aplikace.**

Vedoucí může pomocí systému podle §7 ručně zpřístupňovat další
mechanické části Studentského průkazu. Zpřístupnění platí společně pro
všechny hráče a jejich postavy; pořadí určuje Vedoucí podle výuky a příběhu.
Nejde o automatické odemykání podle levelu, XP, času ani příběhových milníků.
Nevytváříme character builder, progression systém ani procenta dokončení.

------------------------------------------------------------------------

## 7. Studentský průkaz a Studijní panel

Ve viditelném UI nepoužíváme označení „deník“.

Používáme:

1.  **Studentský průkaz** — plný pohled na postavu pro správu a učení.
2.  **Studijní panel** — kompaktní pohled během hry.

Oba pohledy používají stejná data. Nevytváříme dvě kopie dat ani
samostatné výpočty pro herní panel.
Inventář je dostupný na Studentském průkazu i ve Studijním panelu na herním
stole; oba pohledy používají stejné strukturované záznamy předmětů. Hráč může
předměty v obou pohledech přidávat, zobrazovat, upravovat a mazat. Vedoucí má
pouze read-only přístup. Původní textové rozhraní inventáře již v těchto
pohledech není dostupné.

### Zpřístupňování dalších mechanických částí

Ruční zpřístupňování je implementované v GUI Vedoucího, Studentském
průkazu a Studijním panelu. Původní priorita **Důležité** se nemění na
povinné MVP. Změna nastavení se hráčům projeví po obnovení stránky.

**Vždy viditelné:**

- identita a základní údaje postavy včetně portrétu, jména, rasy, povolání,
  zázemí, levelu, XP, HP a AC,
- Inventář,
- Studentský sešit.

**Řízená viditelnost:**

- Vlastnosti a záchranné hody,
- Dovednosti,
- Schopnosti,
- Kouzla.

Při zavedení systému zůstanou stávající **Vlastnosti a záchranné hody
viditelné**. Každá nově implementovaná volitelná část bude výchozím
způsobem **skrytá**, dokud ji Vedoucí nezpřístupní. V nabídce Vedoucího
se objeví až po skutečné implementaci a přidání do jednoduchého seznamu
dostupných částí v kódu.

Pravidla fungování:

- jedno společné nastavení viditelnosti pro celou skupinu, všechny hráče
  a jejich postavy,
- jednoduché GUI pro Vedoucího pro ruční zobrazení a skrytí částí,
- persistence nastavení v Supabase; hráči načtou změny po obnovení stránky,
- Studentský průkaz a Studijní panel respektují stejné nastavení,
- skrytí části nikdy nesmaže uložená data ani nenaruší existující výpočty,
- změnu nastavení smí provádět pouze backendově autorizovaný Vedoucí;
  samotné skrytí ovladačů v UI není autorizace,
- Vedoucí má nadále pouze read-only přístup k údajům hráčských postav.

Nevytváříme nové záložky předem, individuální viditelnost pro jednotlivé
postavy, systém pluginů, pravidlový engine ani nové role. Schválené
vizuální uspořádání současného Studentského průkazu zůstává zachované.
Požadavek na serverovou autorizaci Studentského průkazu zůstává zachován.

Automatická realtime synchronizace viditelnosti je **Později** (§35).
Současné realtime kanály nemají potřebná oprávnění; pro první použití
není okamžitá synchronizace nezbytná. Toto rozhodnutí se týká pouze
viditelnosti mechanických částí, nikoliv ostatního realtime herního stavu.

### Listování Studentským průkazem

Studentský průkaz obsahuje v MVP čtyři záložky:

1.  **Průkaz** — výchozí záložka. Obsahuje základní údaje postavy,
    portrét, HP, AC, XP, Zázemí a šest atributů.
2.  **Kouzla** — zobrazuje existující údaje kouzel.
3.  **Inventář** — obsahuje strukturovaný seznam předmětů.
4.  **Sešit** — obsahuje stávající Studentský sešit (`notes`).

Záložky patří **dovnitř Studentského průkazu**, nejsou hlavní navigací
aplikace. Stejné uspořádání je dostupné hráči i v read-only náhledu
Vedoucího (PJ); v tomto náhledu zůstávají všechna pole pouze pro čtení.

Záložky sdílejí schválený světlý okolní podklad a tmavomodrý rám
se starozlatým lemováním, vycházející z Průkazu. **Inventář** zůstává
jednoduchým soupisem na světlé čtecí ploše; **Sešit** zůstává osobním
pracovním zápisníkem s vlastním vnitřním uspořádáním. Vizuální sjednocení
nesmí změnit Markdown, autosave, editaci ani read-only oprávnění.

Přepínání probíhá na jedné stránce bez routeru a bez nových databázových
požadavků. Nesmí způsobit ztrátu rozepsaného textu. Toto pravidlo se týká
listování mezi záložkami, nikoliv persistence společného nastavení
viditelnosti mechanických částí.

V read-only náhledu Vedoucího se vložený průkaz výškově přizpůsobuje
skutečnému obsahu po načtení, změně postavy i přepnutí záložky. Posouvá se
hlavní stránka homepage, nikoliv samostatný vnitřní kontejner průkazu; měření
nesmí vytvářet zpětnou vazbu ani postupně zvětšovat iframe.

Implementace má zůstat jednoduchá:

-   běžné HTML/CSS + malý vanilla JS stav aktivní záložky,
-   žádný router,
-   žádný framework,
-   žádná persistence aktivní záložky,
-   žádná databázová logika kvůli listování.

Další záložky se nevytvářejí předem. Jejich potřebu vyhodnotíme podle
skutečného hraní.

### Studijní panel na herní obrazovce

Studijní panel je pravý postranní panel na `game.html`.

Aktuální MVP obsahuje záložky:

-   `Přehled`,
-   `Kouzla`,
-   `Inventář`.

`Přehled` obsahuje HP, Vlastnosti se šesti vlastnostmi, jejich hodnotou,
modifikátorem a záchranným hodem, řízeně viditelné Schopnosti a odvozenou
sekci **Nezapomeň!**. Schopnosti s počítadlem se při vykreslení řadí před
ostatní; pořadí dat a původní indexy pro zápisy zůstávají zachované. Nezapomeň!
zachovává původní pořadí schopností. Vlastnosti, Schopnosti a Nezapomeň! jsou
součástí Přehledu, nikoli samostatné záložky.

Každá další informace ve Studijním panelu musí odpovědět na otázku:
**potřebuje ji dítě běžně během session?**

Jméno aktuální postavy v horní liště funguje jako ovladač
otevření/zavření Studijního panelu.

Panel je po načtení stránky zavřený. U hráče se otevírá jako pravý
překryvný panel nad mapou. Toto řešení bylo zvoleno na základě testování
na mobilních zařízeních, kde zmenšování prostoru mapy způsobovalo problémy.
Otevřením panelu se nemění rozměry mapové plochy ani aktuální kamera;
panel dočasně zakrývá část mapy. Po jeho zavření je mapa opět plně viditelná.
------------------------------------------------------------------------

## 8. Web vs. papírový deník

Papírový deník je primární místo pro:

-   lore,
-   školní poznámky,
-   příběh,
-   NPC poznámky,
-   lekce,
-   osobní a vlastní dlouhodobé zápisky a vzpomínky.

Web je primárně mechanická podpora online D&D.

Výjimkou je **Příběhové pozadí**, protože PJ k němu potřebuje během
vyprávění rychlý přístup.

Rozlišujeme:

-   **Zázemí / Background** --- samostatný strukturovaný mechanický D&D údaj
    mezi základními údaji Studentského průkazu; neslučuje se se Studentským sešitem.
-   **Příběhové pozadí** --- jednoduché free-text pole.

Webový **Studentský sešit** je součástí MVP pro první session: jednoduchá
pracovní plocha pro poznámky potřebné při online hraní. Nenahrazuje osobní
dlouhodobé zápisky na papíře. Nevytváříme komplexní digitální deník ani
knowledge-management systém. Rozsah sešitu a základního Markdownu popisuje §15.

------------------------------------------------------------------------

## 9. Studentský průkaz

Základní identita postavy:

-   portrét/token,
-   jméno,
-   rasa,
-   povolání,
-   zázemí / Background jako samostatný strukturovaný údaj,
-   level,
-   XP.

V aktuálním prvním výukovém řezu je ve Studentském průkazu stále
viditelné také **HP (aktuální / maximum)**.

Portrét postavy je zároveň obrázkem hráčského tokenu.

Hráč může nahrát, změnit a odstranit portrét vlastní postavy.
Vedoucí portrét hráčské postavy pouze vidí. Studentský průkaz otevřený
Vedoucím zůstává kompletně read-only; správa portrétu hráčské postavy
Vedoucím není součástí MVP.

Nevytváříme editor avatarů, cropper ani složité zpracování obrázků.

### XP

-   ukládá se celkové XP,
-   `NULL` je platný stav,
-   XP je nezáporné číslo,
-   aplikace může zobrazit jednoduchou informaci, kolik XP zbývá do další
    úrovně,
-   používají se standardní D&D 5e 2014 XP thresholds,
-   level se nikdy nezvyšuje automaticky,
-   pokud je XP dost na další level, stačí jednoduchá informace typu
    „Máš dost XP na další úroveň.“,
-   nevytváříme level-up wizard.

### UX Studentského průkazu

Read-only režim má být kompaktní, přehledný a primárně prezentační.
Editace probíhá přes jednoduchou tužku; formulářový vzhled se nemá
zbytečně propisovat do read-only stavu.

Studentský průkaz má být vizuálně hlavním objektem horní části deníku a
jeho struktura má počítat s budoucím jednoduchým listováním.

### Schválené vizuální uspořádání záložky Průkaz

Záložka **Průkaz** má schválený vizuální návrh a bez konkrétního UX nebo
funkčního problému se znovu nepředělává. Světlé okolí stránky kontrastuje
s tmavomodrou deskou průkazu se zlatým lemováním. Vnitřní obsah zůstává na
světlém pergamenu a dobře čitelný. Nadpisy užívají Cormorant Garamond,
doplňkové ornamenty a jemný astrologický motiv jsou neinteraktivní a nesmějí
překrývat údaje. Portrét zůstává kruhový, s dekorativním zlatým okrajem.
Level má jednoduchou světlou kruhovou **CSS pečeť** se zlatým lemováním;
nepoužívá se složitý tmavomodrý grafický medailon. Nadpisy Level, XP,
HP a AC i pečeť Levelu jsou na desktopu vystředěny ve svých sloupcích;
ostatní hodnoty a ovládání zůstávají přirozeně čitelné.

### Dvojjazyčná D&D terminologie

V rámci výuky děti vidí zobrazované hodnoty herních pojmů jako
**Český název (English name)**. Platí to pro **rasy a podrasy**,
**povolání**, **zázemí**, vlastnosti, dovednosti i další existující
standardní mechaniky D&D 5e (2014), například **Úroveň (Level)**,
**Zkušenosti (Experience Points)**, **Životy (Hit Points)**,
**Obranné číslo (Armor Class)**, **Bonus zdatnosti (Proficiency Bonus)**
a **Záchranný hod (Saving Throw)**. U vlastností zůstávají české názvy
spolu s angličtinou a standardní zkratkou: Strength/STR, Dexterity/DEX,
Constitution/CON, Intelligence/INT, Wisdom/WIS a Charisma/CHA.
Výjimkou jsou názvy kouzel, které se zobrazují jako **English name
(Český název)**. Anglický termín je výukovým doplňkem, nikoli jazykovým
přepínačem; nesmí zhoršit čitelnost, dostupnost ani responzivitu.
Běžné ovládací prvky aplikace nemusí být dvojjazyčné.

V MVP neevidujeme:

-   alignment,
-   božstvo/víru jako systém,
-   personality traits,
-   ideals,
-   bonds,
-   flaws,
-   velikost hráčské postavy.

------------------------------------------------------------------------

## 10. Rasa, povolání a zázemí

Pravidlovým základem je D&D 5e 2014.

Rasa, povolání a zázemí jsou samostatná pole. Dítě je vyplňuje ve
chvíli, kdy k nim příběh/PJ dojde.

Hráči vybírají rasu pomocí existujícího rozbalovacího seznamu ve Studentském
průkazu. Aplikace podporuje osm ras povolených pro kampaň podle PHB 2014:
**člověk, elf, půlčík (Halfling), trpaslík, gnóm, půlelf, půlork a tiefling**.
Drakorozený není součástí světa
Vypravěče, proto není dostupný. Jde o omezení konkrétní kampaně, nikoliv
změnu pravidel D&D 5e (2014). Existující dropdown, databáze a způsob
ukládání ras se tímto dokumentačním rozhodnutím nemění.

Princip:

> **Dítě vybere → aplikace stručně poradí → dítě samo zapíše mechanické
> změny.**

Aplikace automaticky neaplikuje většinu mechanických důsledků volby rasy,
povolání nebo zázemí. Výjimky jsou výslovně popsané: odvozuje proficiency
záchranných hodů z povolání, proficiency bonus a bonusy vlastností a
dovedností podle §11. V §17 je schválen budoucí návrh automatického výpočtu
kouzelnické matematiky, nikoli současná funkce. Maximum kouzelných pozic
odvozuje z povolání a úrovně podle §18. Výběr rasy automaticky neupravuje
vlastnosti ani jiné údaje postavy. Změnu úrovně a další herní důsledky dítě
provádí podle pokynů Vypravěče.

Podrasa je samostatné volitelné pole Studentského průkazu pro čtyři rasy:
trpaslík, elf, půlčík a gnóm. Dítě si ji vybírá samo.
K dispozici je devět možností PHB 2014 (Hill a Mountain Dwarf; High, Wood a
Drow Elf; Lightfoot a Stout Halfling; Forest a Rock Gnome). Při skutečné změně
rasy se podrasa v tomtéž databázovém zápisu vymaže. Podrasa automaticky
nemění vlastnosti, HP, zdatnosti ani schopnosti; dítě tyto mechanické změny
zapisuje ručně podle pravidel a pokynů Vypravěče. Featy jsou Budoucnost.

Případné části specifické pro povolání řešíme jako společné jádro
deníku + malé specifické části, nikoliv jako 12 samostatných deníků.

------------------------------------------------------------------------

## 11. Vlastnosti, dovednosti a záchranné hody

Používáme šest vlastností:

-   STR — Síla,
-   DEX — Obratnost,
-   CON — Odolnost,
-   INT — Inteligence,
-   WIS — Moudrost,
-   CHA — Charisma.

Dítě zadává hodnoty vlastností samo. Aktuální editace používá validaci
`1–20`, autosave na blur a při neplatné hodnotě návrat k poslední platné
hodnotě.

Aplikace automaticky vypočítá:

-   modifikátory vlastností,
-   proficiency bonus podle levelu,
-   bonusy záchranných hodů.

Databázový základ Dovedností je mergnutý: `skill_proficiencies` má validaci
a autorizované RPC. UI, výpočty a editace všech 18 Dovedností jsou mergnuté v `main`, včetně
jejich persistence a navázaného oprávnění. Dřívější pracovní větev
`feature/character-skills` je historická a není popisem aktuálního stavu.
Existující výpočty se neodstraňují.

AUDIT-01 a ANALYSIS-01 v kontrolovaných základních herních výpočtech
nepotvrdily chyby; úplný audit pravidlového obsahu zůstává otevřený.
Studentský průkaz a Studijní panel používají společnou výpočetní logiku
dovedností.

Existující JSONB pole `characters.skill_proficiencies` používá číselné stavy:

- `0` — bez zdatnosti,
- `1` — zdatnost (Proficiency),
- `2` — Kvalifikace (Expertise).

Neuvedená dovednost odpovídá stavu `0`. Nevznikla nová tabulka ani další
databázový sloupec. Migrace `20261126120000_skill_expertise_states.sql` byla
ručně nasazena 30. 11. 2026; kontrolní dotazy potvrdily zachování 12 tehdy
existujících postav, validaci stavů, odmítnutí boolean/neplatných/neznámých
hodnot, obě varianty RPC a očekávaná oprávnění. Nový zápis vyžaduje marker
`states-v1`; starý RPC kontrakt zápis bez markeru odmítá. Klient čte původní
boolean i číselné hodnoty bez automatického ukládání při načtení a bez
boolean fallbacku.

Výsledný bonus dovednosti je:

`modifikátor vlastnosti + bonus zdatnosti × stav dovednosti`

Výpočet je společný pro Studentský průkaz a Studijní panel. Stavy se v editaci
přepínají v pořadí `0 → 1 → 2 → 0` a bonusy se aktualizují okamžitě. Stav `1`
zobrazuje modrou tečku `●`, stav `2` dvě modré tečky `●●` a stav `0` prázdný
kroužek `○`. Studijní panel a náhled Vedoucího zůstávají read-only.

Hráč má ručně k dispozici všech 18 dovedností. Aplikace nekontroluje počet
zdatností, neeviduje jejich původ a nepřiděluje je automaticky podle povolání,
rasy ani zázemí; duplicitní běžná zdatnost sama nevytváří Kvalifikaci.
Záchranné hody zůstávají samostatné a automaticky odvozené podle povolání,
nástrojové zdatnosti aplikace automaticky nepočítá a hod kostkou i přičtení
výsledného bonusu provádí hráč.

Studentský průkaz zobrazuje informativní počítadlo celkového počtu zdatných
dovedností a počtu dovedností s Kvalifikací. Stavy `1` a `2` se do celkového
počtu započítávají jednou; počty se neukládají do databáze, aktualizují se
okamžitě a počítadlo není součástí Studijního panelu.

V aktuálním MVP se proficiency u **záchranných hodů** automaticky odvozuje z
`class_code` podle základních povolání D&D 5e 2014. Pro saves proto
neukládáme šest samostatných booleanů a dítě proficiency ručně nezaškrtává.

Výsledný bonus záchranného hodu je:

`modifikátor vlastnosti + proficiency bonus`, pokud je daný save pro povolání
zdatný; jinak pouze `modifikátor vlastnosti`.

Samotný hod provádí dítě a samo přičítá zobrazený bonus.

### Prezentační model vlastnosti

Každá vlastnost má v read-only režimu zobrazovat:

-   jednoduchý rozpoznávací **symbol vedle názvu**,
-   název + zkratku,
-   hlavní hodnotu vlastnosti,
-   **Modifikátor** s textovým popisem,
-   **Záchranný hod** s textovým popisem.

Symboly jsou orientační pomůcka, ne samostatná herní mechanika. Všech
šest vlastností zůstává vizuálně rovnocenných.

V read-only režimu nemá hodnota vypadat jako editovatelný input. Input
se objeví až v edit režimu.

Cílový desktopový layout prvního řezu zůstává `3 × 2` a spolu se
Studentským průkazem má být na běžném notebooku viditelný bez zbytečného
vertikálního scrollu.

Proficiency u záchranného hodu je v read-only kartě označena malou plnou
tečkou `●`. Tečka je pouze informační, není klikací ani editovatelná.

V schváleném dvojjazyčném prezentačním uspořádání mají **Modifikátor**
i **Záchrana** vlastní popisek nad hodnotou, mezi skupinami je jemná
vodorovná zlatá linka. Kruh s hodnotou vlastnosti zůstává vlevo a
opticky vyvážený vůči textové části. Nesmí vznikat osamocená dvojtečka,
překryv nebo drobné nečitelné popisky; případná úprava šířky má být
přiměřená a na mobilu bez horizontálního scrollování. Finální oprava
zalamování zatím čeká na vizuální potvrzení.

------------------------------------------------------------------------

## 12. Iniciativa a pasivní vnímání

Iniciativa (Initiative) a pasivní vnímání (Passive Perception) jsou
**Později**. Jejich chybějící UI a další implementace nemají blokovat první
session. Níže uvedený směr platí pro pozdější doplnění; hotové výpočty zůstávají.

**Iniciativa:** aplikace automaticky zobrazuje bonus odvozený z DEX.
Dítě samo hodí k20 a bonus přičte.

Initiative tracker v MVP nemáme. Pořadí boje řeší PJ.

**Initiative tracker je Později.** Pravděpodobná potřeba vznikne až ve chvíli,
kdy naroste počet útočících NPC a ruční správa pořadí začne být pro PJ
nepraktická.

**Pasivní vnímání:** aplikace ho může automaticky dopočítat z již
známých údajů, pokud implementace zůstane jednoduchá. Pokud by výjimky
vyžadovaly výraznější rules engine, řešení se zjednoduší.

------------------------------------------------------------------------

## 13. HP, AC a rychlost

### HP

Aktuální MVP používá:

-   `current_hp`,
-   `max_hp`.

**Temporary HP je Později.**

Běžná změna HP probíhá přímo v read-only režimu jednoduchým ovládáním
typu:

`[ - ] [ hodnota změny ] [ + ]`

Pravidla:

-   current HP se drží v rozsahu `0..max_hp`,
-   při snížení max HP pod current HP se current HP automaticky sníží na
    nové maximum,
-   pokud `max_hp = NULL`, rychlé změny HP jsou blokované,
-   pokud `current_hp = NULL`, rychlé změny HP jsou blokované,
-   max HP a případná inicializace current HP se řeší v edit mode,
-   případ snížení maxima pod current se zapisuje atomicky.

Max HP aplikace automaticky neodvozuje z povolání/levelu.

Hit Dice jsou **Později**.

### AC

AC je ručně zadané číslo.

Vedle něj existuje krátká **poznámka k AC**, například „kožená zbroj +
obratnost“, aby dítě chápalo, odkud hodnota pochází.

Aplikace AC nepočítá z vybavení.

### Rychlost

Rychlost (Speed) je **Později**; její chybějící UI není požadavkem první session.

Rychlost je ručně zapsaná hodnota, například `30 ft`.

Aplikace podle ní neomezuje token, nepočítá pole ani vzdálenost a
nekontroluje pravidla pohybu.

------------------------------------------------------------------------

## 14. Studijní příručka — studijní vysvětlení pravidel

Dosavadní koncept **Doplňující info** upřesňujeme jako **Studijní příručku**:
jednoduchou pomůcku pro připomenutí již vysvětlených pravidel D&D 5e (2014).
Nenahrazuje výklad Vypravěče a není character builderem.
Slouží pouze k vysvětlení pravidel; z příručky se postava neupravuje.

### Umístění, zobrazení a navigace

Příručka je dostupná **pouze ze Studentského průkazu (`character.html`)**
a otevírá se existující informační ikonou bez přechodu na jinou stránku.
Není součástí herní obrazovky (`game.html`).

- na desktopu se zobrazuje jako velké modální okno nad průkazem,
- na tabletu se okno responzivně přizpůsobuje velikosti displeje,
- na mobilu používá celoobrazovkové modální zobrazení,
- obsah lze posouvat uvnitř příručky,
- výchozí obrazovka obsahuje přehled témat; dítě z něj otevře detail
  vybraného tématu a může se vrátit zpět do přehledu,
- příručku lze kdykoliv zavřít; zavření vrací dítě do původního stavu
  průkazu bez reloadu a bez ztráty rozepsaných údajů,
- ovládání musí být použitelné myší, dotykem i klávesnicí.

### Obsah

Nejde o tooltipy u každého jednotlivého pole ani o tutorial systém.
Jde o jednoduchý společný studijní prostor, který připomíná „sešit s
pravidly“.

Obsah se doplňuje ručně podle toho, co se děti během skutečných session
stihly naučit. Nevíme dopředu, jak rychle budou jednotlivá témata
probrána, proto nevytváříme automatický výukový plán.

Studijní příručka:

-   je stejné pro všechny děti,
-   neobsahuje lore ani příběhové spoilery,
-   vysvětluje skutečnou mechaniku D&D 5e 2014,
-   stručně popisuje **jak se číslo/pravidlo počítá, proč, z čeho vzniká a
    co ovlivňuje**,
-   může obsahovat krátký konkrétní příklad,
-   doplňuje vysvětlení PJ a pomáhá dítěti pravidlo později znovu
    pochopit a zapamatovat si ho.

Vysvětlení vlastností a modifikátorů, zdatnosti a záchranných hodů jsou
implementovaná v kapitole Mechaniky. Jejich přítomnost v příručce je odlišná
od rozsahu testování pravidlové správnosti: akceptované obsahové tickety a
kontrolovaný audit jsou vypsány výše; nejde o úplný audit všech pravidel.
Další témata a pravidla vyšších úrovní se doplňují podle skutečného průběhu
session (**Později**).

První sada obsahuje **33 hlavních témat**: 8 ras, 12 povolání a 13 zázemí.
Rozšířený obsah částí **Mechaniky** a **Úrovně** je samostatný a není zahrnut
do tohoto počtu. Všech 12 povolání má podrobný obsah schopností 1. úrovně.
GUIDE-01, GUIDE-02A–F a GUIDE-CONTENT-FIX-01 jsou dokončené a akceptované;
manuální akceptace C–F: 18/18, 30/30, 30/30 a 35/35 PASS, obsahový fix
10/10 PASS. GUIDE-CONTENT-AUDIT je dokončený v kontrolovaném rozsahu, nejde
o úplný audit všech pravidel D&D. Obsah zahrnuje opravený popis zapalovače
skalního gnóma a rozlišení pravidlového Zázemí od Příběhového pozadí.
Používá kompaktní přehled kategorií,
krátké dětské kartičky a rozbalitelné podrobnosti.
Nápověda k mechanikám se zpřístupňuje stejnými přepínači jako příslušné
části průkazu. Nová pravidla dalších úrovní se doplňují ručně podle
průběhu hry, bez automatického odemykání.

Dokončený obsah první úrovně zahrnuje rozbalitelné schopnosti všech 12
povolání. GUIDE-01 a GUIDE-02A–F byly ověřeny strukturálními a obsahovými
regresními testy; manuální akceptace je uvedena výše.

Záložka **Mechaniky** obsahuje Vlastnosti a záchranné hody, Bonus zdatnosti,
Dovednosti a zdatnost a Spell slots. Aktuální obsah vysvětluje všech šest
vlastností a modifikátorů, bonus zdatnosti podle úrovně, záchranné hody a
počáteční zdatnosti ve všech 12 povoláních, význam modré tečky, všech 18
dovedností s příklady, rozdíl mezi zdatností a Kvalifikací, zdroje a výběr
zdatností, informativní počítadlo a použití vypočítaných bonusů při hraní.
Vysvětluje také, co počítá aplikace a co dopočítává hráč. Kapitoly zobrazují
obsah přímo po otevření bez redundantních rozbalovacích panelů; u Tuláka je
aktualizovaná informace o podpoře Expertise.

Kontextové informační ikony u Vlastností a záchranných hodů, Bonusu zdatnosti
a Dovedností otevírají přímo odpovídající kapitolu příručky. Zachovávají
řízenou viditelnost, editaci a rozepsané změny; otevření příručky samo nic
nezapisuje. Legenda vysvětluje modrou tečku, všechny tři stavy dovedností a
na desktopu nezabírá samostatnou buňku gridu vlastností. Příručka zůstává
dostupná pouze ve Studentském průkazu, nikoli přímo na herní obrazovce.

První obsah ras používá jednotnou strukturu:

1. Kdo je to?
2. V čem vyniká?
3. Rasové vlastnosti.
4. Příklad.

Texty jsou krátké, srozumitelné dětem a pravidlově správné podle D&D 5e
(2014). Rasové vlastnosti mohou zahrnovat bonusy k vlastnostem, rychlost,
jazyky a zvláštní schopnosti. Jde o vysvětlující obsah, nikoliv nové
strukturované údaje průkazu nebo automatické aplikování bonusů.
Podrasy jsou vysvětlené uvnitř čtyř existujících rasových karet (trpaslík,
elf, půlčík a gnóm); nejsou samostatnými hlavními tématy ani nemění počet 33
hlavních témat. Vysvětlují devět schválených možností PHB 2014 a připomínají,
že vlastnosti podrasy se přidávají ke společným vlastnostem rasy. Aplikace je
stále nezapisuje automaticky; dítě je zadává ručně podle pokynů Vypravěče.

Obsah je veden odděleně od PROJECT_BRIEF v souboru
`studijni_prirucka_rasy_DnD5e2014.md`; celé texty ras se do briefu nekopírují.

Implementace má být záměrně jednoduchá:

-   společný obsah je uložen staticky ve zdrojových souborech aplikace
    a doplňuje se ručně podle skutečného průběhu výuky,
-   žádný editor pro PJ,
-   žádná databáze lekcí,
-   žádné individuální odemykání,
-   žádné sledování přečtení,
-   žádný progression systém,
-   žádné automatické rozhodování, co se má dítě učit.

### Rozsah a priority

Obsah příručky zahrnuje 33 hlavních témat ras, povolání a zázemí a
implementované kapitoly Mechaniky a Úrovně. Mechaniky vlastností, zdatnosti
a záchranných hodů jsou součástí aktuálního obsahu; jejich jednotlivé
akceptační a testovací důkazy jsou uvedeny v této sekci a v §35. Další
výuková témata a pravidla vyšších úrovní se doplňují podle průběhu session.

**Později:** další výuková témata podle průběhu session, pravidla dalších
úrovní, případné vyhledávání a další navigační pomůcky podle potřeby.

**Mimo rozsah:** character builder, automatické rasové bonusy, databáze
pravidel, editor lekcí pro Vedoucího, progression systém, individuální
odemykání obsahu, nové role a oprávnění, nový framework nebo router.
Tato pravidla nemění samostatné řízení viditelnosti mechanických částí
průkazu podle §7, které má nadále prioritu **Důležité**.

------------------------------------------------------------------------

## 15. Schopnosti a další znalosti

### Schopnosti

Jednoduchá sekce:

-   název schopnosti,
-   krátká vlastní poznámka.

Může jít o rasovou vlastnost, schopnost povolání nebo jinou relevantní
schopnost.

Na `main` je implementovaná rozbalovací sekce pod Vlastnostmi s názvem a
poznámkou. Schopnosti mají CRUD, persistence a read-only zobrazení pro
Vedoucího. Existuje také skupinové řízení viditelnosti features. Počítadla,
připomínky a přehled **Nezapomeň!** jsou nasazené a akceptované. V herním
seznamu se schopnosti s počítadlem zobrazují první, se zachováním původního
pořadí uvnitř obou skupin. Jde pouze o pořadí vykreslení: uložený seznam,
indexy pro zápisy, Studentský průkaz a přehled Nezapomeň! si ponechávají
původní pořadí.

### Schválené rozšíření Schopností (DEC-ABILITY-01 až DEC-ABILITY-10)

Schválená rozhodnutí pokrývají univerzální počítadlo, oddělenou připomínku,
odvozený přehled Nezapomeň!, rozsah editace, hranice ovládání, zachování
spotřeby při změně maxima, serializaci zápisů, ochranu rozepsaných změn
a limity. Vztahují se na popsanou implementaci; neznamenají automatické
odpočty, vyhodnocování ani realtime synchronizaci.

Každá schopnost může mít nepovinné univerzální počítadlo zbývajících bodů
nebo použití a nepovinnou krátkou připomínku oddělenou od běžné poznámky.
Maximum nastavuje hráč ručně; aplikace jej neodvozuje z pravidel D&D.
Připomínka je uložená pouze u schopnosti a zobrazuje se u ní i v odvozeném
read-only přehledu **Nezapomeň!** ve Studijním panelu; nevzniká druhé úložiště.

Studentský průkaz poskytuje plnou správu schopností, připomínek a
počítadel včetně zapnutí/vypnutí, maxima, čerpání, korekce a obnovy. Studijní
panel umožňuje úpravu připomínky, čerpání, korekci a obnovu počítadla a
čtení přehledu Nezapomeň!; přidávání/mazání schopností, název, běžná poznámka,
maximum a zapnutí/vypnutí počítadla zůstanou výhradně v průkazu. Vedoucí
nadále pouze čte.

Minus odečte jeden bod, plus přičte jeden bod a Obnovit nastaví aktuální
hodnotu na maximum; ovládací prvky jsou na hranicích neaktivní. Stav se
zobrazuje například jako `3/5`. Při změně maxima se zachová počet spotřebovaných
bodů: `spent = oldMax - oldCurrent`, `newCurrent = max(0, newMax - spent)`.
Nové počítadlo začíná plné, vypnutí odstraní počítadlo i jeho hodnoty a
opětovné zapnutí vytvoří novou plnou zásobu.

Nezapomeň! je rozbalitelná sekce v záložce Přehled Studijního panelu pod
základními údaji postavy. Ve výchozím stavu je rozbalená, lze ji ručně sbalit,
v nadpisu zobrazuje počet připomínek, zachovává pořadí schopností a nezobrazuje
prázdné položky ani se nezobrazí při nulovém počtu připomínek nebo skrytých
Schopnostech. Nejde o novou záložku ani přepínač viditelnosti.

Zápisy schopností jsou na stránce serializované a vychází z posledního
potvrzeného stavu. Poslední úspěšný zápis celého seznamu vyhrává; vědomé
riziko přepsání změny z jiného zařízení se neřeší konfliktním verzováním,
slučováním ani realtime synchronizací. Při chybě zůstává rozepsaná připomínka
nebo formulář zachovaný. Prázdný či whitespace-only text připomínku odstraní.

Limity jsou: název neprázdný do 100 znaků, poznámka do 2 000, připomínka do
300, maximum 1–100, aktuální hodnota 0–maximum a nejvýše 100 schopností na
postavu. Existující schopnosti zůstanou zachované.

Schválený technický směr zachovává `characters.features` jako JSONB s
povinným `name` a `note`, nepovinným `reminder` a nepovinným `counter` s
`max` a `current`. Absence klíče znamená nepoužívané rozšíření. Nevzniká
nová tabulka ani sloupec, stabilní ID ani backfill; zachová se pořadí a
identifikace podle indexu. Serverová validace je rozšířená navazující migrací
a markerem `features-v1`; marker `states-v1` pro dovednosti zůstává zachován.
Technický návrh počítá s autoritativním pětargumentovým
`player_update_character` a kompatibilními wrappery, zachováním ostatních
RPC/oprávnění, jedním potvrzeným seznamem a společnou blokací zápisů na
stránce, malými společnými JS funkcemi a převzetím pouze relevantní části
potvrzené odpovědi serveru. Tento návrh je implementovaný a akceptovaný.

#### Technická upřesnění DESIGN-N01 až DESIGN-N05

- **DESIGN-N01:** Migrace `20261126120000_skill_expertise_states.sql` byla
  ručně nasazena 30. 11. 2026. Před novým nasazením se provede read-only
  kontrola databázového základu; již aplikovaná migrace se znovu nespouští
  kvůli historickému komentáři `PREPARED ONLY`.
- **DESIGN-N02:** Při síťové chybě s nejasným výsledkem zápisu se čerpání
  automaticky neopakuje. Hráč je informován o nepotvrzeném výsledku, před
  dalším čerpáním se načte aktuální potvrzený stav a rozepsaná připomínka
  nebo formulář zůstane zachovaný.
- **DESIGN-N03:** Používají se dostupné existující testy a manuální akceptace;
  nevytváří se Docker, izolovaná databáze ani nové testovací prostředí.
  Nedostupné browserové a SQL kontraktní testy se evidují jako `NOT RUN` s
  důvodem. Manuální UI test nenahrazuje ověření databázové autorizace.
- **DESIGN-N04:** Zachovává se kompatibilita názvů a poznámek bez normalizace
  historických dat. Prázdná nebo whitespace-only připomínka se odstraní;
  klient i server používají stejnou definici včetně běžných Unicode mezer.
- **DESIGN-N05:** Odhad ABILITY-01 až ABILITY-05 je orientačně 4,75–7,75
  vývojářského dne a není závazným harmonogramem.

#### Ochrana starých klientů

Zápis `features` vyžaduje marker `features-v1`. Chybějící nebo neznámý
marker způsobí odmítnutí zápisu schopností bez změny uložených dat; staré RPC
podpisy tuto ochranu nesmějí obcházet. Ostatní zapisovatelná pole zachovávají
existující kontrakty a marker `states-v1` pro dovednosti zůstává beze změny.
Klient při selhání nového kontraktu automaticky nepřechází na starý zápis
schopností. Marker není detekce souběžných konfliktů.

> **Aplikace připomíná, co postava umí. Nemusí vědět, jak to funguje.**

### Poznámkové oblasti

Jazyky, samostatná evidence proficiencies / dalších odborností a samostatné
defenses/resistances (odolnosti a další obrany) jsou **Později**.
Příběhové pozadí zůstává samostatným údajem podle §8.

Aplikace jejich obsah mechanicky neinterpretuje.

### Studentský sešit

Studentský sešit je **MVP pro první session**. Je to jedno volné textové
pole pro herní poznámky. Dítě jej edituje a samo si obsah strukturuje;
Vedoucí jej může zobrazit pouze read-only. Nevytváříme samostatné kategorie
typu Příběh, NPC nebo Úkoly.

Používá autosave stejně jako ostatní editovatelné údaje, pokud je to
slučitelné se současným způsobem ukládání.

### Základní Markdown

Pouze Studentský sešit podporuje v MVP:

-   nadpisy `#`–`###`,
-   tučné písmo a kurzívu,
-   odrážky a číslovaný seznam,
-   checkboxy `- [ ]` / `- [x]`.

Obrázky, tabulky, raw HTML, přílohy, pluginy ani pokročilý editor nejsou
součástí tohoto rozsahu. WYSIWYG editor není požadavek MVP.

------------------------------------------------------------------------

## 16. Bojové položky

Samostatný seznam útoků / combat items je **Později** a neblokuje první
session. Následující popis zachovává směr pro pozdější doplnění.

Zbraň nebo jiný útok má strukturu:

-   název,
-   -   na útok,
-   zranění/účinek,
-   typ zranění,
-   dosah/oblast,
-   krátká poznámka.

Attack bonus dítě zadává podle PJ/pravidel.

Vlastnosti zbraní typu lehká, obouruční, finesse apod. nejsou
strukturovaný systém; pokud jsou důležité, dítě je zapíše do poznámky.

Nevytváříme databázi zbraní, automatické útoky ani automatické damage.

------------------------------------------------------------------------

## 17. Kouzla

**MVP** obsahuje jednoduchou ruční evidenci kouzel: anglický název, český
název, úroveň 0–9 a krátkou poznámku. Trik je úroveň 0. Dítě seznam samo
spravuje; aplikace nepřiděluje kouzla automaticky a nepočítá žádné další
mechaniky.

**Později** je schválen společný katalog D&D 5e (2014) s doporučením podle
povolání a úrovně postavy a možností zobrazit všechna kouzla podle pokynů PJ.
Pravidlové údaje a stručný účinek budou pouze ke čtení, vlastní poznámka
zůstane editovatelná. Výběry a poznámky se mají persistovat v Supabase.
Nejde o potvrzenou implementaci ani rozšíření MVP.

Po pozdější implementaci katalogu bude stručný účinek a mechaniky dostupné
v záložce Kouzla Studentského průkazu a Studijní panel nabídne rychlé čtení
vlastních kouzel během hry. Následující podrobnější návrh patří pouze do
této budoucí etapy.

Podrobná karta kouzla může obsahovat:

-   název,
-   úroveň kouzla,
-   sesílací čas,
-   dosah/oblast,
-   trvání,
-   koncentrace ano/ne,
-   komponenty,
-   způsob vyhodnocení,
-   účinek/zranění,
-   typ zranění,
-   krátká poznámka.

### Komponenty

Komponenty používají checkboxy:

-   V
-   S
-   M

Pokud je relevantní materiální komponenta, může být doplněn krátký text.

Aplikace komponenty mechanicky nekontroluje ani nespotřebovává.

### Vyhodnocení

Jednoduchá volba:

-   Bez hodu
-   Útok kouzlem
-   Záchranný hod

U záchranného hodu lze vybrat STR / DEX / CON / INT / WIS / CHA.

Aplikace nevyhodnocuje úspěch.

### Kouzelnická matematika

Studijní příručka obsahuje výukové vzorce a příklady sesílací vlastnosti,
bonusu k útoku kouzlem a SO záchrany kouzla. V současném aplikačním kódu
není samostatné pole ani odvození sesílací vlastnosti, automatický výpočet
těchto dvou výsledků ani jejich výsledkové UI doloženo. Evidence kouzel
zůstává ruční. Automatický výpočet kouzelnické matematiky je schválený
budoucí návrh, nikoli implementovaná funkce.

------------------------------------------------------------------------

## 18. Spell sloty

Spell sloty jsou implementovaná funkce. SLOT-01 až SLOT-04 pokrývají výpočet,
persistence a použití ve Studentském průkazu i Studijním panelu.

Spell sloty jsou sdílený stav **aktuální / maximum** uložený v
`characters.spell_slot_state` přes existující autorizované RPC.

Základní maximum se odvozuje z povolání a úrovně podle D&D 5e (2014), hráč
může maximum ručně korigovat. Při změně povolání nebo úrovně se korekce ruší.
Dítě sloty ručně čerpá a obnovuje včetně tlačítka **Obnovit všechny pozice**;
při zvýšení úrovně se zachová počet spotřebovaných pozic. Nevzniká
automatické sesílání ani obnova při odpočinku. Funkčnost byla ručně ověřena;
úplné ověření všech tabulek a korekcí zůstává v RULES-GAP-01/02.

Mohou být zobrazeny například:

`1. úroveň  ● ● ○ ○   2/4`

Dítě slot samo spotřebuje nebo vrátí.

Aplikace neodečítá slot při seslání ani neobnovuje sloty při odpočinku.
Úplné pravidlové a regresní ověření tabulek všech relevantních povolání a
úrovní i chování korekce při změně povolání zůstává otevřené (§35).

Přípravu kouzel v MVP neřešíme.

Seznam kouzel znamená kouzla, která dítě aktuálně zná/používá.

------------------------------------------------------------------------

## 19. Inventář

Původní textové pole `inventory` a uložené hodnoty zůstávají historickým
úložištěm. Strukturovaný Inventář je v `main` a produkci; merge `3e49be1`.
Funkčnost byla potvrzena také integrovanou produkční UAT 7. 12. 2026.

Strukturovaný Inventář má pro každý předmět samostatný záznam
navázaný na postavu:

- povinný název,
- povinný typ z devíti kategorií zobrazovaných česky s anglickým názvem,
- množství s výchozí hodnotou 1,
- nepovinnou jednotkovou cenu v GP,
- označení **Neprodejné**; neprodejnost nevylučuje uvedení ceny,
- nepovinnou textovou poznámku.

Hráč kompletně přidává, zobrazuje, upravuje a maže předměty
v Studentském průkazu i Studijním panelu nad stejnými daty. Vedoucí zůstává
read-only a operace musí být serverově autorizované. Aplikace neprovádí obchod.

Původní textové UI bylo z obou pohledů odstraněno. Databázový sloupec
`characters.inventory` a jeho uložené hodnoty zůstaly beze změny; migrace
textu se neprováděla. Není potřeba sekce „Starý inventář“.
Markdown se týká Studentského sešitu, nikoli strukturovaných předmětů.

Nevytváříme:

-   samostatný měnový systém,
-   automatickou váhu, cenu ani nosnost,
-   počítadla ani pravidlovou automatizaci,
-   equipped state,
-   automatickou vazbu inventář → AC,
-   automatickou vazbu inventář → útoky,
-   databázi předmětů.

Strukturovaný Inventář zůstává prioritou **Důležité**. Automatické mechanické
účinky předmětů zůstávají mimo rozsah.

------------------------------------------------------------------------

## 20. Conditions a další mechaniky

Samostatný systém stavových efektů není v MVP.

Pokud je postava například otrávená, dítě si stav může dočasně napsat do
Studentského sešitu a PJ vysvětlí pravidlový význam.

Nemáme ikony stavů na tokenech ani automatické efekty.

Inspiration, death saves a Hit Dice jsou mimo MVP.

------------------------------------------------------------------------

## 21. Kostky

MVP obsahuje jednoduchou sadu:

-   k4
-   k6
-   k8
-   k10
-   k12
-   k20
-   k100

Kliknutí na kostku provede jeden čistý náhodný hod.

Kostky mají na herní obrazovce vlastní samostatný pravý panel.
Panel Kostky se otevírá tlačítkem v horní liště. U hráče je vedle jména
postavy, u Vedoucího vedle výběru aktivní mapy a tlačítka Scéna.

Studijní panel a panel Kostky používají stejný pravý prostor a jsou
vzájemně výlučné. Otevřený může být vždy maximálně jeden z nich.

Panel Kostky obsahuje:

-   k4, k6, k8, k10, k12, k20 a k100,
-   výrazný poslední hod,
-   společný realtime roll log.

Poslední hod i každý záznam roll logu obsahují:

`<jméno postavy> · <kostka> → <výsledek>`

například:

`Eliška · k20 → 14`

Jméno je jméno postavy, nikoli jméno uživatelského účtu.

Jednoduché kostky jsou dostupné hráči i Vedoucímu. Hráčský hod je
označen jménem jeho postavy; hod Vedoucího je označen jako **Vedoucí**.
Vedoucí hází pouze sám za sebe, nehází za NPC ani za hráčské postavy.
Vedoucí zároveň vidí hody hráčů ve společném krátkodobém roll logu.
Před hodem se nevolí žádná jiná identita.

Roll log je krátkodobý společný herní stav.
V MVP zobrazujeme omezený počet posledních hodů, aktuálně maximálně 10.

Nevytváříme:

-   animace,
-   formule typu 2d6+3,
-   makra,
-   automatické modifikátory,
-   advantage/disadvantage switch,
-   attack buttons,
-   dlouhodobou historii celé session,
-   statistiky hodů,
-   filtry,
-   audit log.

Když dítě potřebuje 2k6, hodí k6 dvakrát.

> **Kostky simulují fyzickou kostku. Nic víc.**

Dice log nemusí být dlouhodobě persistentní.
------------------------------------------------------------------------

## 22. Hlavní herní obrazovka

Během hraní dítě primárně vidí:

-   mapu,
-   tokeny,
-   tenkou horní lištu,
-   podle potřeby jeden pravý postranní panel.

Mapa zůstává hlavním obsahem obrazovky.

### Hráč

Horní lišta hráče obsahuje:

-   `← Domů`,
-   `Aktivní mapa: <název>`,
-   jméno aktuální postavy,
-   ikonu kostky.

Jméno postavy otevírá/zavírá **Studijní panel**.

Ikona kostky otevírá/zavírá **panel Kostky**.

Studijní panel a panel Kostky jsou vzájemně výlučné.
Nikdy nejsou otevřené současně.

Oba používají tentýž pravý překryvný prostor nad mapou a jsou vzájemně
výlučné. Otevření, zavření ani přepnutí panelu nemění rozměry mapy ani její
kameru. Toto rozhodnutí se týká hráčského rozhraní; popis panelů Vedoucího
se tím nemění.

Studijní panel obsahuje:

-   `Přehled` (včetně Vlastností),
-   `Kouzla`,
-   `Inventář`.

Panel Kostky obsahuje:

-   jednoduché kostky,
-   poslední hod,
-   společný krátkodobý roll log.

Dítě by kvůli běžnému hraní nemělo potřebovat opustit mapovou stránku.

XP a další méně často používané informace mohou zůstat pouze
ve Studentském průkazu.

### Vedoucí

Herní obrazovka Vedoucího má mapu jako dominantní obsah. Horní lišta
obsahuje `← Domů`, výběr aktivní mapy, tlačítko **Scéna** a tlačítko
**Kostky**. Scéna a Kostky používají stejný pravý prostor, jsou vzájemně
výlučné a při načtení jsou zavřené.

Panel Scéna zobrazuje všechny hráčské postavy včetně ovládání jejich tokenů
a pod nimi NPC umístěná na aktivní mapě, včetně skrytých. Vedoucí může NPC
skrýt, odhalit, odebrat z mapy nebo přidat existující definici. Během hry
může také rychle vytvořit definici NPC s volitelným obrázkem a rovnou ji
umístit na aktivní mapu. Nová definice zůstane zachovaná i při selhání
umístění, které lze následně zopakovat bez vytvoření duplicity.

U hráčských postav panel Scéna zobrazuje také méně výrazný username vlastníka.
NPC se tímto označením nemění; ovládání hráčských tokenů zůstává beze změny.

Původní globální správa NPC byla z herní obrazovky odstraněna. Globální
definice se spravují na homepage.
------------------------------------------------------------------------

## 23. Mapy a čtvercová mřížka

PJ může předem nahrát mapy ve formátu **PNG, JPEG nebo WebP**.

Pro upload map v MVP platí ochranné limity:

-   maximální velikost jednoho souboru je **50 MB**,
-   maximální rozměry obrázku jsou **6144 × 6144 px**,
-   kontroluje se velikost souboru i rozměry obrázku,
-   soubor mimo limity se odmítne se srozumitelnou chybou,
-   aplikace mapu automaticky nezmenšuje, nepřevádí ani nekomprimuje.

Automatický resize, konverze a optimalizace obrázků jsou **Později** a mají se řešit
až podle zkušeností s reálnými mapami.

Zdrojové mapy jsou bez gridu. Aplikace přes ně vytvoří vlastní čtvercovou mřížku.

PJ při přípravě nastaví velikost pole a vidí okamžitý náhled. Každé pole
představuje 5 ft. Jakmile se mapa používá, velikost gridu už neměníme.

### Režim obsahu mapy

Každá mapa má v MVP jeden z režimů obsahu:

-   `map` — běžná mapa s mřížkou a tokeny,
-   `image` — obrázek bez mřížky a tokenů.

Vedoucí nastavuje režim v přípravě map. Režim Obrázek zachovává lokální
zoom a posouvání. Tokeny se pouze skryjí a jejich interakce se zablokují;
jejich uložené pozice ani viditelnost NPC se nemění. Při návratu do režimu
Mapa se původní tokeny obnoví.

V MVP nemáme:

-   grid offset,
-   rotaci gridu,
-   autodetekci,
-   map drawing,
-   fog of war,
-   lights,
-   doors,
-   effects.

------------------------------------------------------------------------

### Pravítko — MVP

Jednoduchá pomůcka pro **libovolné měření vzdáleností** na mapě pro hráče i
Vedoucího. Slouží například k orientačnímu měření pohybu, dosahu útoků nebo
kouzel; aplikace sama nerozhoduje, zda je akce podle pravidel možná.

- Pravítko je dostupné pouze v režimu obsahu `map`, kde existuje čtvercová mřížka.
- **1 pole = 5 ft** bez ohledu na rozměry pole v pixelech.
- Uživatel zapne nástroj Pravítko, stiskne ukazatel na mapě a táhne ke
  koncovému poli. Oba konce se přichytávají ke **středům polí**. Funguje
  s myší i dotykem pomocí pointer událostí.
- Během tažení se zobrazuje jednoduchá čára a vzdálenost ve ft, vždy v
  násobcích 5 ft (bez desetinného měření).
- Platí jednoduché diagonální počítání D&D 5e (2014): diagonální posun o
  jedno pole stojí 5 ft stejně jako vodorovný či svislý. Pro rozdíl indexů
  polí `dx`, `dy` tedy vzdálenost činí `max(abs(dx), abs(dy)) × 5 ft`.
- Po uvolnění tlačítka myši **čára i údaj okamžitě zmizí**. Režim pravítka
  zůstává zapnutý pro další měření, dokud jej uživatel nevypne.
- Měření je lokální: **bez databáze, ukládání a realtime synchronizace**.
  Nesmí přesouvat tokeny, validovat rychlost nebo dosah ani měnit sdílený stav.
- Pravítko využívá existující mřížku a převody souřadnic kompatibilní s
  lokálním zoomem/panem; nevytváří druhý systém souřadnic.

Mimo tento návrh zůstávají trasy s více body, geometrické měření v pixelech,
konfigurovatelné jednotky, sdílené kresby a automatická pravidlová validace.

------------------------------------------------------------------------

## 24. Knihovna map a aktivní scéna

Vedoucí má seznam připravených map.

Knihovna map je vizuálně sjednocená s GUI Hráči: nadpis a tlačítko Přidat mapu
jsou na jednom řádku, každá mapa je kompaktní řádek s náhledem, názvem, štítkem
typu a seskupenými akcemi. Náhled používá existující autorizovaný zdroj obrázku,
lazy loading a placeholder pouze při chybě načtení. Aktivní mapa má jemný zlatý
levý okraj a označení Aktivní.

Formulář Nová mapa používá stejný pergamenový panel, popisky, vstupy a akce
vpravo jako Nové NPC. Akce se na mobilu zalamují uvnitř karty bez horizontálního
přetečení.

**Mazání neaktivních map je implementovanou součástí MVP.** Vedoucí může
z knihovny odstranit neaktivní mapu. Aktivní mapu nelze smazat; tento zákaz
vynucuje backend.

Smazání odstraní také herní data vázaná na cílovou mapu, včetně rozmístění
hráčských tokenů a NPC a konfigurace mapy. U uploadované mapy se aplikace
pokusí odstranit také její obrázek ze Storage. Selhání tohoto cleanupu
nevrací databázové smazání zpět.

Hráči tento seznam nevidí a nemají dostávat názvy, náhledy ani data
neaktivních map.

Vedoucí nastaví aktivní mapu a hráči jsou automaticky přepnuti v
realtime.

Oba režimy obsahu používají stejnou existující knihovnu map a stejné
přepínání aktivní mapy. Přepnutí režimu se synchronizuje všem klientům
přes existující realtime.

PJ řídí scénu. Hráč mapu nevybírá.

------------------------------------------------------------------------

## 25. Zoom a pan

Ruční **zoom a pan jsou součástí aktuálního MVP** pro hráče i Vedoucího.

Výchozí pohled po otevření mapy zůstává responsivní fit do dostupného
viewportu. Uživatel si potom může vlastní kameru lokálně přiblížit,
oddálit a posunout.

Platí:

-   každý uživatel má vlastní lokální zoom/pan,
-   kamera se nesynchronizuje ostatním klientům,
-   zoom/pan se neukládá do DB, `localStorage` ani `sessionStorage`,
-   po reloadu nebo změně aktivní mapy začíná pohled znovu ve výchozím fit režimu,
-   mapa, grid a tokeny se transformují společně,
-   interní map-space zůstává v původních pixelech mapy,
-   uložené `x/y` tokenů se při zoomu/panu nemění,
-   drag/snap musí používat převod pointeru zpět do původních mapových souřadnic,
-   zoom/pan nevytváří DB zápisy ani realtime události.

Hráč i Vedoucí mají jednoduchý ovladač **„Přizpůsobit mapu“**, který vrátí
kameru na výchozí fit celé mapy do dostupného viewportu. Tento reset mění
pouze lokální pohled daného uživatele; nemění pozice tokenů ani sdílený
stav mapy.
Vedoucí nesynchronizuje kameru hráčům a hráč nemá režim „follow GM“.

**Později:**

-   pinch zoom pro dotyková zařízení, pokud nebude potřeba pro první session,
-   fullscreen,
-   minimapa,
-   synchronizovaná kamera / follow GM,
-   další map controls.

------------------------------------------------------------------------

## 26. Hráčské tokeny

Hráčský token používá portrét postavy.

Hráč může v aktuálním MVP přidat vlastní token do aktivní mapy, odebrat
ho z ní a přesouvat ho. Nesmí přidávat, odebírat ani přesouvat token
jiné postavy nebo NPC.

Vedoucí nadále může podle potřeb scény přidávat, odebírat a přesouvat
kterýkoliv hráčský token.

Pohyb:

1.  drag probíhá lokálně,
2.  po puštění se token snapne na nejbližší pole,
3.  výsledná pozice se synchronizuje ostatním.

Nesynchronizujeme kontinuálně každý pixel pohybu.

Každá mapa si pamatuje poslední pozice tokenů.

Postava může na konkrétní mapě nemít žádnou pozici. To znamená, že není
v dané scéně.

Odebrání tokenu z mapy hráčem nebo Vedoucím nesmaže účet, postavu ani deník.

Token zůstává na mapě i při odpojení hráče. Nesledujeme online/offline
presence.

------------------------------------------------------------------------

## 27. NPC tokeny

NPC v MVP používají jednoduchý **globální seznam NPC + umístění na mapách**.

Důvodem změny je reálná potřeba Vedoucího při přípravě hry: stejné NPC se může
objevit na více mapách a opakované vytváření stejného jména a obrázku pro každou
mapu zvlášť je zbytečná práce. Platí pravidlo **jednu informaci zadáváme pokud
možno pouze jednou**.

### Definice NPC

NPC existuje jednou v jednoduchém seznamu a obsahuje pouze:

-   jméno,
-   volitelný obrázek.

NPC může vzniknout bez obrázku; aplikace může zobrazit jednoduchý placeholder
se jménem nebo iniciálou.

Vedoucí definice vytváří, spravuje jejich obrázky a globálně je maže na
homepage. Globální smazání odstraní také všechna umístění daného NPC na
všech mapách.

Sekce NPC je vizuálně sjednocená s knihovnou map: nadpis a Přidat NPC jsou na
jednom řádku, Obnovit seznam je kompaktní sekundární akce a každý záznam má
jednotný portrét 64 × 64 px. NPC bez obrázku používá placeholder s iniciálou.
Formulář Nové NPC je výchozím způsobem sbalený; po úspěšném vytvoření se vyčistí
a sbalí, při chybě zůstává otevřený s dosavadními hodnotami.

NPC nemá:

-   character sheet,
-   HP,
-   staty,
-   inventář,
-   schopnosti.

Nevytváříme bestiary, monster database ani rules engine. Globální seznam NPC je
pouze malý znovupoužitelný seznam jmen a obrázků pro přípravu map.

### Umístění NPC na mapě

Vedoucí může existující NPC ze seznamu **přidat na mapu**. Umístění obsahuje
pouze:

-   `npc_id`,
-   `map_id`,
-   pozici,
-   visible/hidden.

Stejné NPC může být přidané na více mapách. V MVP stačí nejvýše jedno umístění
konkrétního NPC na jedné mapě.

Každá mapa si pamatuje umístění NPC a jejich pozice.

Nové umístění vzniká při databázovém vložení přímo jako `visible = false`.
Platí to pro přidání existující definice i pro rychlé vytvoření ve hře.

Vedoucí může umístění:

-   přidat na mapu,
-   přesouvat,
-   skrýt/odhalit,
-   **odebrat z mapy**.

`Odebrat z mapy` maže pouze umístění. NPC zůstává v globálním seznamu a může
být znovu přidáno na stejnou nebo jinou mapu.

### Smazání NPC

`Smazat NPC` je samostatná destruktivní akce nad globálním seznamem NPC.
V UI musí být jasně odlišena od `Odebrat z mapy` a musí mít potvrzení.

Smazání NPC odstraní také jeho mapová umístění. Pro MVP nevytváříme archiv,
koš ani undo.

### Visibility

Umístění NPC může být visible nebo hidden.

Vedoucí skryté NPC při přípravě a hře vidí. Hráči ho nemají vidět ani dostávat,
dokud není odhaleno. Hidden údaje nesmí být pouze schované v UI; player API a
realtime nesmí spoiler data posílat. Definice NPC a jejich mapová umístění
jsou oddělené entity.

Nevytváříme individuální visibility, stealth engine ani perception engine.

### Velikost NPC

Různá velikost NPC tokenů je **Později**. V budoucnu může drak zabírat
vizuálně více prostoru než goblin, ale v MVP to neřešíme.

## 28. Persistence a realtime

Kromě herních dat musí běžný refresh zachovat také platnou přihlášenou session
po dobu životnosti custom session tokenu. Session persistence používá
`sessionStorage`; token se při startu chráněné stránky ověřuje backendem.

Po reloadu nebo reconnectu musí zůstat důležitý stav:

-   postava a deník,
-   HP a zdroje,
-   XP,
-   inventář,
-   Studentský sešit,
-   aktivní mapa,
-   map-specific pozice tokenů,
-   NPC a jejich potřebný stav.

Ukládáme aktuální stav, nikoliv zbytečnou historii.

Persistence již existujících údajů zůstává zachována i při odložení
jejich dalšího UI. Útoky a kouzla budou podléhat stejnému požadavku na
persistenci při jejich pozdějším doplnění.

Nepotřebujeme:

-   historii pohybu tokenů,
-   dlouhodobou historii hodů.

Realtime používáme pro společný herní stav, ne pro presence uživatelů.

------------------------------------------------------------------------

## 29. Autosave

Deník používá jednoduchý autosave.

Pro Studentský sešit platí stejný autosave jako pro ostatní editovatelné
údaje, pokud je slučitelný se současným způsobem ukládání.

Uživatel může vidět nenápadné stavy:

-   Ukládám...
-   Uloženo
-   Nepodařilo se uložit

Nevytváříme version history, collaborative editor, Google Docs behavior
ani komplexní undo.

Implementace nemá bezdůvodně posílat request po každém stisku klávesy;
použije se jednoduché rozumné ukládání/debounce.

------------------------------------------------------------------------

## 30. Aktuální produktový scope

MVP zahrnuje:

Pro první ostrou session platí následující rozsah. Přesuny do **Později**
se týkají chybějícího UI a další implementace; nejsou požadavkem na odstranění
již existujících funkčních mechanik ani výpočtů používaných jinými funkcemi.

1.  jednoduché přihlášení předem vytvořených účtů + zachování platné session po refreshi,
2.  dvě role Hráč / Vedoucí,
3.  domovskou stránku Můj deník / Vstoupit do hry,
4.  jednoduchý seznam hráčů pro Vedoucího,
5.  jeden účet může mít více postav; každá postava má vlastní deník a token,
6.  plný průkaz s vždy viditelným základem a jednoduchou evidencí Inventáře
    a Studentského sešitu; jejich současná strukturovaná podoba je rozšířením
    priority **Důležité** popsaným v §19 a §35. Při zavedení řízené viditelnosti
    zůstaly Vlastnosti a záchranné hody viditelné;
    stávající Vlastnosti a záchranné hody zůstávají při zavedení řízené
    viditelnosti viditelné,
7.  portrét = token,
8.  read-only přístup Vedoucího k deníkům hráčů,
9.  autosave,
10. základní D&D 2014 pole,
11. rasa/povolání/zázemí bez character-builder automatiky,
12. vlastnosti a automatické modifikátory,
13. proficiency bonus,
14. saves + jednoduché automatické bonusy; save proficiency se odvozuje z `class_code`,
15. HP current/max + jednoduché +/-,
16. ruční AC + poznámka,
17. schopnosti jako název + poznámka,
18. XP + level a jednoduchý threshold hint; změna levelu zůstává ruční,
19. Studijní příručku podle §14 s implementovanými a akceptovanými mechanikami
    vlastností, zdatnosti a záchranných hodů; další témata a pravidla vyšších
    úrovní se doplňují podle session,
20. evidence Inventáře jako minimální požadavek; současné strukturované
    záznamy sdílené v průkazu a panelu jsou schváleným rozšířením priority
    **Důležité** podle §19 a §35 (hráč CRUD, Vedoucí read-only),
21. samostatné Příběhové pozadí a Studentský sešit; sešit je jedno volné textové pole pro herní poznámky, dítě jej edituje, Vedoucí čte read-only,
22. základní Markdown pouze pro Studentský sešit v rozsahu §15,
23. plný deník + kompaktní mapový panel nad stejnými daty,
24. mapa + tokeny + kostky + panel deníku; lokální zoom/pan a ovladač „Přizpůsobit mapu“ pro hráče i Vedoucího,
25. upload/příprava map Vedoucím,
26. generovaná čtvercová mřížka a nastavení velikosti pole,
27. knihovna připravených map pouze pro Vedoucího,
28. jedna aktivní mapa a realtime přepnutí hráčů,
29. hráčské tokeny s map-specific pozicemi; hráč může vlastní token přidat do aktivní mapy, odebrat a přesouvat,
30. drag/drop + snap na pole + synchronizace po dropu,
31. jednoduchý globální seznam NPC (jméno + volitelný obrázek),
32. přidání/odebrání NPC na konkrétní mapu přes samostatné mapové umístění,
33. map-specific pozice NPC + visible/hidden bez posílání hidden dat hráčům,
34. jednoduché kostky,
35. krátkodobý společný roll log,
36. persistence důležitého stavu a reconnect,
37. lokální pravítko po polích podle §23 bez ukládání, realtime ani automatické validace.

Systém společného ručního řízení viditelnosti mechanických částí podle §7
byl dokončen v prioritě **Důležité**, nikoliv jako nové povinné MVP.
Hráčům se změny projeví po obnovení stránky; automatická realtime
synchronizace viditelnosti zůstává **Později**.
------------------------------------------------------------------------

## 31. Výslovně mimo MVP

Toto je obranná zeď proti scope creepu:

-   fog of war,
-   chat,
-   audio/video,
-   animované kostky,
-   combat engine,
-   automatické útoky,
-   automatické damage,
-   automatické odvozování attack bonusu z vybavení,
-   movement validation,
-   pokročilé měření vzdáleností a automatická validace pohybu nebo dosahu
    (omezené lokální pravítko po polích je součástí MVP podle §23),
-   map drawing,
-   lights,
-   doors,
-   efekty,
-   složité mapové vrstvy,
-   komplexní NPC sheets,
-   quest manager,
-   item database,
-   bestiary,
-   plná spell database,
-   komplexní permissions,
-   třetí role,
-   self-registration,
-   uživatelský dashboard,
-   více kampaní,
-   automatické rests,
-   conditions systém,
-   inspiration,
-   death saves,
-   Hit Dice,
-   initiative tracker,
-   level-up wizard,
-   movement history,
-   dlouhodobá dice history,
-   continuous realtime drag,
-   online/offline presence,
-   grid offset/rotation/detection,
-   univerzální RPG engine,
-   další podrasová pravidla a jejich automatické aplikování (evidence
    schválených podras je popsána v §10),
-   feats,
-   alignment,
-   systém víry/božstva,
-   personality systém,
-   spell preparation,
-   různé velikosti NPC tokenů.

------------------------------------------------------------------------

## 32. Kritéria úspěchu produktu

První verze je úspěšná, pokud:

-   dítě se jednoduše přihlásí,
-   najde deník své zvolené postavy a chápe, kam postupně zapisovat informace,
-   vstoupí do hry,
-   vidí pouze aktuální mapu,
-   vidí ostatní postavy a viditelná NPC,
-   přidá vlastní token do aktivní mapy, přesouvá ho a může ho odebrat,
-   může otevřít deník bez opuštění mapy,
-   používá jednoduché kostky,
-   mění HP a další běžný stav v rozsahu první session,
-   edituje strukturovaný Inventář a Studentský sešit; Markdown používá pouze v sešitu,
-   Vedoucí může Inventář a Studentský sešit zobrazit read-only,
-   Vedoucí dokáže měnit scénu,
-   Vedoucí dokáže rozmísťovat hráče a NPC,
-   důležité změny se synchronizují bez reloadu,
-   reload/reconnect nezničí důležitá data.

Nejdůležitější kritérium:

> **Během hry děti řeší D&D a příběh, ne webovou aplikaci.**

------------------------------------------------------------------------

## 33. Rizika

### Kritické

**Realtime synchronizace**\
Musí být ověřena velmi brzy na minimálně dvou skutečných klientech.

**Deadline 20 dní**\
Plánujeme přibližně 4 h/den. Rezerva se nepoužívá k rozšiřování scope.

### Vysoké

**Scope creep**\
Jednotlivé „malé" VTT funkce mohou dohromady vytvořit nový Foundry.

**Deník → character builder / rules engine**\
Struktura a jednoduchá matematika ano; automatizace pravidel ne.

**AI/Codex overengineering**\
Malé tickety, minimum abstrakcí a závislostí, pochopitelný kód.

### Střední

**Velké mapy/AI obrázky**\
Mohou ovlivnit načítání a výkon. MVP proto omezuje upload na 50 MB a 6144 × 6144 px;
automatické zpracování obrázků nyní nepřidáváme.

**Persistence vs. realtime**\
Je nutné jasně oddělit trvalý stav od krátkodobých událostí.

**Hidden NPC a inactive maps**\
Spoiler data nemají být pouze schovaná v UI; hráči je nemají dostávat.

**Autosave**\
Musí být spolehlivý, ale jednoduchý.

------------------------------------------------------------------------

## 34. Historická roadmapa prvních 20 dní

Tato sekce zachovává původní plánovací rámec prvních 20 dní. Je historickým
plánem, nikoli soupisem aktuální implementace, výsledků ani backlogu.
Aktuální produktový stav je popsán v §§7–32 a §35. Původní požadavek zde
záměrně ponechává Inventář jako jedno volné textové pole a Markdown pro
Inventář a Studentský sešit; pozdější strukturovaná implementace Inventáře
je popsána v §19 a má prioritu Důležité.

### Dny 1--3 --- Technický spike

-   repo,
-   minimální frontend,
-   deployment,
-   backend/realtime,
-   jedna mapa,
-   jeden token,
-   dva klienti.

**GO/NO-GO:** Klient A přesune token a klient B změnu uvidí.

Pokud ne, řešíme architekturu/realtime, nikoliv CSS.

### Dny 4--7 --- Mapa

-   PNG mapa,
-   čtvercová mřížka,
-   nastavení velikosti pole,
-   zoom/pan,
-   tokeny,
-   drag/snap,
-   realtime,
-   map-specific pozice,
-   více map,
-   aktivní mapa.

### Dny 8--11 --- Deník

-   identita včetně samostatného Zázemí / Background,
-   atributy,
-   saves a zachování existujících výpočtů,
-   HP/AC,
-   XP/level,
-   schopnosti,
-   Inventář jako strukturované záznamy; původní volný text zůstává historicky uložen,
-   Studentský sešit jako jedno volné textové pole a Příběhové pozadí,
-   základní Markdown pouze pro Studentský sešit,
-   ukládání/autosave.

Chybějící UI a další implementace funkcí uvedených v §35 jako **Později**
neblokují dokončení této etapy pro první session.

### Dny 12--14 --- Herní obrazovka a integrace

-   Studijní panel na mapě,
-   kostky,
-   roll log,
-   NPC,
-   visibility podle dosažitelné složitosti,
-   role/oprávnění.

### Dny 15--17 --- Integrační testování

Testovat více browserů, účtů a ideálně zařízení:

-   současný pohyb,
-   změna aktivní mapy,
-   reload,
-   reconnect,
-   editace deníku,
-   současné hody,
-   NPC,
-   oprávnění a spoiler data.

### Dny 18--19 --- Feature freeze

Žádné nové funkce.

Pořadí oprav:

1.  Critical
2.  Functional
3.  UX
4.  Cosmetic

### Den 20 --- Release candidate

-   smoke test,
-   reálné účty,
-   reálné mapy,
-   reálné postavy/NPC,
-   kontrola persistence,
-   kontrola realtime,
-   příprava první session.

Pokud jsme pozadu, **škrtáme funkce; nezvětšujeme scope**.

------------------------------------------------------------------------

## 35. Prioritizace a stav backlogu

### MVP

Bez toho první použitelná verze nedává smysl nebo zásadně selže při
hraní.

### Důležité

Vysoká hodnota, ale první session může proběhnout bez toho.

Společné ruční zpřístupňování implementovaných mechanických částí
Studentského průkazu Vedoucím podle §7 je dokončené, se změnami dostupnými
hráčům po obnovení stránky. Nejde o rozšíření povinného MVP a požadavek
na serverovou autorizaci Studentského průkazu zůstává zachován.

Dovednosti jsou implementované v `main` a jejich UI a výpočty jsou
mergnuté. Dřívější pracovní větev `feature/character-skills` se už
neuvádí jako rozpracovaný stav.

EXPERTISE-01, EXPERTISE-02, EXPERTISE-03, EXPERTISE-ACTIVATION-01,
SKILL-COUNT-01, GUIDE-SKILL-01, GUIDE-SKILL-01-FIX-01/02, GUIDE-SKILL-02
a GUIDE-SKILL-02-FIX-01 jsou dokončené a akceptované. Třístavový model,
počítadlo, výukový obsah, legenda a kontextové odkazy již nejsou pouze návrhem.

Dokončené a akceptované jsou RULES-TEST-01; GUIDE-CONTENT-AUDIT
(v kontrolovaném rozsahu), GUIDE-CONTENT-FIX-01, GUIDE-02C–F; ABILITY-01–05
a ABILITY-UX-01. Akceptace GUIDE-02C/D/E/F: 18/18, 30/30, 30/30 a 35/35;
GUIDE-CONTENT-FIX-01: 10/10 PASS.

Rozšíření Schopností s prioritou **Důležité** je dokončené a akceptované:

- ABILITY-01 – datový kontrakt, ochrana a zachování dat,
- ABILITY-02 – počítadla ve Studentském průkazu,
- ABILITY-03 – připomínky ve Studentském průkazu,
- ABILITY-04 – čerpání ve Studijním panelu,
- ABILITY-05 – připomínky během hry a Nezapomeň!,
- ABILITY-UX-01 – prioritní zobrazení schopností s počítadlem ve Studijním panelu.

Otevřené navazující tickety:

- GIT-CHECKPOINT-03 – uzavření vývojové etapy.

DOC-AUDIT-01 je akceptovaný; DOC-UPDATE-03 je zpracovaný a čeká na kontrolu dokumentu.

Původní pracovní názvy ABILITY-RESOURCE-01, ABILITY-REMINDER-01 a
ABILITY-PANEL-01 jsou nahrazené tímto rozdělením. Automatické odpočty,
automatické vyhodnocování, situační bonusy, katalog schopností a realtime
synchronizace zůstávají mimo rozsah.

Spell sloty podle §18 jsou implementované a ověřené. Katalog kouzel,
filtrování a úplné herní karty zůstávají **Později**; úplná pravidlová
nápověda Studijní příručky a její propojení (SLOT-05) ještě vyžadují akceptaci.

Strukturovaný Inventář podle §19 je prioritou **Důležité**, implementovaný,
živě akceptovaný, mergnutý do `main` (3e49be1) a nasazený v produkci.
Předměty jsou samostatné serverově autorizované záznamy sdílené mezi
Studentským průkazem a Studijním panelem, Vedoucí je pouze čte.

Otevřené důležité ověřovací tickety:

- RULES-GAP-01 – úplné ověření tabulek kouzelných pozic pro relevantní povolání a úrovně,
- RULES-GAP-02 – ověření ručních korekcí kouzelných pozic při změně povolání.

RULES-GAP-03 – přímé automatické porovnání shody údajů stejné postavy v obou pohledech – má prioritu **Později**.
SLOT-05 (úplná pravidlová nápověda a propojení) zůstává bez doložené úplné akceptace.
Katalog kouzel a další odložené mechaniky zachovávají priority uvedené v příslušných sekcích.

RULES-TEST-01 je dokončený a akceptovaný. Sady pokrývají 20 podporovaných
hodnot vlastností, proficiency bonus pro 20 úrovní, hranice XP včetně
sousedních hodnot a zachování ruční změny úrovně; příslušné automatické sady
3/3 PASS podle předchozí akceptace.

ABILITY-01–05 byly dokončeny, akceptovány a nasazeny 7. 12. 2026:
implementace `13f5eef`, PR #41 / merge `6c5416e`, ručně aplikovaná migrace
`20261201120000_character_feature_extensions.sql`, DB pre/post kontroly
8/8 PASS, 12 postav a 5 schopností zachováno, shodný otisk
`c5e30af3eb0d126dc4a2853f3620c02a`, Node sady 12/12 PASS a integrovaná
produkční UAT 52/52 PASS. DB kontroly byly read-only a nenahrazují úplné
SQL integrační ani negativní autorizační testy.

ABILITY-UX-01 bylo dokončeno, akceptováno a nasazeno 10. 12. 2026:
commit `2020add`, AC 9/9 PASS, Node 12/12 PASS, manuální akceptace a
produkční retest 4/4 PASS. Automatický browserový test
`game-layout-recovery.cjs` byl **NOT RUN**.

### Později

Řešit až podle zkušeností ze skutečného hraní.

Aktuálně sem patří například:

-   automatická realtime synchronizace viditelnosti mechanických částí
    Studentského průkazu a Studijního panelu; současné realtime kanály
    nemají potřebná oprávnění a pro první použití stačí obnovení stránky,
-   katalog kouzel podle §17; spell sloty jsou vedené v prioritě **Důležité**,
-   Speed (rychlost),
-   Initiative (iniciativa),
-   Passive Perception (pasivní vnímání),
-   jazyky,
-   samostatná evidence proficiencies,
-   defenses/resistances (odolnosti a další obrany),
-   samostatný seznam útoků / combat items,
-   Hit Dice,
-   temporary HP,
-   pinch zoom a fullscreen mapy,
-   různé velikosti NPC tokenů,
-   další témata Studijní příručky podle průběhu session a případné
    vyhledávání či další navigační pomůcky podle skutečné potřeby (§14),
-   další pohodlné funkce potvrzené reálnou potřebou.

Tyto položky nejsou podmínkou první session. Odklad se týká chybějícího UI
a další implementace; již existující funkční mechaniky, data a výpočty
používané jinými funkcemi zůstávají zachovány.

### Budoucnost

Nyní neřešit.

Patří sem zejména funkce směřující k plnohodnotnému VTT, komplexní
automatizaci pravidel nebo rozšiřování produktu mimo aktuální kampaň.

**Budoucnost – vzdálená:** automatické mechanické účinky předmětů,
equipment rules a další pravidlová automatizace. Strukturovaný inventář už
není v této kategorii; patří do priority **Důležité**.

------------------------------------------------------------------------

## 36. Pravidlo pro změnu scope

Každý nový požadavek musí odpovědět:

1.  Jaký konkrétní problém řeší?
2.  Kdo tento problém má?
3.  Jak často nastává?
4.  Co se stane, když ho před první session nevyřešíme?
5.  Jaké je nejmenší možné řešení?
6.  Pomáhá dítěti hrát/učit se D&D, nebo znovu vyrábíme Foundry?

Pokud funkce není potřebná pro první session, standardní výsledek je
**Později**.

------------------------------------------------------------------------

## 37. Otevřená produktová rozhodnutí

Následující budoucí otázky zatím neřešíme. Současná implementace zůstává
beze změny; vrátíme se k nim až při konkrétní potřebě podle §36:

- budoucí způsob výběru a přepínání mezi více postavami na jednom účtu,
- případná jednoduchá pomůcka ke generování hodnot vlastností,
- potřeba dalších záložek Studentského průkazu nad rámec současných Průkaz /
  Kouzla / Inventář / Sešit.

Další nevyřešené ověřovací úkoly jsou vedené v backlogu §35.

------------------------------------------------------------------------

## 38. Zlatá pravidla projektu

1.  **Dítě nemá ovládat VTT. Má hrát D&D.**
2.  **Aplikace nabízí. PJ instruuje. Dítě provádí.**
3.  **Automatizujeme rutinní matematiku, ne hraní.**
4.  **Jednu informaci zadáváme pokud možno pouze jednou.**
5.  **Strukturu poskytuje aplikace. Obsah dodává PJ a zapisuje hráč.**
6.  **Deník není character builder ani rules engine.**
7.  **Web = mechanická podpora a Studentský sešit pro online hraní;
    papír = příběh, lore, škola a vlastní dlouhodobé zápisky.**
8.  **Neimplementujeme mechaniku jen proto, že existuje v D&D.**
9.  **Kostky simulují fyzickou kostku. Nic víc.**
10. **PJ řídí scénu. Hráč řídí svou postavu.**
11. **Synchronizujeme herní stav, ne stav uživatelů.**
12. **Ukládáme aktuální stav, ne zbytečnou historii.**
13. **AI/Codex implementuje naše rozhodnutí; nerozhoduje za nás scope.**
14. **Funkční a jednoduché řešení má přednost před dokonalým.**
15. **Za 20 dní potřebujeme hratelnou aplikaci, ne hotovou platformu.**

------------------------------------------------------------------------

## 39. UI/UX směr

FE polish nemění produktové chování ani herní mechaniky.

### Globální vizuální směr

Schválený vizuální směr celé aplikace je:

> **Královská fantasy akademie.**

Akademický atlas / školní registr magické akademie zůstává doplňkovou
inspirací pro informační plochy, nikoliv jediným hlavním stylem.

Vizuální referencí je schválený návrh akademie **Academia Magna Illistrass**.
Reference neurčuje přesný layout ani se nekopíruje 1:1. Slouží jako vodítko
pro celkový vizuální jazyk aplikace:

-   světlé pergamenové pozadí,
-   inkoustová modř a tlumené zlato,
-   heraldický erb akademie, astrologický kruh a heraldická stuha,
-   fantasy medailony a rámečky klikacích karet,
-   panorama akademie a boční architektonické dekorace,
-   jemné dělení informačních sekcí s doplňkovou akademicko-kartografickou inspirací,
-   kombinace výraznějšího serifového písma pro titulky a dobře čitelného
    běžného písma pro obsah a ovládací prvky.

Atmosféra má připomínat královskou fantasy akademii. Školní registr,
atlas, archivní karta nebo studijní záznam doplňují charakter informačních
ploch. Aplikace nemá působit jako moderní SaaS/admin dashboard.

### Použití napříč aplikací

Tento vizuální jazyk je globální směr pro:

-   `character.html`,
-   `index.html`,
-   okolní UI `game.html`,
-   tlačítka, panely, navigaci a studijní informační plochy.

Samotný **map-space je herní obsah**. Nemá se kvůli vizuálnímu sjednocení
přebarvovat, filtrovat ani měnit jeho souřadnicová či drag logika.

Studijní příručka má po GUIDE-01, GUIDE-02A–F a GUIDE-CONTENT-FIX-01
dokončený a akceptovaný obsah první úrovně; další rozšiřování se řídí §14
a backlogem v §35.

Styl se zavádí postupně:

1.  Login a homepage hráče i Vedoucího (`index.html`) jsou vizuálně
    dokončené a prošly vizuální a funkční akceptací. Sekce Hráči, Mapy a NPC
    Vedoucího používají kompaktní akademické řádky, sjednocené formuláře a
    významovou barevnou hierarchii akcí.
2.  Vizuální podoba záložky Průkaz v `character.html` byla produktově
    schválena; Inventář a Sešit se sjednocují se stejným rámem. Read-only
    náhled Vedoucího používá výšku skutečného obsahu a dvojjazyčné popisky
    Vlastností se zalamují uvnitř karet.
3.  Herní obrazovka (`game.html`) je implementovaná a obsahuje akademické
    vizuální úpravy. Kompletní samostatná vizuální akceptace celé obrazovky
    není doložena; tato formulace nevytváří nový požadavek na redesign.

Na `main` je součástí schváleného charakterového UI také mobilní uspořádání
Úroveň/XP/HP/AC jako 2 × 2 a Vlastností jako 2 sloupce × 3 řady.
Desktopové rozložení zůstává beze změny.

Zachováváme existující navigaci a dvě klikací karty hráče a čtyři klikací
karty Vedoucího podle §5. Vizuální sjednocení nepřidává nové funkce ani
nemění priority otevřených funkčních a bezpečnostních úkolů MVP.

### Preferujeme

-   jasnou vizuální hierarchii,
-   teplý světlý základ místo mintového admin vzhledu,
-   serifové titulky / názvy sekcí v rozumné míře,
-   velmi čitelný běžný text a formulářové prvky,
-   jemné rámečky místo množství moderních „card“ boxů,
-   konzistentní spacing,
-   dostatečně velké click/tap targets,
-   viditelné hover/focus/disabled/error stavy,
-   tlumené heraldické akcenty,
-   jednoduché symboly jako orientační pomůcku,
-   read-only režim, který působí jako záznam / přehled, ne jako formulář,
-   záložky Studentského průkazu, které mohou připomínat jednoduché
    archivní/indexové záložky.

### Nechceme

-   těžké pergamenové textury přes celé UI,
-   dekorativní fantasy rámy, které zhoršují čitelnost nebo použitelnost,
-   ornamentální přeplácanost,
-   špatně čitelné fantasy fonty,
-   šest křiklavých barev pro šest vlastností,
-   výrazné gradienty a efekty,
-   CSS framework jen kvůli vzhledu,
-   nový JS framework,
-   design system jako samostatný projekt,
-   animace pouze pro efekt,
-   velké změny layoutu bez UX důvodu.

Přesné hex hodnoty nejsou produktové rozhodnutí. Mohou se iterativně
upravovat podle reálného vzhledu a čitelnosti.

Referencí pro další vizuální sjednocení jsou schválený login, homepage
a aktuální vizuálně schválená záložka Průkaz. V `character.html` se používá
světlé okolí stránky, tmavomodrý rám obsahu, světlý pergamen, tlumené
zlato a Cormorant Garamond pro výraznější titulky. Výrazné ornamenty
používáme účelně; nevytváříme dekorace na úkor čitelnosti a ovládání.

------------------------------------------------------------------------

## 40. Jak tento dokument používat

Tento dokument je hlavní produktový zdroj pravdy pro projekt.

Při novém rozhodnutí:

-   nejprve zkontrolovat, zda už zde není vyřešeno,
-   pokud nový požadavek odporuje briefu, konflikt pojmenovat,
-   rozhodnout, zda jde o vědomou změnu scope,
-   významná schválená rozhodnutí do briefu doplnit,
-   staré rozhodnutí nepřepisovat bez vědomého rozhodnutí.

Implementační detaily a jednotlivé Codex tickety mají být vedeny
odděleně. PROJECT_BRIEF nemá postupně bobtnat do technické dokumentace
celé aplikace.

### Pravidlové zdroje a způsob spolupráce

- Produktový zdroj pravdy je tento brief. Codex implementuje schválené malé
  tickety; nerozhoduje o scope ani prioritách. Výukový obsah dostává jako
  kompletní schválené texty.
- Pravidlovým základem je D&D 5e (2014). Primárním zdrojem je lokální
  `PHB_5e_sahy.pdf`; `Uvodni_sada_pravidla_v1.10.pdf` je doplňkový zdroj.
  Při rozporu má přednost PHB a rozpor se zaznamená. Nečitelnou nebo
  neověřitelnou pasáž označíme, nevymýšlíme potvrzení.
- Zachováváme zavedenou aplikační terminologii a dvojjazyčné názvy.
  V nových textech pro děti používáme označení „vedoucí kroužku“; role ani
  existující texty se globálně nepřejmenovávají.
- PDF příručky a `artifacts/` jsou lokální a ignorované Gitem; PDF se
  nepřidávají do veřejných souborů ani verzovaného textu.
- Git operace včetně indexu/commitu/mergu/pushu a aplikování produkčních
  migrací provádí uživatel ručně. Cloudflare automaticky nasazuje z `main`.
- Používáme dostupné automatické testy a manuální akceptaci; nevytváříme
  testovací prostředí bez konkrétního důvodu. Neprovedený test označíme
  `NOT RUN`; chybějící historický důkaz označíme jako nedostupný, nikoli
  jako domyšlený výsledek.
