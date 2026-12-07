# Omstillingslaboratoriet R07 – avstemming per samfunnsoppgave

Bygger på [oppgaveregisteret](REGJERING-OPPGAVEREGISTER-1000.json), [R05.1/R05.2](REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.md) og [R06](REGJERING-ASERAL-OKONOMIREGNSKAP-R06.md). Ingen nye empiriske tall. R07 er beregningsmotor, ikke et vedtatt budsjett eller en godkjent pilot.

For hver oppgave registreres fem tidsstørrelser som hele minutter: eksisterende, beholdt, frigjort, ny varig og midlertidig overgang. Beholdt + frigjort må være lik eksisterende. Ny ordinær innsats = beholdt + ny varig. Netto endring ordinært = ny varig − frigjort. Analyseårets netto inkluderer midlertidig overgang. Frigjort arbeid er ikke automatisk tilgjengelig arbeidskapasitet. Godskrevet opplæring og separat klassifisert omsorg summeres i en egen kategori, ikke sammen med tjenestetimer.

Pengefeltene gjenbruker V2s calculateSector med eksisterende og beholdt drift, nye oppgaver, overgangsdrift, netto investering, inntektsendring og ny ekstern finansiering. Alle beløp er hele NOK innen samme avgrensning. Beløp per oppgave skal være deduplisert; fellesposter kan ikke føres flere ganger. Samlet eksisterende kostnad må avstemmes mot en eksplisitt kontrollsum for samme periode og grense, ikke automatisk R06s kommunale totalsum.

Motoren krever fullstendig register, kilde, periode, systemgrense, unike arbeids- og kostnadskomponenter, bekreftet overlappskontroll, rettighetsvern og markering som scenario eller observert. Bekreftelser er ikke uavhengig verifikasjon. Manglende verdi er ukjent, ikke null. Alle 49 oppgavene er foreløpig uten avstemte timer og kostnader. Ingen resultataggregat før komplett kontroll. Ingen automatisk overføring til V2/V3, scenariolager eller kapasitetsmotor. Rettigheter er ikke betinget av registrert arbeid. Neste del er brukergrensesnitt og kobling til kildegrunnlaget.

Testene bruker syntetiske tall kun for å kontrollere regnelogikk; disse tallene er ikke Åseral-data.
