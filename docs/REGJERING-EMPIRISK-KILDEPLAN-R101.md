# R10.1 – empirisk kildeutvidelse

Åseral (4224), referanseår 2025. Seks SSB-tabeller for fem oppgaver som mangler direkte referanser. Alle seks kilder teknisk validert; 48 utvalgte kildeceller bevart i et varig referanseregister. Ingen arbeidsmålinger godkjent. Samme avgrensede importmotor som R09.2/R09.4 bevarer metadata, spørring, rådata, cellekoder og SHA256; ingen substitusjon med annen kommune, år eller fylke. Manglende celler forblir ukjente.

- HEL-01: [12005 – Fastlegelister og fastlegekonsultasjoner](https://www.ssb.no/statbank/table/12005/). Kontakter, konsultasjoner og kapasitet; avstem bosted mot tjenestested og ikke konverter til minutter.
- VER-03: [12058 – Brann- og ulykkesvern](https://www.ssb.no/statbank/table/12058/). Utrykninger, forebyggende aktiviteter og årsverksindikatorer; ikke likestill utrykninger med nødvendig vaktberedskap.
- ENE-03: [12241 – Husholdningsavfall, nøkkeltall](https://www.ssb.no/statbank/table/12241/). Avfallsmengde og gjenvinning; avstem husholdningsavfall mot andre materialstrømmer og hytteabonnenter.
- UTD-05: [11758 – Aktivitet i folkebibliotek](https://www.ssb.no/statbank/table/11758/). Besøk, arrangement og andre aktivitetsindikatorer; ikke utførte personal- eller åpningstimer.
- TRA-04: [11814 – Kommunale veier, utvalgte kjennetegn](https://www.ssb.no/statbank/table/11814/). Kommunale veier; ikke fylkes- eller riksveier, og ikke automatisk driftstid.
- TRA-04: [11816 – Utvalgte nøkkeltall for samferdsel](https://www.ssb.no/statbank/table/11816/). Forholdstall og kostnader er ikke arbeidstimer; hold nevner og enhet separat.

Før referansene kobles til oppgavene må faktiske celler, geografi, definisjon, enhet, periode og kontekst kontrolleres. Referansebelegg er ikke utført arbeidstid eller minimumsbehov. Ingen nye estimater, ingen endring av aktive scenarioer og ingen personopplysninger. Kildeplanen og importen er uavhengig av R09.7 slik at de kan testes parallelt.

## Bestått import 2026-12-08

[Kjøring 48131555895](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48131555895): 22/22 import- og kildeplantester, seks av seks tabeller, 89 celler (87 numeriske, to manglende). [48 utvalgte kildeceller](REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json) lagret med eksakte kildekoder, etiketter, verdier, enheter, kontrollsum og avgrensning. 20 direkte aktivitets- eller ressursreferanser knyttet til fem oppgaver; øvrige er kontekst. Ikke bruk fylkes-/landsindikatorer med kommuneverdi 0; ikke summer alternative geografiske konsultasjonstellinger, delmengder av branner eller kostnader og forholdstall. Årsverk per 1000 innbyggere er en rate, ikke totalårsverk. Avfall per årsinnbygger er ikke total avfallsmengde. Bibliotekbesøk er ikke unike personer. Kommunale veier omfatter ikke hele veinettet. Ingen arbeids- eller kostnadsallokering. To manglende celler beholdes i råuttrekket, ikke som null aktivitet. R09.7 kan først øke dekningen når registeret er integrert og validert.
