# R07.5 – gevinstregnskap for samordningspakker

Bygger på [R07.4](REGJERING-OMSTILLINGSSAMORDNING-R074.md) og eksisterende [Omstillingslaboratorium](REGJERING-OMSTILLINGSLABORATORIUM-R07.md). Ingen nye empiriske målinger og ingen beregnede faktiske gevinster. Motoren er et avstemmingsverktøy for valgte pakker S01–S08.

## Fire separate regnskaper

| Måleart | Enhet | Avgrensning |
|---|---|---|
| Utført arbeid | Hele minutter | Ikke frigjort eller tilgjengelig arbeidskraft. Ikke godskrevet opplæring. |
| Energibruk | Hele kWh | Ikke effekt, ikke tilgjengelig energi; sammenlignbar energigrense og leveranse. |
| Materialbruk | Hele kg per entydig materialkode | Ikke summer ulike materialer; behold samme funksjon, levetid og materialdefinisjon. |
| Penger | Hele kroner i felles prisår | Konsoliderte løpende utbetalinger og netto ekstra investeringsutbetaling separat. Ikke verdsett timer, kWh eller materialer på nytt. |

Hver måleart per valgt pakke må ha en komplett målepost eller eksplisitt begrunnet «ikke relevant». Sistnevnte er ikke null; dersom alle valgte pakker har ikke relevant på en måleart, forblir resultatet nullverdi. En målepost inneholder førgrunnlag, varig drift etter endring og ekstra overgangsforbruk; pengeposten har også netto ekstra investering (kan være negativ). Før- og ettergrunnlaget er sammenlignbare hele driftsår med samme tjenesteleveranse, målegrense og prisår. Overgangsposten og netto investeringsutbetaling gjelder det første hele driftsårets analysevindu. Ved faktisk delår eller forskjøvet investeringsløp må regnskapet periodiseres særskilt i V3; ikke bruk dette forenklede årsvinduet direkte.

Varig gevinst = før − etter. Netto gevinst i overgangsårets regnevindu = før − etter − overgang, og for penger også minus netto ekstra investering. Positivt betyr redusert forbruk/utbetaling; negativt betyr økt forbruk/utbetaling. Overgangsarbeid, energi og materialer omfatter også ekstra ressursbruk ved investering; den registreres ikke en gang til. Penger kan ikke utledes automatisk fra fysiske gevinster. Pengeberegningen er en endring i utbetalinger, ikke et fullstendig finansieringsgap (inntekter, finansiering, lån og avdrag hører til V2/V3). Ingen summering mellom måleenheter, ingen payback eller tilgjengelig arbeidskapasitet utledes automatisk.

## Kontroll mot dobbeltføring

Alle valgte pakker skal ha felles grense, perioder og prisår. Måleposter må oppgi kilde, presis definisjon og avstemte komponent-ID-er. Samme komponent kan ikke føres i flere pakker for samme måleart; materialer avstemmes innen hver entydige materialkode. ID-kontroll kan ikke oppdage to ulike navn på samme fysiske komponent; manuell avstemming er nødvendig. Felles utstyr, transport og vedlikehold må derfor ha dokumentert én-gangs-føring. Kvalitet, rettigheter og sammenlignbarhet må bekreftes før aggregat. Egenbekreftelse er ikke uavhengig dokumentasjon. Ingen automatisert overføring til oppgave-, arbeids-, økonomi- eller kapasitetsregnskap.

Testeksemplet er syntetisk og ikke Åseral-data. UI for utfylling og lagring er neste trinn.
