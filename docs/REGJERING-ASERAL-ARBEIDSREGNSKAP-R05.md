# Åseral R05 – arbeidsregnskap og kompetanse

Kildeoppslag 7. desember 2026. Referanseeksempel, ikke valgt pilot. Se [R01](REGJERING-LOKAL-REFERANSE-ASERAL.md) og [maskinlesbart register](REGJERING-ASERAL-ARBEIDSREGNSKAP-R05.json).

## Pendling og sysselsetting

SSBs Kommunefakta (tabell 11616) bekrefter R01: 191 utpendlere og 255 innpendlere i 2025, netto +64. De to indikatorene gjenbrukes via R01, ikke som nye observasjoner. KommuneProfilen viser 513 sysselsatte etter bosted i 2025. Betinget av samme aldersavgrensning og uttakstidspunkt gir 513 − 191 = 322 bosatte som arbeider i kommunen; 322 + 255 = 577 sysselsatte etter arbeidssted. Dette stemmer med næringstabellens total, men **sektortabellen viser 580**. Avviket på 3 er uavklart. Ikke normaliser eller fordel avviket; primæruttrekk fra SSB gjenstår. Direkte API-oppslag på 11616 var utilgjengelig.

| ID | Indikator | Verdi | Enhet | Kilde |
| --- | --- | ---: | --- | --- |
| W01 | Sysselsatte etter bosted | 513 | personer | S2 |
| W02 | Sysselsatte per 100 innbyggere (alle innbyggere) | 56,7 | prosent | S2 |
| W03 | Sysselsettingsandel 20–66 år | 82,2 | prosent | S2 |
| W04 | Sysselsettingsandel 15–74 år | 74,6 | prosent | S2 |
| W05 | Sysselsettingsandel 15–19 år | 50,9 | prosent | S2 |
| W06 | Sysselsettingsandel 20–24 år | 83,1 | prosent | S2 |
| W07 | Sysselsettingsandel 25–39 år | 87,8 | prosent | S2 |
| W08 | Sysselsettingsandel 40–54 år | 81,3 | prosent | S2 |
| W09 | Sysselsettingsandel 55–66 år | 78,4 | prosent | S2 |
| W10 | Sysselsettingsandel 67–74 år | 35,1 | prosent | S2 |
| W11 | Sysselsatte etter arbeidssted, næringsstruktur | 577 | personer | S3 |
| W12 | Sysselsatte etter arbeidssted, sektortabell | 580 | personer | S4 |
| W13 | Statlig sektor | 3 | personer | S4 |
| W14 | Fylkeskommunal sektor | 0 | personer | S4 |
| W15 | Kommunal sektor | 189 | personer | S4 |
| W16 | Privat sektor (kildens kategori) | 388 | personer | S4 |
| W17 | Grunnskolenivå | 159 | personer | S5 |
| W18 | Videregående nivå | 389 | personer | S5 |
| W19 | Fagskolenivå | 26 | personer | S5 |
| W20 | Universitet/høgskole, kort | 138 | personer | S5 |
| W21 | Universitet/høgskole, lang | 36 | personer | S5 |
| W22 | Uoppgitt/ingen fullført utdanning | 3 | personer | S5 |

## Kilder og avgrensninger

- S1: [SSB Kommunefakta – pendling](https://www.ssb.no/kommunefakta/aseral). primærkilde. Periode: 2025.
- S2: [KommuneProfilen – yrkesdeltakelse, SSB-basert](https://kommuneprofilen.no/Profil/Sysselsetting/Bench/yrk_alt_bench.aspx). sekundærkilde; primæruttrekk gjenstår. Periode: 2025.
- S3: [KommuneProfilen – næringsstruktur, SSB-basert](https://kommuneprofilen.no/Profil/Sysselsetting/Bench/syss_struktur_bench.aspx). sekundærkilde; primæruttrekk gjenstår. Periode: 2025.
- S4: [KommuneProfilen – sektorfordeling, SSB-basert](https://www.kommuneprofilen.no/Profil/Sysselsetting/Bench/syss_sektor_bench.aspx). sekundærkilde; totalavvik mot andre tabeller må avklares. Periode: 2025.
- S5: [SSB Kommunefakta – utdanningsnivå](https://www.ssb.no/kommunefakta/aseral). primærkildens indekserte diagramtabell; år ikke eksplisitt synlig i diagrammet. Periode: ikke eksplisitt angitt i diagramutdrag.
- S6: [SSB 09429 – utdanningsnivå](https://www.ssb.no/statbank/table/09429/). primærkildens tabellutdrag viser total 751, detaljuttrekk gjenstår. Periode: 2025 (siste år i tabellen).

Utdanningsfordelingen summerer til 751 og samsvarer med SSB-tabell 09429s viste total. Diagramutdraget viser ikke eksplisitt år; avstem mot et direkte detaljuttrekk før bruk i et 2025-regnskap. Dette er befolkningens utdanningsnivå, ikke antall yrkesaktive med spesifikke kvalifikasjoner. Sektortallene summerer til 580 innen sin egen tabell, men skal ikke kobles til totalen 577. Næringsfordelingens prosenttall er ikke ført inn før primæruttrekk, blant annet fordi visningen ikke viser alle næringskategoriene.

## Arbeidstimer i Paradismodellen

R01s illustrative scenario: 896 innbyggere, 62 % mulige bidragsytere, 555 personer etter avrunding ned, 12,5 timer per uke og 52 uker = 360 750 timer/år. Dette er ikke ekstra ledig arbeidstid, målt samfunnsarbeid eller en pålagt arbeidsnorm. Rettigheter skal ikke betinges av registrert arbeid. Ikke anta at ikke-sysselsatte er tilgjengelige, eller at arbeidstakere kan flyttes fra eksisterende oppgaver uten å miste tjenester.

Neste trinn: kartlegg arbeidstid (SSB [12540](https://www.ssb.no/statbank/table/12540)), næring og sektor ([13472](https://www.ssb.no/statbank/table/13472)), fagfelt ([11615](https://www.ssb.no/statbank/table/11615)) samt dokumenterte bemannings- og tjenestebehov. Registrer aggregert faktisk utførte timer, nødvendige oppgaver, kompetansekrav, frivillig omstilling og netto merbehov med samme avgrensning. Alle ukjente timer forblir nullverdi (ukjent). Ingen persondata, ingen automatisk kapasitetsimport.
