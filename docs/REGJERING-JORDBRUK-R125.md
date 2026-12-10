# R12.5 – Åserals jordbruksregnskap

30 manuelt kildekontrollerte tabellceller (28 for 2025, 2 for 2020). Se eksakte kolonneetiketter, år, enheter og URL-er i REGJERING-ASERAL-JORDBRUK-R125.json. 06462 og 12658 samsvarer på 9 749 daa, alt eng; 6 412 daa fulldyrket eng og 3 337 daa annen eng/beite. 43 bedrifter, 37 med jordleie, 6 768 daa leiejord. 06447: 953 storfe (404 kyr og 549 andre), 170 melkekyr, 234 ammekyr, 3 057 sauer over ett år. Besetningstall er ikke årlig kjøtt- eller melkeproduksjon. 13199: 15 og 63 tusen timer, kvinner og menn, 2020. Omtrent 78 000 timer fra avrundede celler; ikke 2025-arbeid, ikke fordelt på enkeltoppgaver. Overlappende totaler telles ikke som separate arealer eller dyr.

Scenarioet tillater kun eksplisitt antatt omlegging av deler av fulldyrket eng, aldri automatisk tilgjengelig areal. Nasjonale avlingsreferanser R10.7 (hvete 436, bygg 439, havre 404, potet 3164 kg/daa) er ikke lokale prognoser. Krever bekreftelse av tapt engareal, ikke-overlapp og forutsetning om egnethet. Brutto avlingsmasse er ikke spiselig forsyning; fôrtap, såvare, sortering, foredling, investering og arbeidsbehov forblir ukjent. Ingen automatisk kobling til næringsscenario. 30 isolerte kontroller på faktiske registre bestått; Node- og nettleserkontroll gjenstår. API-reproduksjon av manuelt transkriberte celler gjenstår.

## API-reproduksjon

Ny CI importerer alle dimensjoner for Åseral i 06462, 12658 og 06447 for 2025, samt 13199 for 2020. Eksakte kolonneetiketter, region, år, enhet og verdi må stemme med det manuelt kontrollerte registeret; avvik blokkerer CI og blir loggført. Originalmetadata, query, rådata, kontrollsummer, celler og verifikasjonsrapport beholdes i artefakt. Importen og Python-testene er forberedt, ikke kjørt ennå. Dersom publisert statistikk er revidert, skal avvik undersøkes, ikke overskrives automatisk.

## Første API-kjøring

48510774693 hentet 36 numeriske celler uten manglende data. 30/30 registrerte verdier avstemt direkte mot loggens originale celler etter eksakt normalisering av antal/antall; første CI hadde 20/30 fordi enhetsalias manglet. Originale koder og enheter lagret i apiCells. Seks nye historiske celler i separat R12.7-register. Ny API-reproduksjon av alle 36 kreves før merge. Ingen verdier endret. Delpostene summerer til 79 000 timer mot avrundet publisert total 78 000 timer; ingen kunstig avstemming.
