# R11.7 – demografisk grunnlag for energibehov

[SSB tabell 07459](https://www.ssb.no/statbank/table/07459/) – Åseral, 1. januar 2025, kommune 4224. Import krever entydig befolkning, ettårige aldre, åpen øvre aldersklasse og separate totaler for begge kjønn. Faktisk API-skjema og totalvalg må bekreftes i CI; ingen data godkjent ennå. Råceller med manglende verdier avvises ved avstemming, ikke erstattes med null. Avstemming krever at kjønnssummer stemmer for alle aldre og at alderssummer stemmer mot publiserte totaler. 16 gjensidig utelukkende alders-/kjønnskohorter; under ett år separat. Graviditet og amming samt aktivitetsnivå krever ytterligere grunnlag. Ingen energiberegning fra demografi alene. Ti isolerte JavaScript-kontroller bestått med syntetisk befolkning; fem nye Python-tester klargjort. Ingen ny PR mens køen er blokkert. Avhenger av R11.6; ingen nye kildeverdier talt ennå.

## Korrigert kildeskjema

Første CI 48352314527: 10 JavaScript- og 5 Python-tester bestått. Originalmetadata i artefakt 16325051061 bekrefter 2 kjønn og 106 aldersklasser (0–104 og 105+), uten totaler. Bruker 212 opprinnelige celler fra 07459 og ett separat befolkningstall fra [06913](https://www.ssb.no/statbank/table/06913/), 1. januar 2025. Ingen avledede totaler telles som kildeceller. Avstemmingen kjøres nå også på det faktiske uttrekket i CI. Faktisk befolkningstall ikke bekreftet ennå.
