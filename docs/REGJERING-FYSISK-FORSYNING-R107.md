# R10.7 – fysiske produksjonsreferanser for mat

Norge 2025. Fire SSB-tabeller og én Fiskeridirektoratet-tabell. Kildeplan, ingen nye verdier godkjent. Fiskeridirektoratets API-endepunkt er en kandidat som må bekreftes av importen. Kildene må ikke summeres på tvers av produkt- og vektgrunnlag. Ingen automatisk omregning fra kroner, eller fra avling per areal til totalproduksjon. Ingen lokal allokering, arbeidstid eller selvforsyningsgrad.

- MAT-01: [07479 – Kornavling (1 000 tonn)](https://www.ssb.no/statbank/table/07479/). Avling, ikke spiselig mengde. Kornarter og totaler overlapper.
- MAT-01: [07480 – Avling per dekar (kg)](https://www.ssb.no/statbank/table/07480/). Avling per areal, ikke totalproduksjon.
- MAT-03: [03551 – Slakt godkjent til folkemat, etter type slakt (tonn)](https://www.ssb.no/statbank/table/03551/). Godkjent slaktevekt, ikke spiselig sluttprodukt eller forbruk.
- MAT-01: [13648 – Potet- og grovfôravlinger](https://www.ssb.no/statbank/table/13648/). Avling og areal er ulike størrelser; grovfôr er ikke mat til mennesker.
- MAT-02: [A06001 – Salg av oppdrettet fisk, bløtdyr, krepsdyr, pigghuder og alger](https://statistikkbanken.fiskeridir.no/PxWeb/pxweb/no/Fiskeridirektoratet/Fiskeridirektoratet__A_Akvakultur__A_06_Salg/A06001.px/). Solgt mengde, ikke total biologisk produksjon eller norsk forbruk. Fisk i rundvekt etter sulting og bløgging; artsgrupper kan overlappe.

Fangststatistikk for norske fartøy og fysisk import/eksport etter HS-varenummer krever egne avgrensede uttrekk. Fiskeridirektoratets data er underlagt [NLOD](https://data.norge.no/nlod/no/2.0). SSB-metadata og original rådata med enheter og kontrollsummer bevares. For fysisk forsyning må produksjon, handel og lagerendring være sammenlignbare i produktklassifikasjon, vektgrunnlag, periode og geografisk grense. Fôr, svinn, ikke-matbruk og eventuell bearbeiding må skilles før spiselig mengde beregnes.

## Første importresultat og API-reparasjon

[Kjøring 48278809797](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48278809797): fire SSB-tabeller, 21 numeriske celler, ingen manglende. Alle 21 er bevart i [fysisk referanseregister](REGJERING-NASJONALE-FYSISKE-REFERANSER-R107.json). Syv av disse er avling per dekar, ikke total fysisk masse. 341 + 21 = 362 unike referanseverdier på tvers av pakkene. Akvakultur feilet HTTP 400 ved kandidatendepunkt. Ny løsning bruker den offentlige API-katalogens mappetre, avgrenser til akvakultur/salg og krever entydig A06001. Ny kjøring må bekrefte faktisk API-metadata, kvantum og enhet. Ingen estimerte erstatningsverdier.

## Bekreftet API-adresse og dimensjoner

[Kjøring 48279137266](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48279137266) bekrefter alle fire SSB-uttrekk på nytt, med identiske kontrollsummer. API-katalogen fant [A06001](https://statistikkbanken.fiskeridir.no/PxWeb/api/v1/no/Fiskeridirektoratet/A_Akvakultur/A_06_Salg/A06001.px). Metadata ble mottatt, men ble avvist fordi dimensjonene er År, Art. og Statistikkvariabel. Importen støtter nå akkurat dette skjemaet for A06001. Celleleseren bevarer originale koder og henter enhet fra riktig måledimensjon. Ingen nye akvakulturverdier godkjent før ny import.

## Fullført import

[Kjøring 48279575868](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48279575868): 28/28 tester, 5/5 tabeller, 35 numeriske celler, ingen manglende. SSBs 21 referanser har identiske rådatakontrollsummer. 14 nye A06001-referanser fra Fiskeridirektoratet er lagret med originale år-, art- og målekoder, tonn, status og kontrollsum. Totalt 376 unike referanseverdier på tvers av pakkene. Solgt akvakulturmengde holdes adskilt fra fangst og jordbruksproduksjon. Ingen beregnet selvforsyning eller arbeidstid. Fangststatistikk gjenstår.
