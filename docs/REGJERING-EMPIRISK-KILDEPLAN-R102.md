# R10.2 – bygg, plan, kultur, sosialtjenester og vann

Åseral 4224, 2025. Kildeplan, ingen godkjente lokale verdier. Fire potensielt nye oppgavekoblinger og supplerende referanser til allerede dekket ENE-02. Kollektivtransport krever særskilt regional avgrensning og utsettes. Ingen automatisk erstatning av geografisk avgrensning eller år. Ingen personopplysninger, arbeidsestimater eller antatte besparelser.

- BOL-03: [11906 – Areal for kommunale formålsbygg](https://www.ssb.no/statbank/table/11906/). Areal er en ressursreferanse, ikke renholds- eller vedlikeholdstid. Ikke summer totaler og delgrupper.
- BOL-03: [12905 – Utgifter til forvaltning, drift og vedlikehold av utvalgte kommunale formålsbygg](https://www.ssb.no/statbank/table/12905/). Avstem funksjon, art, kostnadsomfang og overlapp; kroner er ikke arbeidstid.
- BOL-04: [14304 – KOSTRA-nøkkeltall for plan- og byggesaksbehandling](https://www.ssb.no/statbank/table/14304/). Saksbehandlingstid i kalenderdager er ikke faktisk personellinnsats; planarbeid og byggesak adskilles.
- UTD-06: [12063 – Kommunale fritidstilbud](https://www.ssb.no/statbank/table/12063/). Avgrens til rapporterte kommunale tilbud; ikke all kulturaktivitet eller frivillig arbeid.
- SAM-01: [13995 – Sosialhjelpstilfeller, utbetalt beløp og stønadstid](https://www.ssb.no/statbank/table/13995/). Stønadstilfeller, ikke antall konsultasjoner eller arbeidstimer; aggregert offentlig statistikk.
- ENE-02: [11787 – Vannforsyning og beredskap](https://www.ssb.no/statbank/table/11787/). Supplerer eksisterende oppgavereferanser; kapasitet og kvalitet er ikke faktisk driftstid.

SSB-kilder: [eiendomsforvaltning](https://www.ssb.no/offentlig-sektor/offentlig-forvaltning/statistikk/eiendomsforvaltning-i-kommunesektoren), [plan- og byggesaksbehandling](https://www.ssb.no/natur-og-miljo/areal/statistikk/plan-og-byggesaksbehandling), [kulturtilbud](https://www.ssb.no/kultur-og-fritid/kultur/statistikk/kulturtilbod), [kommunal vannforsyning](https://www.ssb.no/natur-og-miljo/vann-og-avlop/statistikk/kommunal-vannforsyning), [tabellendringer](https://www.ssb.no/statbank/hvordan-bruke-statistikkbanken/endringer-i-statistikkbanktabeller-arkiv) (13995 erstattet 13138 i 2023). Importmotoren lagrer metadata, spørring, celler og kontrollsummer. Valider faktisk relevans før oppgavekobling. Ingen målte arbeidstimer.

## Importresultat 2026-12-08

[Bestått kjøring 48133130387](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48133130387): 22/22 tester, 6/6 tabeller, 153 numeriske og 42 manglende celler. [54 utvalgte kildeceller](REGJERING-ASERAL-EMPIRISKE-REFERANSER-R102.json) bevares, hvorav 19 direkte oppgavereferanser. Fire potensielt nye oppgaver samt eksisterende ENE-02. Avgrensning: areal, åpningstimer, årsverk, saksbehandling i kalenderdager, stønad, kroner og innbyggertimer er ulike størrelser. Ingen omregning til arbeidstid, ingen summering av overlappende kostnadsarter. Stønad er overføring og ikke arbeidskostnad. Manglende verdier forblir manglende. Referanseverdier er teknisk kontrollert, ikke fullstendig faglig validert. Arbeidsoversikten integreres etter R10.1.
