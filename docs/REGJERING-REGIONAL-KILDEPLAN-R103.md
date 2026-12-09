# R10.3 – regionale tjenester

Agder (42), kalenderåret 2025. Fire tabeller, tre samfunnsoppgaver. Fylkesreferanser er en egen kontekst og øker ikke automatisk lokal referansedekning. Åserals faktiske tjenesteandel, ressursbruk og arbeidstid er ukjent. Ingen folketallsfordeling. Kildeplanen er ikke et importresultat.

- TRA-01: [06670 – Kollektivtransport med buss, fylkeskommunale ruter](https://www.ssb.no/statbank/table/06670/). Fylkeskommunal ruteproduksjon, ikke Åserals lokale ruter eller arbeidstimer.
- UTD-02: [12274 – Personer i videregående opplæring, etter bostedsfylke](https://www.ssb.no/statbank/table/12274/). Bostedsfylke og skolefylke er forskjellige avgrensninger.
- UTD-02: [11900 – Årsverk i videregående opplæring](https://www.ssb.no/statbank/table/11900/). Fylkeskommunal kapasitet er ikke faktisk tidsbruk eller Åserals andel.
- HEL-02: [14824 – Pasienter, behandlinger og oppholdsdøgn i somatisk spesialisthelsetjeneste](https://www.ssb.no/statbank/table/14824/). Bostedsfylke, pasienter og behandlinger er ikke samme størrelse. Diagnosegrupper og aktører kan overlappe.

Importer identifiserer fylket ved både kode og etikett, velger 2025 og eventuelle entydige totalgrupper. Metadata, spørring, alle valgte cellekoder, enheter og kontrollsummer bevares. Fylkesverdier må ikke merkes som kommunale. Mangler eller for store uttrekk feiler eksplisitt. Tallene må fagkontrolleres og geografisk avstemmes før de kan brukes. Ingen personopplysninger, ingen individuelle poster.

## Første import og korrigering

[Kjøring 48150287300](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48150287300): 06670 og 14824 bestod, 12274 og 11900 avvist på fylkesidentifikasjon. SSBs [11900](https://www.ssb.no/en/statbank/table/11900) viser faktisk kode 4200 Agder fylkeskommune. Importen tillater nå denne koden bare i KOKfylkesregion0000 med samsvarende etikett, med original kode bevart; fylkeskommune og geografisk fylke er ulike regnskapsgrenser. Ny import må bekrefte begge utdanningstabeller. Ingen geografisk substitusjon.

## Bestått ny import

[Kjøring 48152562310](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48152562310): 23/23 tester, 4/4 tabeller, 51 celler, 48 numeriske og tre manglende. 30 utvalgte kildeverdier er bevart i [regionalt referanseregister](REGJERING-AGDER-REGIONALE-REFERANSER-R103.json). Tidligere 15 celler beholdes med identiske rådatakontrollsummer, 15 utdanningsceller tilføyes. Tabell 12274 begrenses i referanseregisteret til hele befolkningen 16–18 år; undergrupper etter innvandringsbakgrunn er ikke nødvendige for arbeidsregnskapet. Tabell 11900s prosentindikator (indeks 3) utelates fordi nevneren ikke er avklart. 12 059 + 687 + 223 = 12 969. Årsverk og elevstatus er ikke faktisk arbeidstid eller Åserals andel. Geografisk fylke (42) og fylkeskommune (4200) beholdes som forskjellige kildedimensjoner. Alle lokale allokeringer og arbeidstimer er ukjente.
