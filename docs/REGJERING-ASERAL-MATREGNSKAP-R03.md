# Åseral R03 – matregnskap: jordbruk og arealgrunnlag

Kildekontroll 7. desember 2026. Referanseeksempel, ikke valgt pilot. Bygger på [R01](REGJERING-LOKAL-REFERANSE-ASERAL.md), [nasjonal matanalyse](REGJERING-MATFORSYNING.md) og [R03-dataregister](REGJERING-ASERAL-MATREGNSKAP-R03.json).

| ID | Indikator | Verdi | Enhet | Systemgrense | Kilde |
| --- | --- | ---: | --- | --- | --- |
| M01 | Jordbruksareal i drift | 9749 | daa | Driftssenter | S1 |
| M02 | Leid jordbruksareal i drift | 6768 | daa | Driftssenter | S1 |
| M03 | Andel leid jordbruksareal | 69 | prosent | Driftssenter | S1 |
| M04 | Jordbruksbedrifter | 43 | bedrifter | Driftssenter | S1 |
| M05 | Jordbruksbedrifter med jordleie | 37 | bedrifter | Driftssenter | S1 |
| M06 | Andel jordbruksbedrifter med jordleie | 86 | prosent | Driftssenter | S1 |
| M07 | Kartlagt jordbruksareal i AR5 | 9711 | daa | Kommunegrense | S2 |
| M08 | Areal oppført i søknader om produksjonstilskudd | 8947 | daa | Kommunegrense | S2 |
| M09 | Areal som kan være ute av drift | 764 | daa | Kommunegrense | S2 |
| M10 | Herav utenfor landbrukseiendom | 292 | daa | Kommunegrense | S2 |
| M11 | Andel areal som kan være ute av drift | 7,9 | prosent | Kommunegrense | S2 |

Alle indikatorer gjelder 2025. S1 er [SSB 12658 – API-uttrekk](https://data.ssb.no/api/pxwebapi/v2/tables/12658/data?lang=no&outputFormat=html). År, kolonneoverskrifter og kommuneraden er kontrollert direkte. S2 er [NIBIOs arealoversikt, side 10](https://www.nibio.no/tema/jord/arealressurser/andre-kart/jordbruksareal-som-kan-vaere-ute-av-drift/_/attachment/inline/ea8cec68-a46e-4577-b05a-23e2142850a1%3A4d8f2eac9e6a236e6662b0297e9f49a578147e51/totalt_jordbruksareal_som_kan_vare_uteavdrift_2025.pdf#page=10), datert 9. april 2026, visuelt kontrollert. Areal etter jordbruksbedriftens driftssenter (SSB) kan ligge på tvers av kommunegrenser; NIBIOs arealregnskap gjelder kartlagt jord innenfor kommunegrensen. Forskjellen mellom 9 749 og 9 711 daa er derfor ikke påvist feil, ledig areal eller driftstap. De 292 daa utenfor landbrukseiendom inngår i 764 daa. Ingen delmengde telles to ganger. 2 981 daa i SSBs driftsregnskap er ikke registrert som leid, men er ikke ledig jord. 764 daa kan være ute av drift; faktisk bruk, jordkvalitet, natur og eierskap må undersøkes.

## Modellbehov (R01: 896 innbyggere)

| Beregnet behov | Verdi |
| --- | ---: |
| Daglig matenergi ved 2 450 kcal/person | 2 195 200 kcal |
| Årlig matenergi | 801 248 000 kcal |
| Illustrativ 45-dagers energireserve | 98 784 000 kcal |

Dette er eksisterende scenarioforutsetninger, ikke individuell rasjon, dokumentert lagerkrav eller komplett ernæringsbehov. Faktisk lokal leveranse og dekningsgrad er ukjent.

## Neste ledd – varebasert forsyningsregnskap

Kartlegg først faktiske volum av melk, kjøtt, egg, korn, poteter, grønnsaker og øvrige varer, samt regionale leveranser og bearbeiding. Registrer separat spiselig produksjon, tilførsel utenfra, avgang ut av kommunen, lagerendring, tap og øvrig ikke-matbruk. Velg samme måleperiode og avgrensning, unngå dobbelttelling av råvare og ferdigvare, bruk dokumenterte spiselige utbytte- og energifaktorer. Konsolidert netto lokal levering = inngående lager + spiselig produksjon + ekstern tilførsel − ekstern avgang − utgående lager − tap − øvrig bruk, med samme regnskapsgrense og kontroll for dobbeltføring. Kalorier alene dokumenterer ikke ernæringsdekning. Ingen av de ukjente strømmer fylles med null. Registrer bare aggregater, ikke persondata.

Neste kildeuttak: SSB 06462 (jordbruksareal etter vekst, direkte lesbart uttrekk ikke tilgjengelig i denne runden), kommunefordelt husdyrstatistikk, Landbruksdirektoratets leveransedata, regional bearbeiding og lokale handels-/lagerdata. Ingen konklusjon om selvforsyning eller behov for mer jordbruksareal. Ingen automatisk overføring til V5/V8.
