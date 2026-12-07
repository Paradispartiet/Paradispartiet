# Åseral R05.1 – oppgaveregnskap og omstilling

Referanseeksempel, ikke valgt pilot. Gjenbruker [49 oppgaver i nasjonalt register](REGJERING-OPPGAVEREGISTER-1000.json), [arbeidsregnskap R05](REGJERING-ASERAL-ARBEIDSREGNSKAP-R05.md) og [R01](REGJERING-LOKAL-REFERANSE-ASERAL.md). Se [maskinlesbart kartleggingsregister](REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json). Referansene R01–R03 viser tidligere dokumenterte ressurser, ikke utførte timer. R04 er fortsatt i PR #151. Ingen endring av eksisterende oppgaveregister eller simulatorscenario.

| Gruppe | Oppgaver | Koblet til ressursreferanse |
| --- | ---: | ---: |
| Bolig og areal | 5 | 2 |
| Mat og grunnforsyning | 7 | 2 |
| Helse og omsorg | 8 | 1 |
| Utdanning og kultur | 6 | 2 |
| Energi, vann og teknisk drift | 4 | 2 |
| Transport og logistikk | 4 | 1 |
| Teknologi og varige produkter | 5 | 0 |
| Samfunnsarbeid og styring | 5 | 1 |
| Rettighetsvern og beredskap | 5 | 0 |
| Sum | 49 | 11 |

## Første nye bemanningsreferanse

[SSB tabell 09086](https://www.ssb.no/statbank/table/09086?rxid=6a0a46da-afbb-4056-a012-e6e7894d8657), 2025, oppdatert 3. juni 2026: Åseral har 2,2 årsverk i barnevernstjenesten, fordelt på 2,0 barnevernspedagogårsverk og 0,2 årsverk med kontor-/merkantilutdanning. Delmengdene summerer til totalen. Tallene er ikke målt utført arbeidstid. Barnevern er ikke uttrykkelig skilt ut i det eksisterende oppgaveregisteret; behold som separat referanse inntil avgrensning mot andre tjenester er gjennomgått. Ikke konverter med en antatt årsverksfaktor.

## Kartleggingsplan per oppgave

| ID | Neste nødvendige måling | Ressursreferanse |
| --- | --- | --- |
| BOL-01 | Antall saker, tidsbruk per sak og tildelingsklar boligflate | R01:A20; R02:arealfordeling |
| BOL-02 | Netto m² per prosjekt, fagvise timer og faktisk regional andel | R02:arealfordeling |
| BOL-03 | Vedlikeholdsoppdrag, direkte timer og renhold avgrenset | Gjenstår |
| BOL-04 | Areal-/plansaker og fagvise timer | Gjenstår |
| BOL-05 | Åpningstid, samtidige vakter og støtte | Gjenstår |
| MAT-01 | Årsvolum per produksjonstype, direkte timer og andel til lokal forsyning | R03:M01; R03:M21; R03:M33; R03:M41 |
| MAT-02 | Faktisk leveranseandel og produsentens timer | Gjenstår |
| MAT-03 | Spiselig ferdigvare, foredlingstimer og lokal leveranseandel | R03:M33; R03:M41 |
| MAT-04 | Innkjøps- og ernæringsplanleggingstimer uten dobbelttelling | Gjenstår |
| MAT-05 | Varevolum, lagerdriftstimer og kjølekjedearbeid | Gjenstår |
| MAT-06 | Ekspedisjons- og kundehjelptimer | Gjenstår |
| MAT-07 | Målt svinn og særskilte omfordelingstimer | Gjenstår |
| HEL-01 | Konsultasjoner, direkte faglige timer og administrasjon | Gjenstår |
| HEL-02 | Regional behandlingsandel og faktisk allokerte timer | Gjenstår |
| HEL-03 | Utførte besøk, pleietimer, reise og samtidige vakter | Gjenstår |
| HEL-04 | Bebodde institusjonsplasser, vakttimer, samtidig bemanning og regional andel | R01:A25; R01:A26 |
| HEL-05 | Behandlings- og rehabiliteringstimer, geografisk andel | Gjenstår |
| HEL-06 | Praktisk bistand i timer, avgrenset fra pleie | Gjenstår |
| HEL-07 | Særskilt dokumentasjons- og koordineringstid som ikke inngår i øvrige timer | Gjenstår |
| HEL-08 | Avstemt regional beredskapsdekning og vakt-/utrykningstimer uten dobbeltføring | Gjenstår |
| UTD-01 | Undervisningstimer, lærerressurs, forberedelse og støtte uten overlapp | R01:A22 |
| UTD-02 | Faktiske elev-/lærlingeleveranser og regional andel av timer | Gjenstår |
| UTD-03 | Barnas oppholdstid, bemanningsplan og faktisk avtalte/utførte timer separat | R01:A10; R01:A23; R01:A24 |
| UTD-04 | Kurs, deltakere og undervisningstimer | Gjenstår |
| UTD-05 | Åpningstimer og samtidig bemanning | Gjenstår |
| UTD-06 | Aktiviteter og faktisk leverte kulturarbeidstimer | Gjenstår |
| ENE-01 | Drifts- og vedlikeholdstimer og allokert tjenesteandel, ikke GWh som timefaktor | R04:utvalg (PR #151, ikke merget) |
| ENE-02 | Drifts-, tilsyns- og vedlikeholdstimer og regional andel | R01:I01 |
| ENE-03 | Varestrømmer og faktisk allokerte arbeidstimer | Gjenstår |
| ENE-04 | Målte oppdrag og direkte timer uten overlapp med energi/vann | Gjenstår |
| TRA-01 | Rutetimeproduksjon og lokal leveranseandel | Gjenstår |
| TRA-02 | Transport- og omlastingstimer med avstemt regional andel | Gjenstår |
| TRA-03 | Særtransportoppdrag, kjøretid og bistand | R01:A11 |
| TRA-04 | Driftstimer, sesongarbeid og separate vedlikeholdsoppdrag | Gjenstår |
| DIG-01 | Dokumentert andel leverandørtimer for grunnprodukter | Gjenstår |
| DIG-02 | Reparasjonsoppdrag og timer | Gjenstår |
| DIG-03 | Utviklings- og testtimer for allokert leveranse | Gjenstår |
| DIG-04 | Drifts- og sikkerhetstimer for allokert tjeneste | Gjenstår |
| DIG-05 | Support- og veiledningstimer | Gjenstår |
| SAM-01 | Veilednings- og saksbehandlingstimer, avgrensning mot andre tjenester | Gjenstår |
| SAM-02 | Tilretteleggings- og formidlingstimer | Gjenstår |
| SAM-03 | Frivillig omsorgsinnsats, separat klassifisering før aggregering | Gjenstår |
| SAM-04 | Godskrevet opplæring separat fra tjenesteleveranser | Gjenstår |
| SAM-05 | Regnskaps- og styringstimer, ikke kommunens samlede utgifter | R01:A12; R01:A13; R01:A14 |
| VER-01 | Uavhengige klage- og kontrolltimer med regional andel | Gjenstår |
| VER-02 | Faktisk møte-, forberedelses- og beslutningsarbeid | Gjenstår |
| VER-03 | Beredskap og øvelser, faktisk avstemte arbeidstimer og regional andel | Gjenstår |
| VER-04 | Evaluerings- og forskningstimer med leveranseandel | Gjenstår |
| VER-05 | Dokumentert lokal andel av nasjonale fellesfunksjoner | Gjenstår |

## Regnskap for omstilling

Registrer eksisterende utførte tjenestetimer, beholdte timer, nye varige oppgaver, frigjorte timer og tidsavgrensede overgangsoppgaver separat. Beholdt og frigjort arbeid skal avstemmes mot samme eksisterende oppgavevolum og leveransegrense. Netto merbehov = ny ordinær innsats minus eksisterende innsats, ikke summen av alle nye og gamle aktiviteter. Frigjorte timer er ikke automatisk disponibel arbeidskraft. Kvalifikasjoner, frivillighet, omsorg, hvile, regional samhandling og rettigheter må avklares. Godskrevet opplæring og omsorg føres separat. Årsverk, personer, aktivitetsvolum og faktisk utførte timer er forskjellige mål.

Ingen timer er beregnet uten kilde. Alle 49 oppgaver har en plan for neste måling, 11 har kobling til eksisterende ressursgrunnlag, 0 har verifiserte timer. Samlet behov og netto kapasitet forblir ukjent. SSB 12209 (helse og omsorg), 13502 (barnehage) og 12255 (skole) er identifisert som videre kilder, men direkte tabellutdrag var ikke lesbare ved denne kontrollen. Ingen persondata eller automatisk import til V1/V5/V7/V8.
