# Åseral R02 – boligbestand etter bruksareal

Kilde: [SSB tabell 06513](https://www.ssb.no/statbank/table/06513/?rxid=073ef9f1-6f14-4422-b529-569d9f1a736c), oppdatert 16. september 2026. Oppslag 6. desember 2026. Utvalg: kommune 4224, alle bygningstyper, registrerte boliger (bebodde og ubebodde), 2026. Tall og kolonneoverskrifter fremgår av indeksert offentlig tabellutdrag; direkte tabellvisning lot seg ikke lese, og API-uttrekk er ikke utført. Kontrollsum 512 samsvarer med [SSBs arealprofil](https://www.ssb.no/kommuneareal/aseral). Se [maskinlesbart register](REGJERING-ASERAL-BOLIGAREAL-R02.json) og [R01](REGJERING-LOKAL-REFERANSE-ASERAL.md).

| Arealklasse (m²) | Antall | Konservativt minste bidrag (m²) |
| --- | ---: | ---: |
| Under 30 | 3 | 0 |
| 30–39 | 1 | 30 |
| 40–49 | 18 | 720 |
| 50–59 | 11 | 550 |
| 60–79 | 36 | 2160 |
| 80–99 | 50 | 4000 |
| 100–119 | 45 | 4500 |
| 120–139 | 45 | 5400 |
| 140–159 | 43 | 6020 |
| 160–199 | 77 | 12320 |
| 200–249 | 53 | 10600 |
| 250–299 | 26 | 6500 |
| 300–349 | 16 | 4800 |
| 350 eller større | 22 | 7700 |
| Ukjent | 66 | Ukjent – ikke medregnet |
| Sum | 512 | 65300 |

## Avstemming mot Paradismodellen

- 446 boliger har oppgitt bruksarealklasse (87,109375 %). 66 mangler arealklasse. 33 ligger under 60 m²; 194 ligger i klasser fra 160 m² og oppover.
- Nedre grense 65 300 m²: summer antall ganger klassens nedre grense; under 30 m² gis konservativt nedre bidrag 0. Ukjent klasse utelates, ikke satt til observert null. Åpen øvre klasse (350+) gjør at det ikke kan etableres endelig øvre grense fra tabellen.
- Modellbehov 896 × 60 = 53 760 m² (SSB, 3. kvartal 2026). Forskjell 11 540 m² og forhold 121,47 %. Dette er en sammenstilling av registrert samlet bruttoressurs og rettighetsnorm, **ikke** overskudd av tilgjengelige boliger eller dokumentert rettighetsdekning.
- Bruksareal må avstemmes med rettighetsdefinisjonen, faktisk beboelse, husholdningsfordeling, standard, eier-/leieforhold, tilgjengelighet og beliggenhet. Boliger skal ikke antas omdisponert. Ingen nybyggmengde, tvangsflytting eller kostnadsbesparelse utledes.
- Neste steg: krysstabell for bebodde boliger og husholdningsstørrelse, eierform, tilgjengelighets- og tilstandsdata; dokumenter eventuell frivillig bruk, tilpasning og rehabilitering. Hold behov og kapasitet separate. V5 lokal tilgjengelig boligflate er fortsatt nullverdi (ukjent).

Ingen endring av R01s 27 indikatorer eller publiseringskandidat #143.

## Interaktiv visning R02.1

Samfunnslaboratoriet leser de eksisterende arealklassene direkte. Valg mellom boligantall og minste arealbidrag. Følsomhetsanalyse 0–100 % av den registrerte nedre grensen, standard 80 % kun for illustrasjon. Andelen er ikke observert kapasitet eller en sannsynlighetsvurdering. Tallene beregnes lokalt uten lagring eller overføring til det aktive scenarioet. Kildeutdraget i SSBs engelske tabellvisning er kontrollert på nytt 7. desember 2026; uavhengig API-uttrekk gjenstår.
