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

## Teknisk avgrensning

Validering av dato, status, publiseringstillatelse, ministerpost, unike profil-ID-er og HTTPS-lenker er tekniske sperrer. De verifiserer ikke faktisk samtykke eller sannheten i kildene; det er et redaksjonelt ansvar. Testprofiler er syntetiske og brukes bare i nettlesertestene. Det offentlige registeret starter tomt.
