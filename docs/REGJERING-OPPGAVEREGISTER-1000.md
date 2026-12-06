# Oppgaveregister – lokal nullmåling for 1 000 innbyggere

Arbeidsutkast 5. desember 2026. Tilhører [Paradis-samfunn 1000](REGJERING-PARADISSAMFUNN-1000.md) og [maskinlesbart oppgaveregister](REGJERING-OPPGAVEREGISTER-1000.json). De 49 oppgavene er kartleggingskategorier, ikke en uttømmende bemanningsplan. Lokalt, regionalt og eksternt leveransenivå er foreløpige hypoteser. Ingen geografi eller leverandør er valgt.

## 1. Oppgavegrupper

| Område | Antall kategorier |
| --- | ---: |
| Bolig og areal | 5 |
| Mat og grunnforsyning | 7 |
| Helse og omsorg | 8 |
| Utdanning og kultur | 6 |
| Energi, vann og teknisk drift | 4 |
| Transport og logistikk | 4 |
| Teknologi og varige produkter | 5 |
| Samfunnsarbeid og styring | 5 |
| Rettighetsvern og beredskap | 5 |

## 2. Slik fylles registeret

Kartlegg samme geografiske område, måleperiode og tjenestekvalitet i nullsituasjonen og hvert reformalternativ. Hver oppgave får unik ID, måleenhet, kompetansekrav og leveransegrense. Registrer faktisk oppgavemengde, netto arbeidstid, dekning og støttearbeid, kostnad og kilde. Dokumenter eventuell utvidelse eller flytting av oppgaver. Oppgaver kan deles i underposter for ulike kvalifikasjoner og skift; unngå overlapp. Bruk aggregerte data, ikke individlister eller overvåking.

- **Volumstyrt oppgave:** årsmengde × målt gjennomsnittlig tid per enhet / 60. Reise, klargjøring og etterarbeid legges til bare dersom de ikke allerede inngår.
- **Dekningsstyrt oppgave:** funksjonens åpningstid eller vaktbehov × samtidige bemannede funksjoner. Ved døgnbemanning gjennom 365 dager krever én kontinuerlig funksjon 8 760 dekkede timer. Dette er ikke ett årsverk. Fravær, hvile, vaktskifte og nødvendig reserve må planlegges særskilt.
- **Regional eller ekstern tjeneste:** fordel faktisk leveranse og ressursbruk etter en begrunnet, dokumentert fordelingsnøkkel. Ikke tell både kjøpt tjeneste og leverandørens samme timer i totalsummen.
- **Samfunnsinnsats:** skill godskrevne timer fra nødvendig leveranse og ordinært arbeid. Opplæring kan godskrives uten å regnes som levert undervisning eller produktivt fagarbeid. Hjemmeomsorg vurderes særskilt; familieinnsats erstatter ikke automatisk profesjonell omsorg.
- **Kostnad:** skill kontant driftsutgift, investering og finansiering; delte kostnadsposter får samme kostnads-ID. Ingen antatt timelønn eller verdi per samfunnstime er fastsatt.
- **Ukjent:** JSON null er ukjent, ikke 0. Bruk faktisk måling eller tydelig merket estimat med kilde, intervall og metode. Ingen samlet sum før alle relevante grenser er avstemt.

## 3. Eksempel på regneregler

Tallene nedenfor er uttrykkelig hypotetiske, ikke lokale observasjoner, anbefalte normer eller dokumentert behov. De føres ikke inn i de tomme regnskapsfeltene.

| Oppgave-ID | Funksjon | Antakelse | Illustrative timer/år |
| --- | --- | --- | ---: |
| MAT-06 | Utlevering og kundehjelp | 40 t/uke × 52 × 2 samtidige funksjoner | 4 160 |
| HEL-03 | Hjemmebasert omsorg | 20 besøk/dag × 365 × 45 min / 60 | 5 475 |
| UTD-05 | Bibliotek | 40 t/uke × 52 × 1 funksjon | 2 080 |
| DIG-02 | Reparasjon | 250 oppdrag/år × 90 min / 60 | 375 |

Eksempel: dersom 45 minutter per omsorgsbesøk bare er direkte brukertid, må faktisk reisetid og dokumentasjon avstemmes separat. Bibliotekets åpningstid krever ikke automatisk identisk bemanning i hver time. Regnestykkene skal ikke summeres som samlet ressursbehov: de er uavhengige metodeeksempler.

## Beregningsmotor V1

[Motoren](../tools/paradis-workforce.mjs) tar oppgaveregister og et separat kapasitetsgrunnlag som input. [Regresjonstester](../tests/paradis-workforce.test.mjs) kjøres med `node tests/paradis-workforce.test.mjs` fra repositoriets rot. 16 tester ble kjørt i en JavaScript-runtime ved implementering; CI-kjøring er en separat kontroll.

Inndata for hver tjenesteoppgave: calculationMethod (volume, coverage eller measured), respektive tids- og mengdefelter, additionalSupportHours, source, period, measurementBoundary og workComponentIds. Støttetid og regional andel skal ha eksplisitt verdi; manglende verdi er ikke null timer. For regionale og eksterne oppgaver er attributableShare en faktor mellom 0 og 1. Lokal andel er 1. Omsorg som er særskilt vurdert krever careClassification (serviceDelivery eller separateCredit). Godskrevet opplæring og separat omsorg rapporteres utenfor leverte fagtimer. Eventuell overlapping mellom godskrevne aktiviteter må avstemmes før innmelding.

Kapasitetsgrunnlag: basis (scenario eller observed), felles period, pools (liste med id, scope, availableHours, eligibleTaskIds, source og period), samt disjointPoolsVerified, netOfCreditsAndReserve og workBoundariesVerified. Disse tre flaggene krever dokumentert avstemming, ikke bare at de settes til true. Hver person eller disponibel time skal høre til én kapasitetspulje i perioden. eligibleTaskIds må bygge på dokumentert kompetanse og relevant tjenestenivå. Kapasitet fra regional tjenesteprodusent er ikke det samme som lokal samfunnsinnsats. Ikke registrer personopplysninger.

Motoren bruker maksimal flyt i et nettverk fra kapasitetspuljer til kvalifiserte oppgaver. Den samme kapasitetstimen kan ikke fordeles flere ganger. Identiske arbeidskomponent-ID-er avvises. Semantisk overlapp mellom forskjellige ID-er, overlapping i godskrevne timer og faktisk kvalifikasjon må kontrolleres faglig utenfor motoren. Resultatene viser avstemt timebehov, tildelte timer, udekkede timer, ubenyttede timer og separat godskrevet innsats. Fordelingen ved underskudd er ikke en anbefaling om prioritering av tjenester. Modellen beregner årsvolum, ikke skift, samtidighet i turnus, finansiering eller kvalitet. En status coveredInModel er bare dekning innenfor modellens inndata; den er ikke en godkjenning av en pilot.

Det faktiske 49-oppgaveregisteret har fortsatt aggregationAllowed=false og ukjente tall. Motoren gir incomplete og ingen totalsum. Konstruerte testsituasjoner må holdes adskilt fra observerte verdier.

## 4. Første nullmåling

1. Kartlegg husholdninger og aldersfordeling aggregert, eksisterende boliger, tjenestebruk, behov og tilgjengelighet.
2. Hent tjenestenes årsvolum, faktiske timeverk og kostnader med definisjoner og måledato. Kartlegg kompetanse, turnus, sykefravær og reserve separat.
3. Kartlegg regional leveranse og import, felles infrastruktur og underleverandører. Avstem felles poster mot sektorenes regnskap.
4. Sammenlign dagens tjenester og foreslåtte ordninger på like kvalitetskrav. Undersøk hva som kan videreføres, og hva som krever nye ressurser.
5. Evaluer om summen av faktisk nødvendig arbeid kan dekkes innen samfunnsinnsatsens ramme etter evne, og hvilke faglige, organisatoriske og økonomiske løsninger som kreves. Ingen svekkelse av rettigheter for å få et regnestykke i balanse.

Status: 49 kategorier, 9 grupper, alle tallfestede lokale verdier ukjente. Ingen lokal datainnsamling, godkjent pilot eller dokumentert finansiering. Videre arbeid krever faktisk stedlig datagrunnlag og faglig kontroll.
