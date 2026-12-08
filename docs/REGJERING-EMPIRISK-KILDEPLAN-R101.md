# R10.1 – empirisk kildeutvidelse

Åseral (4224), referanseår 2025. Seks SSB-tabeller for fem oppgaver som mangler direkte referanser. Kildene er identifisert, men ingen lokale verdier er ennå importert eller godkjent. Samme avgrensede importmotor som R09.2/R09.4 bevarer metadata, spørring, rådata, cellekoder og SHA256; ingen substitusjon med annen kommune, år eller fylke. Manglende celler forblir ukjente.

- HEL-01: [12005 – Fastlegelister og fastlegekonsultasjoner](https://www.ssb.no/statbank/table/12005/). Kontakter, konsultasjoner og kapasitet; avstem bosted mot tjenestested og ikke konverter til minutter.
- VER-03: [12058 – Brann- og ulykkesvern](https://www.ssb.no/statbank/table/12058/). Utrykninger, forebyggende aktiviteter og årsverksindikatorer; ikke likestill utrykninger med nødvendig vaktberedskap.
- ENE-03: [12241 – Husholdningsavfall, nøkkeltall](https://www.ssb.no/statbank/table/12241/). Avfallsmengde og gjenvinning; avstem husholdningsavfall mot andre materialstrømmer og hytteabonnenter.
- UTD-05: [11758 – Aktivitet i folkebibliotek](https://www.ssb.no/statbank/table/11758/). Besøk, arrangement og andre aktivitetsindikatorer; ikke utførte personal- eller åpningstimer.
- TRA-04: [11814 – Kommunale veier, utvalgte kjennetegn](https://www.ssb.no/statbank/table/11814/). Kommunale veier; ikke fylkes- eller riksveier, og ikke automatisk driftstid.
- TRA-04: [11816 – Utvalgte nøkkeltall for samferdsel](https://www.ssb.no/statbank/table/11816/). Forholdstall og kostnader er ikke arbeidstimer; hold nevner og enhet separat.

Før referansene kobles til oppgavene må faktiske celler, geografi, definisjon, enhet, periode og kontekst kontrolleres. Referansebelegg er ikke utført arbeidstid eller minimumsbehov. Ingen nye estimater, ingen endring av aktive scenarioer og ingen personopplysninger. Kildeplanen og importen er uavhengig av R09.7 slik at de kan testes parallelt.
