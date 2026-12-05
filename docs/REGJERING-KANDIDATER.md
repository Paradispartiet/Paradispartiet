# Regjeringsfanen – kandidatbibliotekets publiseringsregler

Regjeringsfanens 20 ministerposter er foreløpige forslag, ikke en utnevnt regjering. Ønsket fagbakgrunn er veiledende.

## To separate arbeidsflater

- Intern research: foreslåtte fagpersoner, dokumentert kompetanse, mulige roller og åpne spørsmål. Offentlig fagbakgrunn betyr ikke at personen deler partiets syn eller vil bli kandidat. Navnelisten og private kontaktopplysninger skal ikke ligge i det offentlige nettstedets repository, heller ikke i en PR eller Git-historikken.
- Offentlig kandidatregister: `regjering-kandidater.json`. Bare uttrykkelig bekreftede kandidaturer med tillatelse til offentliggjøring. Tomt register er en gyldig tilstand og betyr at ingen bekreftede profiler er registrert.

## Før offentliggjøring

1. Verifiser identitet, relevant fagbakgrunn og biografiske påstander mot pålitelige kilder.
2. Innhent uttrykkelig bekreftelse på den konkrete ministerposten og tillatelse til å offentliggjøre profilen.
3. Avklar hvilke opplysninger som kan publiseres. Bruk bare offentlig dokumentasjon med lovlig tilgang; ikke legg private meldinger, e-postadresser eller samtykkedokumenter i repoet.
4. Få en separat redaksjonell godkjenning av den endelige profilen. Ved portrett: dokumenter bruksrett og kreditering.
5. Registrer én unik profil-ID, ministerpostens eksisterende ID, status `confirmed`, navn, fagbakgrunn, biografi, bekreftelsesdato, `publicationApproved: true`, offentlig bekreftelseslenke og kildehenvisninger. Ingen oppdiktede kandidater eller bekreftelser. Hvis offentlig dokumentasjon mangler, utsettes publisering.
6. Kjør nettsteds- og regjeringstestene, og kontroller profilen i nettleser. Ved tilbaketrekking: fjern profilen fra aktivt register og vurder behovet for håndtering av tidligere publisering separat.

## Utvidede, dokumenterte personprofiler

Versjon 1 av registeret beholdes. Det valgfrie feltet `evidence` inneholder dokumenterte opplysninger knyttet til én av de seks kategoriene på Regjering-siden:

| Kategori-ID | Innhold |
|---|---|
| `values` | Offentlige standpunkter og handlinger, med kontekst og dato når relevant. |
| `expertise` | Praktisk og teoretisk fagkompetanse. |
| `leadership` | Dokumentert lederansvar, mandat, organisasjon og periode. |
| `delivery` | Konkrete prosjekter eller resultater, med personens dokumenterte rolle. |
| `communication` | Formidling, undervisning eller annen kommunikasjonserfaring. |
| `initiative` | Initiativer, problemløsning og utvikling av nye løsninger. |

Hver opplysning har `category`, `text` og `sourceIndexes` (heltall fra 1 til antall oppføringer i profilens eksisterende `sources`-liste). Eksempel på en syntetisk opplysning, ikke et kandidatur:

```json
{
  "category": "delivery",
  "text": "Dokumentert rolle i et konkret prosjekt.",
  "sourceIndexes": [1, 2]
}
```

Hver opplysning skal kunne etterprøves mot sine kilder. Oppdater kildeindeksene dersom kildelisten endres. Tomme beskrivelser, ukjente kategorier, dupliserte kildeindekser og indekser uten tilhørende kilde avvises. Opplysninger uten tilstrekkelig dokumentasjon utelates; det settes ingen poeng, rangeringer eller antatte politiske holdninger. En eldre profil uten `evidence` kan fortsatt vises.

Portrett er valgfritt: `photo.path` må peke til en lokal fil i `assets/kandidater/`, og `photo.credit` skal angi kreditering. `photo.license` og `photo.licenseUrl` kan brukes til å oppgi offentlig tilgjengelige lisensopplysninger. Bruksrett skal alltid avklares redaksjonelt før publisering. Et bilde som ikke kan lastes, skjules uten å fjerne biografien. Bruk aldri syntetiske personportretter som om de var autentiske.

Profilen viser biografi og bekreftelse direkte. Fordypning og kildeliste kan åpnes ved behov; søk i dokumenterte opplysninger åpner relevante detaljer automatisk.

## Teknisk avgrensning

Validering av dato, status, publiseringstillatelse, ministerpost, unike profil-ID-er og HTTPS-lenker er tekniske sperrer. De verifiserer ikke faktisk samtykke eller sannheten i kildene; det er et redaksjonelt ansvar. Testprofiler er syntetiske og brukes bare i nettlesertestene. Det offentlige registeret starter tomt.
