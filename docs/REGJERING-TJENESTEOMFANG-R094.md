# R09.4 – tjenesteomfang og faktisk tidsfordeling

Åseral 4224, 2025. Tre tabeller teknisk validert; 33 utvalgte kildeceller bevart fra første kjøring. Definisjonsavstemming gjenstår. Samme validerte importmotor som R09.2, ingen personopplysninger eller automatisk omregning til arbeidstid.

| Tabell | Referanse | Begrensning |
|---|---|---|
| [11643](https://www.ssb.no/statbank/table/11643/) | Timer til omsorgstjenester i løpet av året | Tildelte timer, ikke utførte personelltimer |
| [11642](https://www.ssb.no/statbank/table/11642/) | Brukere av omsorgstjenester gjennom året | Ikke uketimer; egen aktivitetsindikator |
| [12293](https://www.ssb.no/statbank/table/12293/) | Supplerende omsorgsnøkkeltall | Ulike nevnere, ikke additive størrelser |
| [11918](https://www.ssb.no/statbank/table/11918/) | Avtalte årsverk etter funksjon og regnskapsomfang | Overlappende funksjoner og konsern/kommune må avstemmes |

Kildedefinisjoner: [SSB om omsorgstabellene](https://www.ssb.no/helse/metoder-og-dokumentasjon/om-statistikkbanktabellene-for-sjukeheimar-heimetenester-og-andre-omsorgstenester), [SSB tjenesteomfang](https://www.ssb.no/helse/artikler-og-publikasjoner/mer-detaljert-informasjon-om-kommunale-omsorgstjenester).

## Gjenstående faktiske målinger

HEL-03: utført direkte pleie og reisetid. HEL-04: plassdøgn, vaktdekning og faktisk bemanning. HEL-06: utførte bistandstimer. HEL-07: dokumentasjon og koordinering. UTD-01: undervisning, forberedelse, støtte og administrasjon. UTD-03: faktisk bemanning, åpningstid og oppholdstid separat. SAM-05: avstem støtteoppgaver som allerede inngår i tjenestene.

Arbeidstid skal hentes som aggregerte, faktisk utførte minutter med periode, kilde, avgrensning og avstemming mot samlet arbeidstid. Fravær, vikarer, overtid og beredskapstid holdes adskilt. Manglende måling er null i JSON-betydningen ukjent, aldri tallet 0. Ingen kommunal kontakt er gjennomført; ingen enkeltverdi godkjent som utført arbeidstid.

## Første import 2026-12-08

[Kjøring 48101026370](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48101026370): 11643, 12293 og 11918 bestod; 12657 avviste kommuneidentifikasjonen. Ingen automatisk geografisk erstatning. 12657 utsettes som eksplisitt datagap; 11642 hentes i stedet som supplerende, ikke ekvivalent, indikator for tjenestemottakere. 33 utvalgte celler bevart i [referanseregisteret](REGJERING-ASERAL-TJENESTEOMFANG-R094.json). 11918 velger kommunekonsern og utelater overlappende helsefunksjon FGK9 (FGK19 er bredere). Ikke summer funksjonsårsverk med R09.2s sektortall. 37,7 årsverk under administrasjon, styring og fellesutgifter er ikke dokumentert unødvendig byråkrati. R09.2 og 11918 bruker ulike avgrensninger for barnehage og omsorg; avstem før sammenligning. Kilde: [SSBs tabellbeskrivelser](https://www.ssb.no/helse/metoder-og-dokumentasjon/om-statistikkbanktabellene-for-sjukeheimar-heimetenester-og-andre-omsorgstenester).
