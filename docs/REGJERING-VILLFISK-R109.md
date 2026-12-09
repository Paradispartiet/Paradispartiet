# R10.9 – villfiskfangst

[Fiskeridirektoratets offisielle statistikk]( https://www.fiskeridir.no/statistikk-tall-og-analyse/data-og-statistikk-om-yrkesfiske/fangst/om-dataene--fangst-offisiell-statistikk ): endelige tall for 2000–2025, basert på landings- og sluttseddelregisteret og fartøyregisteret. Kildekatalogen har en tabellgruppe for norske fartøy etter landingsnasjon, art og redskap. Eksakt tabell og API-dimensjoner skal identifiseres fra metadata. Importen godtar kun én entydig tabell, eksplisitt total for landingsnasjon og eventuelle redskaps-/lengdegrupper, 2025 og rundvekt i tonn. Dersom total ikke er tilgjengelig, bevares katalog/metadata og importen avvises; ingen automatisk geografisk summering eller valg av norske landinger alene.

Fangst kan omfatte omsatt forskningsfangst, skolekvoter, fritidsfiske og makroalger. Rundvekt er ikke netto produktvekt eller menneskemat. Norsk fartøy er ikke det samme som landing i Norge. Akvakultur og fangst skal ikke blandes i samme artsrad; handel krever avstemming av vektgrunnlag. Ingen nye målinger godkjent ennå. Ingen lokal allokering, arbeidstid eller selvforsyning.

## Første katalogkontroll og korrigering

[Kjøring 48283929376](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48283929376) identifiserte F06002.px, fem faktiske dimensjoner og Rundvekt (tonn). Ingen total for landingsnasjon/redskap finnes i metadata. Importen er derfor eksplisitt avgrenset til 12 utvalgte artskoder (inkludert stortare som separat ikke-mat-referanse), alle oppgitte landingsnasjoner og alle redskap unntatt 90 Oppdrett. Ingen summering i denne fasen; råceller og nullstatus bevares, kun positive celler logges som referansekandidater. Dette er detaljerte fangst-/landingsreferanser, ikke total fangst per art eller komplett norsk fangst. Manglende celler tolkes ikke som null. Riktig kilde, enheter og respons må bekreftes i ny CI.

## Bestått import og fangstreferanser

[Kjøring 48284367601](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48284367601): 24/24 tester. 9840 celler, 204 numeriske (199 positive, 5 eksplisitte nuller), 9636 manglende. Alle 199 positive råceller lagres i [fangstregisteret](REGJERING-NASJONALE-FANGSTREFERANSER-R109.json), med eksakte koder, enhet, status og rådatakontrollsum. Fullt uttrekk med nuller og manglende celler ligger i kildeartefakten. Ingen summering, ingen antatt null. Stortare holdes separat fra mat. 376 + 199 = 575 individuelle kildeverdier, pluss 22 avledede handelsmengder (597 referanser totalt). Ny CI må godkjenne registeret.
