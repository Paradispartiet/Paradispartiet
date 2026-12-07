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

## R03.1 – vekstfordeling og husdyrhold

Oppslag 7. desember 2026. [SSB 06462](https://www.ssb.no/statbank/table/06462/?rxid=d6be6ede-0e5a-4020-8fa9-b64d1d8d3877) er kontrollert via indeksert tabellutdrag, og [SSB 06447](https://data.ssb.no/api/pxwebapi/v2/tables/06447/data?lang=no&outputFormat=html) via direkte API-uttrekk. Begge gjelder 2025. 21 nye indikatorer; M01 gjenbrukes som totalareal. Delmengder summeres ikke med totaler.

| ID | Indikator | Verdi | Enhet | Kilde |
| --- | --- | ---: | --- | --- |
| M12 | Fulldyrket jord | 6412 | daa | S3 |
| M13 | Åker og hage | 0 | daa | S3 |
| M14 | Korn og oljevekster til modning | 0 | daa | S3 |
| M15 | Hvete | 0 | daa | S3 |
| M16 | Bygg | 0 | daa | S3 |
| M17 | Havre | 0 | daa | S3 |
| M18 | Poteter | 0 | daa | S3 |
| M19 | Grønnfôr- og silovekster | 0 | daa | S3 |
| M20 | Grønnsaker på friland | 0 | daa | S3 |
| M21 | Eng til slått og beite | 9749 | daa | S3 |
| M22 | Fulldyrket eng | 6412 | daa | S3 |
| M23 | Annen eng og beite | 3337 | daa | S3 |
| M24 | Storfe i alt | 953 | dyr | S4 |
| M25 | Kyr i alt | 404 | dyr | S4 |
| M26 | Melkekyr | 170 | dyr | S4 |
| M27 | Ammekyr | 234 | dyr | S4 |
| M28 | Andre storfe | 549 | dyr | S4 |
| M29 | Sau over ett år | 3057 | dyr | S4 |
| M30 | Melkegeiter | 0 | dyr | S4 |
| M31 | Avlssvin i alt | 0 | dyr | S4 |
| M32 | Høner | 0 | dyr | S4 |

Hele registrerte jordbruksarealet i drift (9 749 daa) er eng til slått og beite: 6 412 daa fulldyrket eng og 3 337 daa annen eng og beite. Dette beskriver nåværende arealbruk, ikke jordens egnethet for andre vekster. Null registrert åker- og hageareal er ikke bevis for fravær av private kjøkkenhager eller matforsyning utenfra. Husdyrtallene er bestander, ikke årsproduksjon. 170 melkekyr og 234 ammekyr utgjør 404 kyr; kyr og 549 øvrige storfe utgjør 953 storfe. 3 057 sauer over ett år inkluderer ikke lam. Avlssvin og høner er kategorier i statistikken, ikke grunnlag for å sette kjøtt- eller eggtilførsel til null.

### Neste måling av råvareleveranser

[Landbruksdirektoratets råvarestatistikk](https://www.landbruksdirektoratet.no/nb/statistikk-og-utviklingstrekk/jordbruk/utvikling-i-jordbruket/ravarestatistikk) gir leveranser etter kommune. [Datasett for meierileveranser 2025](https://data.norge.no/nb/datasets/ab9ed61d-0e4a-38d8-8fe1-5f47a02b9433/leveranser-til-meieri-i-landbruket-2025) er identifisert; kommunesummen er ennå ikke hentet. Registrer bare aggregert kommunesum, ikke foretak eller personopplysninger. Bruk samme årsavgrensning for slakt og korn. Råvare ut av kommunen kan komme tilbake som ferdigvare; unngå dobbelttelling. Alle ukjente strømmer i foodBalance er uendret. Ingen beregnet lokal selvforsyningsgrad.

## R03.2 – faktiske råvareleveranser i 2025

Kontroll 7. desember 2026. Hentet komplette semikolonseparerte CSV-filer fra Landbruksdirektoratets åpne data, filtrert kommunenummer 4224 og summert mengdekolonnene. Ingen foretakslister eller identifiserende opplysninger lagres. S5: [meierileveranser](https://data.norge.no/nb/datasets/ab9ed61d-0e4a-38d8-8fe1-5f47a02b9433/leveranser-til-meieri-i-landbruket-2025), kildefilens blob `6cba5d62da20322d8c22791d004280a7e920e8bb`. S6: [slakteleveranser](https://data.norge.no/nb/datasets/2c8b2cdc-1f57-3511-98c4-494c35d9b40c/leveranser-til-slakteri-i-landbruket-i-2025), kildefilens blob `4c66bd0d4b6f01f6bf177ae07f9957b4648fb77f`. Kontrollert henholdsvis 6478 og 23029 datarader nasjonalt, 9 og 42 unike foretaksposter lokalt. Begge filer med konsistent kolonneantall. Geitemelkfelt er blanke, ikke observerte nuller. Alle lokale slaktmengdefelt utfylt.

| ID | Indikator | Verdi | Enhet | Kilde |
| --- | --- | ---: | --- | --- |
| M33 | Kumelk levert til meieri | 860 496 | liter | S5 |
| M34 | Foretaksposter i meierileveransedata | 9 | foretak | S5 |
| M35 | Slakt, storfe | 66 996,8 | kg | S6 |
| M36 | Slakt, sau og lam | 79 369,3 | kg | S6 |
| M37 | Slakt, geit og kje | 115,6 | kg | S6 |
| M38 | Slakt, svin | 14 630 | kg | S6 |
| M39 | Slakt, fjørfe | 0 | kg | S6 |
| M40 | Slakt, hest og føll | 0 | kg | S6 |
| M41 | Slakt i alt, uten ull | 161 111,7 | kg | S6 |
| M42 | Foretaksposter i slakteleveransedata | 42 | foretak | S6 |

Slaktsummen omfatter alle registrerte dyreslag, men ikke ull (12 050,7 kg). Delmengdene summeres én gang. Meieridata utelater lokal foredling, slaktedata utelater leieslakt. Foretaksplassering er ikke nødvendigvis produksjonssted, og leveranse til industri er ikke lokal mattilførsel. Slaktevekt inkluderer ikke bare spiselig kjøtt. Ingen konvertering til kcal uten dokumenterte utbyttefaktorer, bearbeiding, avgang og tilbakelevering. Null avlssvin i SSB og registrert svinekjøttleveranse kan sameksistere fordi kategoriene er forskjellige. Fôrtilførsel og innsatsvarer er ikke kartlagt. Matbalansens ukjente felt beholdes; selvforsyningsgrad fortsatt ukjent.

## Interaktiv visning R03.3

Laboratoriet leser de 42 eksisterende referansepostene direkte. Fire filtre skiller jordbruksareal, vekster, husdyr og råvareleveranser. Slaktekategorier vises separat fra meierileveranser. Behovsscenarioet for 896 innbyggere er ikke en målt matbalanse; netto lokal levering og dekningsgrad vises som ukjent. Ingen automatisk overføring til V5/V8 eller endring av øktlager. Råvarefilene ble kontrollsummert på nytt før integrasjonen.
