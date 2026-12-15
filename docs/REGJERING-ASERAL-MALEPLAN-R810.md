# R81 – måleinnhenting, ikke ny beregningsmotor

49 oppgaver fra R051 har nå en konkret forespørselsrad med ansvarlig type virksomhet, periode, målebehov og ukjent verdi. Ingen henvendelse er sendt. Fem nye SSB-uttrekk klargjort; de gir kontekst, ikke automatisk faktiske lokale timer. R094/R095/R410: 24599 tildelte timer, 98 unike brukere, 75 mottakere av helsetjenester hjemme, 8066 omsorgsdøgn. Ikke additive størrelser.

## Forespørsel om aggregerte data (utkast)

Til relevant virksomhet: Vi undersøker arbeidsinnsatsen bak offentlige tjenester og samfunnets grunnforsyning i Åseral. Kan dere oppgi tilgjengelige aggregerte data for kalenderåret 2025, eller beskrive hvorfor målene ikke finnes?

- Utførte persontimer, inkludert faktisk overtid, separat fra avtalte og planlagte timer.
- Direkte tjenestetid, reise, administrasjon/dokumentasjon, opplæring, vedlikehold og vakt/beredskap, med opplysning om eventuell overlapping. Ikke summer overlappende kategorier.
- Leveransevolum, enhet, definisjon, måleperiode og geografisk avgrensning.
- Kjøpte tjenester og allokert leverandørarbeid separat, der det finnes.
- Udekket behov, kvalitetskrav og relevante avgrensninger. Null bare ved dokumentert null; ellers ukjent.
- Kilde, revisjonsdato, målemetode, dekningsgrad og eventuell usikkerhet. Ingen individdata eller identifiserbare smågrupper; undertrykte verdier beholdes ukjent.

For omsorg: tildelte vedtakstimer må skilles fra utført brukerrettet tid, bemanning og indirekte arbeid. Helsedirektoratets veiledning: https://www.helsedirektoratet.no/veiledere/registrering-av-iplos-data-i-kommunen/rapportering-av-timer-per-uke-pa-de-ulike-tjenestene. Rapport om kommunal registreringspraksis: https://www.helsedirektoratet.no/rapporter/stedlig-kontroll-2025-tilskuddsordningen-saerlig-ressurskrevende-helse-og-omsorgstjenester/funn. Ingen påstand om at rapportens funn gjelder Åseral.

For hver oppgave brukes målekrav fra R051. Alle 49 måleverdier står fortsatt som null. Ingen oppdatering av R75/R80s faktiske arbeidstimer før data mottas og avstemmes. R81 importer er avgrenset til publiserte aggregater. Råmetadata, query, data, celler og manifest lagres. Ingen personregistre.

## Oppgavevis forespørselsoversikt

| Oppgave | Type virksomhet | Målebehov |
|---|---|---|
| BOL-01 | Kommunal bolig-/plan- og eiendomsforvaltning | Antall saker, tidsbruk per sak og tildelingsklar boligflate |
| BOL-02 | Kommunal bolig-/plan- og eiendomsforvaltning | Netto m² per prosjekt, fagvise timer og faktisk regional andel |
| BOL-03 | Kommunal bolig-/plan- og eiendomsforvaltning | Vedlikeholdsoppdrag, direkte timer og renhold avgrenset |
| BOL-04 | Kommunal bolig-/plan- og eiendomsforvaltning | Areal-/plansaker og fagvise timer |
| BOL-05 | Kommunal bolig-/plan- og eiendomsforvaltning | Åpningstid, samtidige vakter og støtte |
| MAT-01 | Jordbruksforetak, matleverandører og distribusjon | Årsvolum per produksjonstype, direkte timer og andel til lokal forsyning |
| MAT-02 | Jordbruksforetak, matleverandører og distribusjon | Faktisk leveranseandel og produsentens timer |
| MAT-03 | Jordbruksforetak, matleverandører og distribusjon | Spiselig ferdigvare, foredlingstimer og lokal leveranseandel |
| MAT-04 | Jordbruksforetak, matleverandører og distribusjon | Innkjøps- og ernæringsplanleggingstimer uten dobbelttelling |
| MAT-05 | Jordbruksforetak, matleverandører og distribusjon | Varevolum, lagerdriftstimer og kjølekjedearbeid |
| MAT-06 | Jordbruksforetak, matleverandører og distribusjon | Ekspedisjons- og kundehjelptimer |
| MAT-07 | Jordbruksforetak, matleverandører og distribusjon | Målt svinn og særskilte omfordelingstimer |
| HEL-01 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Konsultasjoner, direkte faglige timer og administrasjon |
| HEL-02 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Regional behandlingsandel og faktisk allokerte timer |
| HEL-03 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Utførte besøk, pleietimer, reise og samtidige vakter |
| HEL-04 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Bebodde institusjonsplasser, vakttimer, samtidig bemanning og regional andel |
| HEL-05 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Behandlings- og rehabiliteringstimer, geografisk andel |
| HEL-06 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Praktisk bistand i timer, avgrenset fra pleie |
| HEL-07 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Særskilt dokumentasjons- og koordineringstid som ikke inngår i øvrige timer |
| HEL-08 | Kommunal helse- og omsorgstjeneste og regionale behandlingsleverandører | Avstemt regional beredskapsdekning og vakt-/utrykningstimer uten dobbeltføring |
| UTD-01 | Skole, barnehage, fylkeskommune og kulturvirksomheter | Undervisningstimer, lærerressurs, forberedelse og støtte uten overlapp |
| UTD-02 | Skole, barnehage, fylkeskommune og kulturvirksomheter | Faktiske elev-/lærlingeleveranser og regional andel av timer |
| UTD-03 | Skole, barnehage, fylkeskommune og kulturvirksomheter | Barnas oppholdstid, bemanningsplan og faktisk avtalte/utførte timer separat |
| UTD-04 | Skole, barnehage, fylkeskommune og kulturvirksomheter | Kurs, deltakere og undervisningstimer |
| UTD-05 | Skole, barnehage, fylkeskommune og kulturvirksomheter | Åpningstimer og samtidig bemanning |
| UTD-06 | Skole, barnehage, fylkeskommune og kulturvirksomheter | Aktiviteter og faktisk leverte kulturarbeidstimer |
| ENE-01 | Vann, avløp, energi og teknisk drift | Drifts- og vedlikeholdstimer og allokert tjenesteandel, ikke GWh som timefaktor |
| ENE-02 | Vann, avløp, energi og teknisk drift | Drifts-, tilsyns- og vedlikeholdstimer og regional andel |
| ENE-03 | Vann, avløp, energi og teknisk drift | Varestrømmer og faktisk allokerte arbeidstimer |
| ENE-04 | Vann, avløp, energi og teknisk drift | Målte oppdrag og direkte timer uten overlapp med energi/vann |
| TRA-01 | Transportoperatører og veiforvaltning | Rutetimeproduksjon og lokal leveranseandel |
| TRA-02 | Transportoperatører og veiforvaltning | Transport- og omlastingstimer med avstemt regional andel |
| TRA-03 | Transportoperatører og veiforvaltning | Særtransportoppdrag, kjøretid og bistand |
| TRA-04 | Transportoperatører og veiforvaltning | Driftstimer, sesongarbeid og separate vedlikeholdsoppdrag |
| DIG-01 | IT-drift, verksteder og produktleverandører | Dokumentert andel leverandørtimer for grunnprodukter |
| DIG-02 | IT-drift, verksteder og produktleverandører | Reparasjonsoppdrag og timer |
| DIG-03 | IT-drift, verksteder og produktleverandører | Utviklings- og testtimer for allokert leveranse |
| DIG-04 | IT-drift, verksteder og produktleverandører | Drifts- og sikkerhetstimer for allokert tjeneste |
| DIG-05 | IT-drift, verksteder og produktleverandører | Support- og veiledningstimer |
| SAM-01 | Kommunal administrasjon og relevante tjenesteytere | Veilednings- og saksbehandlingstimer, avgrensning mot andre tjenester |
| SAM-02 | Kommunal administrasjon og relevante tjenesteytere | Tilretteleggings- og formidlingstimer |
| SAM-03 | Kommunal administrasjon og relevante tjenesteytere | Frivillig omsorgsinnsats, separat klassifisering før aggregering |
| SAM-04 | Kommunal administrasjon og relevante tjenesteytere | Godskrevet opplæring separat fra tjenesteleveranser |
| SAM-05 | Kommunal administrasjon og relevante tjenesteytere | Regnskaps- og styringstimer, ikke kommunens samlede utgifter |
| VER-01 | Kontroll-, klage- og beredskapsfunksjoner | Uavhengige klage- og kontrolltimer med regional andel |
| VER-02 | Kontroll-, klage- og beredskapsfunksjoner | Faktisk møte-, forberedelses- og beslutningsarbeid |
| VER-03 | Kontroll-, klage- og beredskapsfunksjoner | Beredskap og øvelser, faktisk avstemte arbeidstimer og regional andel |
| VER-04 | Kontroll-, klage- og beredskapsfunksjoner | Evaluerings- og forskningstimer med leveranseandel |
| VER-05 | Kontroll-, klage- og beredskapsfunksjoner | Dokumentert lokal andel av nasjonale fellesfunksjoner |

## R82 – korrigert geografisk avgrensning

Originalarkiv 16837671158: metadata for 12652, 12656, 12657 inneholder kun Region EAK (Landet). Ny import velger denne koden eksplisitt, aldri som kommunal erstatning. 12451 og 07855 beholdes i original avgrensning. Lokale omsorgsreferanser 11642/11643/11644 beholdes. 228 tidligere vellykkede celler er uavhengig avstemt mot rå JSON-stat; 8 manifestførte SHA256 stemmer. Se R82-register. Nye nasjonale omsorgsdata skal ikke fylles inn i Åserals oppgaveregnskap.
