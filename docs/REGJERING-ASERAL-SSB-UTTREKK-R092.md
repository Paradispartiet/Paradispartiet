# R09.2 – offentlig tjenestestatistikk for Åseral

Status: 8 av 8 tabeller teknisk validert i [CI-kjøring 48047949554](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48047949554), 12/12 tester bestått. 28 utvalgte enkeltceller er nå kontrollert mot den nye CI-loggen; definisjons- og periodekontroll gjenstår. SSBs tabelloversikter kontrollert 8. desember 2026. Åseral 4224, referanseår 2025. Skoleår og kalenderår må avstemmes ved tolkning.

| Tabell | Målegrunnlag |
|---|---|
| [11974](https://www.ssb.no/statbank/table/11974/) | Årstimer til undervisning |
| [11981](https://www.ssb.no/statbank/table/11981/) | Avtalte årsverk, lærerårsverk, assistentårsverk |
| [12267](https://www.ssb.no/statbank/table/12267/) | Avtalte årsverk etter funksjon |
| [12436](https://www.ssb.no/statbank/table/12436/) | Barnehageårsverk etter eier, stilling, utdanning |
| [12216](https://www.ssb.no/statbank/table/12216/) | Korrigerte barn og oppholdstimer |
| [14533](https://www.ssb.no/statbank/table/14533/) | Omsorgsårsverk etter yrke |
| [14534](https://www.ssb.no/statbank/table/14534/) | Omsorgsårsverk etter stillingstype og utdanning |
| [12003](https://www.ssb.no/statbank/table/12003/) | Omsorgsbrukere etter alder og tjenestegruppe |

Kilder: [SSB grunnskole](https://www.ssb.no/statbank/?subject=ud__ud02__utgrs), [SSB barnehager](https://www.ssb.no/statbank/?subject=ud__ud01__barnehager), [SSB omsorg](https://www.ssb.no/statbank/?subject=os__os01__kostrahoved__SBMENU10426), [PxWebApi v1](https://www.ssb.no/en/api/pxwebapiv1).

Importen bruker offentlig v1 API (GET metadata, POST data), som SSB fortsatt beskriver som parallelt tilgjengelig med v2. Ingen API-nøkler. Direkte nettverksoppslag i arbeidsmiljøet mislyktes; jobben kjøres på GitHub. Første import feilet på KOSTRA-kommunedimensjonen; rettelsen bestod 8/8 tabeller. Metadata kontrolleres for eksplisitt regionkode og år; ingen alternativ region eller periode velges automatisk. Bevarer originale JSON-stat2-verdier og status, metadata, forespørsel og SHA256 i et midlertidig artefakt. Ingen summering av overlappende totaler og kategorier, ingen konvertering av undertrykte tall til null. Feil gir delvis manifest, ikke en fullført import. 

Etter vellykket uttrekk må variabelkoder, enheter, kildefotnoter, målegrense og kategorioverlapp vurderes før et separat, etterprøvbart referanseregister publiseres. Årsverk er ikke faktiske arbeidstimer; oppholdstimer er ikke bemanning; brukere kan motta flere tjenester. Ingen automatisk import i R07 eller R09.1. Faktisk arbeidstid, lokal tjenestekapasitet og økonomisk gevinst er ukjent.

## Kontrollert uttrekksstatus 2026-12-08

| Tabell | Celler | Numeriske | Manglende |
|---|---:|---:|---:|
| 11974 | 8 | 8 | 0 |
| 11981 | 8 | 8 | 0 |
| 12267 | 5 | 2 | 3 |
| 12436 | 576 | 268 | 308 |
| 12216 | 28 | 14 | 14 |
| 14533 | 30 | 18 | 12 |
| 14534 | 120 | 50 | 70 |
| 12003 | 24 | 14 | 10 |
| Sum | 799 | 382 | 417 |

[Råartefakt](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48047949554/artifacts/16162057725), ZIP SHA256 a8d54d8bbe663057e1226db64e100325188c4d24fa8fa8ae5703e71aa794d398. Artefakt utløper 2027-01-07. Celler er ikke unike samfunnsmålinger; kategorier overlapper. Ny celleeksport bevarer kode, etikett, enhet, verdi og status per rad; numeriske celler skrives også i CI-logg for faglig gjennomgang. Ingen konvertering til faktisk arbeidstid.

## Første varige referanseregister

[28 utvalgte kildeceller](REGJERING-ASERAL-TJENESTEREFERANSER-R092.json) fra [kjøring 48048527071](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48048527071), 15/15 tester og 8/8 tabeller bestått. Hver rad har original indeks, kode, etikett, enhet, verdi, status og regnskapsgrense, tabellens rådata-SHA256 og kobling til måleplan der det er forsvarlig. Ingen endring i måleregisterets faktiske arbeidstid eller gjennomførbarhetsstatus. Utvalg av referanser er ikke en fullstendig faglig avstemming. Omsorgstotalen er ikke fordelt mellom hjemmetjenester og institusjoner. Artefakten utløper; de utvalgte cellene ligger varig i registeret.
