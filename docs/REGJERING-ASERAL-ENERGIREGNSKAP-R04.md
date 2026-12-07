# Åseral R04 – kraftressurser og energiregnskap

Kildeoppslag 7. desember 2026. Referanseeksempel, ikke valgt pilot. Se [R01](REGJERING-LOKAL-REFERANSE-ASERAL.md) og [R04-dataregister](REGJERING-ASERAL-ENERGIREGNSKAP-R04.json).

## Fire kontrollerte NVE-poster

| Kraftverk | NVE-ID | Idriftsettelsesår | Maksimal ytelse (MW) | Midlere årsproduksjon (GWh) |
| --- | ---: | ---: | ---: | ---: |
| [Skjerka](https://www.nve.no/energi/energisystem/vannkraft/vannkraftverk/?id=761) | 761 | 1997 | 206.6 | 764.5 |
| [Håverstad](https://www.nve.no/energi/energisystem/vannkraft/vannkraftverk/?id=181) | 181 | 1957 | 48 | 290.5 |
| [Smeland](https://www.nve.no/energi/energisystem/vannkraft/vannkraftverk/?id=391) | 391 | 1985 | 24 | 128.8 |
| [Logna](https://www.nve.no/energi/energisystem/vannkraft/vannkraftverk/?id=250) | 250 | 1961 | 20.2 | 106.7 |
| Sum utvalg | | | 298.8 | 1290.5 |

Alle fire kildesidene oppgir Åseral som kommune. Normalperioden er 1991–2020. Dette er et avstemt utvalg, ikke en fullstendig kraftverksliste eller faktisk årsproduksjon. NVE har også [en eldre Skjerka-post (379)](https://www.nve.no/energi/energisystem/vannkraft/vannkraftverk/?id=379) med 75 MW og uten normalproduksjon; den er ikke summert med post 761. Driftsstatus må avklares. Ingen antakelse om samtidighet eller tilgjengelig effekt.

## Prosjektregister – ikke dagens produksjon

[Å Energis status 9. november 2026](https://www.aenergi.no/no/byggingen-av-oygard-kraftverk-er-godt-i-gang) viser at Øygard er under bygging med planlagt ferdigstillelse i 2029 og rundt 80 GWh forventet årsproduksjon. Artikkelen oppgir motstridende effektverdier (21 MW i prosjektlisten, 18,5 MW i faktadelen). R01 oppga 18 MW fra tidligere prosjektinformasjon. Effekt settes derfor til ukjent i R04 inntil verifisert. [Kvernevatn-prosjektet](https://www.aenergi.no/no/bygger-nytt-smakraftverk-i-aseral) har anslått produksjon 5 GWh; novemberstatusen oppgir 1,6 MW. Idriftsettelse er ikke kontrollert, og prosjektet holdes utenfor summen. Ingen framtidig produksjon bokføres som dagens ressurs.

## Modellbehov

896 innbyggere × 60 m²/person × 60 kWh/m²/år = 3 225 600 kWh/år (3,2256 GWh). Kun illustrativ boligdriftsenergi, ikke målt strømforbruk, ikke hele samfunnets energi- eller effektbehov. Ikke beregn lokal selvforsyning ved å dele normalproduksjon på denne normen.

## Neste trinn: målt lokal kraftbalanse

[NVE – Energibruk i kommuner](https://www.nve.no/energi/energisystem/energibruk/energibruk-i-kommuner/) viser til data fra Elhub. [Elhubs datakatalog](https://elhub.no/data-og-innsikt/datakatalog) gir kommune- og forbruksgruppedata. Konkret kommuneuttrekk gjenstår. Kartlegg faktisk produksjon, inn- og utførsel, nettuttak etter forbruksgruppe, tap, maksimal samtidig last, tilgjengelig lokal leveranse og beredskap. Årsenergi i GWh og effekt i MW skal avstemmes separat. Elektrisitet er ikke all energi; varme og drivstoff må føres separat med konsistent grense. Registrer ikke tekniske sårbarheter eller persondata. Alle ukjente måleverdier forblir null (ukjent), ikke nullforbruk. Ingen automatisk overføring til V5/V6/V8.

## R04.1 – kontrollert Elhub-import

Elhubs [datakatalog](https://elhub.no/data-og-innsikt/datakatalog), [CSV-skjema](https://elhub.atlassian.net/wiki/spaces/Data/pages/960692225/Forbruk%2Bper%2Bkommune%2Bgruppe%2Bog%2Btime), [forbruksgrupper](https://elhub.atlassian.net/wiki/spaces/Data/pages/1171587077/Forbruksgrupper) og [tekniske spesifikasjoner](https://elhub.atlassian.net/wiki/spaces/Data/pages/833978369/Tekniske%2Bspesifikasjoner%2Bfor%2Bdatasett) er lest 7. desember 2026. Årsforbruk 2025 skal avledes fra 12 norske månedsfiler for kommunenummer 4224. Importen krever alle tre forbruksgrupper og alle forventede timer per måned (8760 per gruppe for 2025), håndterer sommertid i UTC, avviser manglende og dupliserte verdier og dokumenterer filhash. Privat inkluderer husholdninger og hytter; industri inkluderer primær- og sekundærnæring. Forretning inkluderer tjenestesektorer og enkelte andre kategorier. Ingen timeserie beholdes i resultatet. Liveuttak i nettverktøyet var utilgjengelig; separat GitHub-jobb er klargjort for uttak og kontroller, og resultater må vurderes før registeret oppdateres. SSBs nye kommunetabell 14490 er identifisert som alternativ kontrollkilde, men det konkrete uttrekket var ikke lesbart. Ingen nye forbrukstall er registrert.

## R04.3 – integrert målt forbruk

Elhub-resultatet er bevart separat i [målerapporten](REGJERING-ASERAL-ELHUB-2025.md) og [målereregisteret](REGJERING-ASERAL-ELHUB-2025.json). Arkivets SHA-256 er kontrollert mot GitHub-metadata og alle 12 måneder og tre årssummer er avstemt på nytt i desimalaritmetikk. Målt nettuttak vises separat fra NVE-normalproduksjon og modellnorm. Ingen husholdnings-/hyttesplitt eller tilgjengelig kraft utledes. De øvrige fagregistrene R05–R06 inneholder foreløpige kildereferanser; teknisk integrasjon er ikke ny primærkildeverifisering.
