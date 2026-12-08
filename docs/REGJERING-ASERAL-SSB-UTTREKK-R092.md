# R09.2 – offentlig tjenestestatistikk for Åseral

Status: importjobb klargjort, ingen nye verdier verifisert. SSBs tabelloversikter kontrollert 8. desember 2026. Åseral 4224, referanseår 2025. Skoleår og kalenderår må avstemmes ved tolkning.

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

Importen bruker offentlig v1 API (GET metadata, POST data), som SSB fortsatt beskriver som parallelt tilgjengelig med v2. Ingen API-nøkler. Direkte nettverksoppslag i arbeidsmiljøet mislyktes; jobben kjøres på GitHub. Metadata kontrolleres for eksplisitt regionkode og år; ingen alternativ region eller periode velges automatisk. Bevarer originale JSON-stat2-verdier og status, metadata, forespørsel og SHA256 i et midlertidig artefakt. Ingen summering av overlappende totaler og kategorier, ingen konvertering av undertrykte tall til null. Feil gir delvis manifest, ikke en fullført import. 

Etter vellykket uttrekk må variabelkoder, enheter, kildefotnoter, målegrense og kategorioverlapp vurderes før et separat, etterprøvbart referanseregister publiseres. Årsverk er ikke faktiske arbeidstimer; oppholdstimer er ikke bemanning; brukere kan motta flere tjenester. Ingen automatisk import i R07 eller R09.1. Faktisk arbeidstid, lokal tjenestekapasitet og økonomisk gevinst er ukjent.
