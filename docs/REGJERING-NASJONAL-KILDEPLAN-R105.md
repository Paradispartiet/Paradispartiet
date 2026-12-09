# R10.5 – nasjonale og eksterne ressurser

Nasjonal kontekst, referanseår 2025. Tre SSB-tabeller og to kildeinnganger hos Fiskeridirektoratet. Ikke en måling av Åserals andel. Ingen nasjonale tall importert eller godkjent ennå. SSBs eldre fiskeri- og akvakulturserier er avsluttet; [fiskeristatistikk](https://www.ssb.no/jord-skog-jakt-og-fiskeri/statistikker/fiskeri) og [akvakulturstatistikk](https://www.ssb.no/jord-skog-jakt-og-fiskeri/statistikker/fiskeoppdrett) henviser til Fiskeridirektoratet. Fiskeridirektoratets egne uttrekk krever separat import og er kun kildeplan her.

- DIG-01: [07345 – Solgt produksjon av varer for store juridiske enheter i industri, etter 2-sifret Prodcomkode](https://www.ssb.no/statbank/table/07345/). Solgt produksjon er ikke samlet fysisk produksjon, lokal forsyning eller arbeidsinnsats.
- DIG-01, MAT-02: [08819 – Utenrikshandel med varer etter tresifret SITC](https://www.ssb.no/statbank/table/08819/). Import og eksport i kroner, ikke fysisk selvforsyningsgrad. Varegrupper kan inneholde flere produkter.
- VER-05: [14669 – Offentlig forvaltnings utgifter etter sektor, art og formål](https://www.ssb.no/statbank/table/14669/). Formål, art og sektor kan overlappe. Ikke summer totaler og delgrupper eller utled arbeidstimer fra kroner.

- MAT-02: [Salg av oppdrettet fisk, bløtdyr, krepsdyr, pigghuder og alger](https://statistikkbanken.fiskeridir.no/PxWeb/pxweb/no/Fiskeridirektoratet/Fiskeridirektoratet__A_Akvakultur__A_06_Salg/A06001.px/).
- MAT-02: [Offisiell fangststatistikk](https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/fangst).

Import bevarer rådata, metadata, eksakte cellekoder, enheter, kontrollsummer og manifest. Avviser geografiske dimensjoner inntil eksplisitt avgrensning er kontrollert; ingen automatisk valg av fylke eller kommune. Fullt uttrekk i artefakt, begrenset logg. Ingen summering av alternative totaler, ingen beregnet lokal selvforsyning eller arbeidsinnsats. Oppgavene skal fortsatt skille nasjonal kapasitet, faktisk lokal leveranse og allokert arbeidstid. Ingen personopplysninger.

## Importresultat

[Kjøring 48166479209](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48166479209): 22/22 tester, 3/3 tabeller, 3336 celler (2039 numeriske, 1297 manglende). [90 valgte kildeceller](REGJERING-NASJONALE-REFERANSER-R105.json) lagres fra verifiserte logger: 19 industri, 49 vareimport og 22 offentlig forvaltning. Offentlig forvaltning begrenses til lønnskostnader og kjøp av varer/tjenester, alle formål og hovedformål. Ikke totale offentlige utgifter. Importutvalget inkluderer ikke eksport; eksport ligger i fullt uttrekk, men må kontrolleres separat. Fiskeridirektoratet ennå ikke importert. Handel med fisk er ikke fangst eller akvakulturproduksjon. Ingen sum på tvers av ulike regnskapsgrenser. Ingen lokal allokering eller faktisk arbeidstid.
