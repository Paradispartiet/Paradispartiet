# Åseral R04.2 – målt strømforbruk 2025

[Kilde: Elhub, CC BY 4.0](https://elhub.no/data-og-innsikt/datakatalog). Datasett consumption_per_group_municipality_hour, kommune 4224. [Bestått importjobb](https://github.com/Paradispartiet/Paradispartiet/actions/runs/47875318360), [aggregert kildeartefakt](https://github.com/Paradispartiet/Paradispartiet/actions/runs/47875318360/artifacts/16087886752), [permanent dataregister](REGJERING-ASERAL-ELHUB-2025.json). Uttrekk 7. desember 2026 kl. 17:44 UTC. Alle 12 måneder og 8 760 timer per gruppe kontrollert i importjobben; månedssummer og årssummer avstemt på nytt i desimalaritmetikk. Registeret inneholder verdier og kildefilhash fra det nedlastede resultatet, med tillegg av proveniens.

| Forbruksgruppe | kWh i 2025 |
| --- | ---: |
| Privat (boliger og hytter samlet) | 19 079 798,483 |
| Forretning | 5 248 086,484 |
| Industri (inkl. primærnæring) | 3 449 091,496 |
| Sum | 27 776 976,463 |

## Sesongvariasjon

| Måned | Sum GWh |
| --- | ---: |
| 01 | 3,897045 |
| 02 | 3,615954 |
| 03 | 2,818132 |
| 04 | 2,081966 |
| 05 | 1,529361 |
| 06 | 1,345317 |
| 07 | 1,238847 |
| 08 | 1,340845 |
| 09 | 1,579980 |
| 10 | 2,177294 |
| 11 | 2,847591 |
| 12 | 3,304644 |

Målt strømforbruk er ikke hele energibruken, lokal produksjon, nettkapasitet eller garantert levering. Privatgruppen skiller ikke boliger fra hytter. Forretning er Elhubs kategori og kan ikke likestilles med kommunens tjenestebudsjett. Gjennomsnittlig effekt eller månedssum er ikke maksimal samtidig belastning. Ikke beregn selvforsyningsgrad ved å dele NVE-normalproduksjon fra en annen periode på denne målingen. R04s illustrerte boligdriftsnorm gjelder kun et annet scenario og en annen systemgrense. Målt årsproduksjon, nettstrømmer, tap, peak og reservekapasitet er fortsatt ukjent. Ingen automatisk overføring til V5–V8.

Dette måleregisteret holdes separat fra R04s foreløpige kraftbalanse, slik at interaktivt energipanel i #153 fortsatt kan testes uten å endre datakontrakten. Neste integrasjon skal lese og validere begge registre, vise målt forbruk med periode og kategorier og beholde faktisk disponibel energi som ukjent.
