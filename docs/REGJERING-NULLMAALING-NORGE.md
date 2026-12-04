# Ressursregnskap G01 – første nasjonale nullmåling

Kildekontroll 4. desember 2026. Dette er første del av nullmålingen, ikke en fullstendig felles måledato eller kapasitetsanalyse. Se [regnskapsstruktur](REGJERING-RESSURSREGNSKAP.md).

| ID | Indikator | Verdi | Enhet | Referanseperiode | Status | Kilde |
| --- | --- | ---: | --- | --- | --- | --- |
| N01 | Befolkning | 5646598 | personer | 30.09.2026 | observert | S1 |
| N02 | Befolkning | 5627400 | personer | 01.01.2026 | observert | S1 |
| N03 | Boligbestand, bebodd og ubebodd | 2762504 | boliger | 01.01.2026 | observert | S2 |
| N04 | Netto endring i registrert boligbestand | 18761 | boliger | 2025–2026 | observert | S2 |
| N05 | Sysselsatte, AKU 15–74 år | 2952000 | personer | 3. kvartal 2026 | statistisk estimat | S3 |
| N06 | Arbeidsstyrke, AKU 15–74 år | 3090000 | personer | 3. kvartal 2026 | statistisk estimat | S3 |
| N07 | Kraftproduksjon | 161,8 | TWh | 2025 | observert | S4 |
| N08 | Nettoeksport av strøm | 22,8 | TWh | 2025 | observert | S4 |
| N09 | Elektrisitet brukt i boliger | 37,9 | TWh | 2025 | observert | S4 |
| N10 | Selvforsyningsgrad, mat på energibasis | 40,7 | prosent | 2025 | foreløpig estimat | S5 |
| N11 | Selvforsyningsgrad korrigert for importert kraftfôr | 35,7 | prosent | 2025 | foreløpig estimat | S5 |
| N12 | Dekningsgrad inklusive eksport | 78,3 | prosent | 2025 | foreløpig estimat | S5 |

## Beregninger med oppdatert folketall

Alle beregninger bruker N01 og eksisterende modellparametere. Det gamle 5,5-millionersscenarioet beholdes for sporbarhet. Dette er avledede planleggingstall, ikke målte ressursgap.

| Beregning | Formel | Resultat |
| --- | --- | ---: |
| Forenklet samlet boligrettighetsareal | N01 × 60 m² | 338 795 880 m² |
| Matenergi, nedre scenario | N01 × 2300 × 365 | 4 740 319 021 000 kcal/år |
| Matenergi, øvre scenario | N01 × 2600 × 365 | 5 358 621 502 000 kcal/år |
| Illustrativ helseramme | N01 × 40 000 kr | 225 863 920 000 kr/år |
| Illustrativ boligdriftsenergi | boligrettighetsareal × 60 kWh/m²/år | 20,3277528 TWh/år |

## Hva tallene ikke viser

- Bolig: N03 og N02 har samsvarende referansedato, men registrert boligantall er ikke tilgjengelig areal. N04 er endring i registrerte enheter, ikke netto m²; registreringstidspunkt kan påvirke endringen. Husholdningsfordelt areal og behov må utredes før en mangel kan beregnes.
- Arbeid: AKU måler arbeidsmarkedsstatus, ikke disponibel samfunnsinnsats. Antatt 3,4 millioner bidragsytere er fortsatt et ubekreftet scenario. Neste uttrekk er utførte timeverk etter næring fra nasjonalregnskapet, tabell 09174 (S6). Avklar kompetanse, ubetalt omsorg, overlapping med lønnsarbeid og eksisterende tjenestebehov.
- Energi: N07–N09 gjelder elektrisitet i 2025. Modellens beregnede 20,33 TWh er en planleggingsverdi for boligdrift, med en annen avgrensning enn faktisk strømbruk. Differansen er ikke dokumentert energibesparelse. Årsproduksjon og nettoeksport dokumenterer ikke ledig effekt i vinterperioder eller lokalt nett.
- Mat: N10–N12 er energibaserte estimater av eksisterende matvarestrømmer, ikke mål på ernæringsdekning eller maksimal produksjon. Dekningsgrad inkluderer eksport og kan ikke uten videre brukes som tilgjengelig mat til norske husholdninger. Det trengs varevis produksjon, import, eksport, lagring, innsatsvarer, svinn og næringsinnhold.
- Helse: modellens 40 000 kr per innbygger er et illustrativt tall. Helseregnskapet (S7) er neste kilde for avstemming etter tjenesteformål og finansieringskilde. Sammenlign på samme prisår og tjenesteavgrensning; ingen besparelse eller fullfinansiering er dokumentert.

## Videre nullmåling

Faktisk disponibelt boligareal, arbeidskapasitet, varevis matforsyning, effektkapasitet, naturareal, helse- og utdanningstjenester, materialstrømmer og samlet finansiering er fortsatt ikke kartlagt. Bruk ikke null som erstatning for ukjente verdier. Ingen konklusjon om full gjennomførbarhet før disse delregnskapene kan avstemmes.

## Kilder

- S1: [SSB – Befolkning, tabell 1](https://www.ssb.no/befolkning/folketall/statistikk/befolkning).
- S2: [SSB – Boliger, tabell 1, kildetabell 06265](https://www.ssb.no/bygg-bolig-og-eiendom/bolig-og-boforhold/statistikk/boliger), oppdatert 3. mars 2026.
- S3: [SSB – Arbeidskraftundersøkelsen, tabell 2](https://www.ssb.no/arbeid-og-lonn/sysselsetting/statistikk/arbeidskraftundersokelsen), ordinære kvartalstall, ikke månedlige trendtall.
- S4: [SSB – Høyeste strømproduksjon noensinne, 5. mai 2026](https://www.ssb.no/energi-og-industri/energi/statistikk/elektrisitet/artikler/hoyeste-stromproduksjon-noensinne-05052026).
- S5: [Helsedirektoratet – Utviklingen i norsk kosthold 2026, selvforsyningsgrad](https://www.helsedirektoratet.no/rapporter/utviklingen-i-norsk-kosthold-2026/matvarer/selvforsyningsgrad), faglig oppdatert 1. desember 2026.
- S6: [SSB – Nasjonalregnskap, tabell 09174](https://www.ssb.no/statbank/table/09174), kilde identifisert, uttrekk gjenstår.
- S7: [SSB – Helseregnskap](https://www.ssb.no/nasjonalregnskap-og-konjunkturer/nasjonalregnskap/statistikk/helseregnskap), kilde identifisert, avstemming gjenstår.
