# Ressursregnskap G01 – felles beregningsgrunnlag

Arbeidsutkast til Paradisregjeringens [handlingsprogram](REGJERING-HANDLINGSPROGRAM.md), forankret i [Manifestet](../manifest.html) kap. 14, 18–23, 46–48 og [Økonomisk modell](../okonomisk-modell.html) §§1–4, 7–12. Ingen nye rettigheter, budsjetter eller tidsfrister besluttes her.

## 1. Regnskapets struktur

Regnskapet er et system for å se om grunnbehov faktisk kan dekkes innen tilgjengelig arbeidskraft, forsyning, finansiering og økologiske rammer. Det er ikke et personregister. Behov, kapasitet, levering og beholdning må registreres separat. Grunnrettigheter må ikke gjøres betinget av registrert innsats.

| Delregnskap | Måleenheter | Første kildebehov | Ansvar |
| --- | --- | --- | --- |
| Befolkning og behov | personer, husholdninger, behovsenheter | Offisiell befolkningsstatistikk, måledato og geografisk nivå | Økonomi / fagdepartementer |
| Bolig | m² sammenlignbart boligareal, boliger, netto tilvekst | Boligbestand, tilgjengelighet, arealdefinisjoner, faktisk tildelingsbehov | Bolig |
| Areal og natur | ha eller km², naturtilstand, arealbeslag | Areal- og naturkart, jordbruksareal, samlet påvirkning | Natur |
| Mat | kg per vare, kcal, næringsstoffer, svinn | Produksjon, lager, innkjøp, import og behovsprofiler | Mat / BasicMarked |
| Arbeid | timer per oppgave, kompetanse og periode | Eksisterende bemanning, faktiske tilgjengelige timer, omsorg og opplæring | Samfunnsarbeid |
| Helse og læring | kapasitet, ventetid, plasser, åpningstid | Tjenestedata, behov, kompetanse og kvalitetsmålinger | Helse / utdanning |
| Energi | kWh, MWh, MW, effektprofil | Målt forbruk, nettkapasitet, sesong og reserveforsyning | Energi |
| Materialer og miljø | kg, tonn, t CO₂e, ombruksandel | Materialstrømmer, avfall, livsløpsdata og systemgrenser | Natur / sektor |
| Penger | NOK med prisår, investering og drift | Regnskap, budsjetter, kostnadsgrunnlag og finansiering | Økonomi |

## 2. Felles datapost

Hver regnskapspost må minst ha: unik post-ID; sektor; ressurs eller tjeneste; geografisk område; periode og måledato; enhet; type (behov, beholdning, tilførsel, avgang, kapasitet, levering, investering eller drift); verdi; eventuelt intervall; kilde med referanse; metode og systemgrense; eier/ansvarlig; status; revisjonsdato. Pengeposter trenger også prisår, natur- og utslippsposter trenger beregningsgrense. Ingen identifiserbare individuelle forbruksprofiler i det åpne regnskapet.

Tillatte datastatuser:
- **Rettighetsparameter:** norm fra manifestet, ikke en måling.
- **Observert:** faktisk målt og kildebelagt verdi.
- **Estimat:** beregnet verdi med kilde, metode og usikkerhet.
- **Scenario:** eksplisitt antakelse, ikke faktisk situasjon.
- **Ikke kartlagt:** verdi mangler; registreres som nullverdi i datastrukturen (null/ukjent), aldri tallet 0.

Hver avledet beregning skal vise inngangsverdienes ID-er, regneregel, enhet og status. En beregning med scenarioantakelser er fortsatt et scenario, også når aritmetikken er korrekt.

## 3. Avstemmingsregler

- Beholdning ved periodens slutt = beholdning ved start + tilførsel − avgang ± dokumenterte korreksjoner. Svinn inngår én gang i avgang.
- Forsyningsgap = behov − dokumentert tilgjengelig leveranse, med samme enhet, periode og geografiske avgrensning. Vis negativt gap som overskudd. Mangler én inngangsverdi, er gapet ukjent.
- Bolig: netto tilvekst = ny godkjent boligflate + netto tilvekst ved ombygging − tapt boligflate. Ren rehabilitering av eksisterende areal er ikke ny boligflate. Nasjonalt gjennomsnitt kan ikke vise fordelingen av retten på husholdninger.
- Mat: spiselig levert mengde = brutto tilførsel − dokumentert svinn og andre ikke-spiselige avganger; energi og næringsstoffer beregnes varevis. Kalorier alene dokumenterer ikke full ernæringsdekning.
- Arbeid: faktisk tilgjengelig tid må fordeles etter kompetanse og oppgave. Timer til opplæring og omsorg registreres én gang. Summen av tildelte timer kan ikke overstige disponibel kapasitet. 10–15 timer er øvre ramme etter evne, ikke et krav til alle.
- Energi: skille mellom kWh (energimengde) og MW (effekt). Årlig energibalanse er ikke tilstrekkelig for å dokumentere vinterkapasitet eller beredskap.
- Utslipp: beregn aktivitet × dokumentert utslippsfaktor, med samme livsløpsgrense; unngå dobbelttelling mellom sektorer.
- Økonomi: skille mellom investering, drift, vedlikehold, inntekt og finansiering. Intern overføring elimineres i samlet regnskap; kroner kan ikke summeres med timer. Omdisponering av dagens utgifter må dokumenteres før den regnes som finansiering.

## 4. Kontrollregnestykke – eldre Norge-scenario

Gjenbruker den økonomiske modellens illustrative 5,5 millioner innbyggere og 3,4 millioner personer med mulig samfunnsinnsats. Disse er ikke dagens målte befolkning eller verifisert arbeidskapasitet. Modellens 60 m² er en rettighet; alle andre mengde- og kostnadsforutsetninger nedenfor er scenarioer eller planleggingstall.

| Beregning | Utregning | Resultat |
| --- | --- | --- |
| Samlet rettighetsareal, forenklet | 5 500 000 × 60 m² | 330 000 000 m² |
| Hypotetisk arealdifferanse | 5 500 000 × (60 − 55) m² | 27 500 000 m²; ikke et målt underskudd |
| Teoretisk årlig innsats, lav | 3 400 000 × 10 × 52 | 1 768 000 000 timer |
| Teoretisk årlig innsats, høy | 3 400 000 × 15 × 52 | 2 652 000 000 timer |
| Matenergi, lav | 5 500 000 × 2 300 × 365 | 4 617 250 000 000 kcal/år |
| Matenergi, høy | 5 500 000 × 2 600 × 365 | 5 219 500 000 000 kcal/år |
| Illustrativ helseramme | 5 500 000 × 40 000 NOK | 220 000 000 000 NOK/år |
| Boligdrift ved modellens planleggingsverdi | 330 000 000 m² × 60 kWh/m²/år | 19,8 TWh/år |

Årsberegningen med 52 uker er en teoretisk øvre kapasitet for de valgte scenarioforutsetningene. Fravær, kompetanse, redusert innsats, eksisterende arbeid og praktisk tilgjengelighet må kartlegges. Helsebeløpet er ikke et individuelt tak, ikke et dokumentert budsjettbehov og ikke en beregning av ekstrautgiften sammenlignet med dagens system. Faktiske bolig-, mat- og kapasitetsgap er fortsatt ukjente.

### Eksempel på konsistent tidsallokering

De eksisterende prosentintervallene i Økonomisk modell kan ikke velges uavhengig av hverandre: summen må være 100 %. Følgende er bare én matematisk konsistent kombinasjon innen intervallene, basert på 12,5 timer per uke i scenarioet (totalt 2 210 000 000 timer/år).

| Oppgavegruppe | Andel | Teoretiske timer/år |
| --- | --- | --- |
| Bolig | 22,5 % | 497 250 000 |
| Mat | 22,5 % | 497 250 000 |
| Helse og omsorg | 27,5 % | 607 750 000 |
| Utdanning og kompetanse | 12,5 % | 276 250 000 |
| Drift, beredskap, administrasjon og IT | 15 % | 331 500 000 |
| Sum | 100 % | 2 210 000 000 |

Dette er ikke en bemanningsplan. Eksemplet binder ingen fagministre til andelene. Registrer faktisk kompetansebehov og produktiv kapasitet før valg av fordeling, inkludert eventuelle reserver og opplæringsbehov.

## 5. Før første reelle nullmåling

Økonomiministeren samordner en felles måledato og geografisk avgrensning. Fagdepartementene leverer datakatalog med kilde, datakvalitet og mangler. Beregninger må kunne gjentas og revideres uavhengig. Først når sammenlignbare kilder foreligger, beregnes faktiske dekningsgap og alternative gjennomføringskostnader. Målkonflikter løftes i overgangsplanen. Ingen automatisk sanksjon mot enkeltpersoner ved avvik.

Status: regnskapsstruktur og illustrativ avstemming utarbeidet. Kildeinnhenting, målt nullsituasjon, faktisk kapasitetsanalyse og samlet finansieringsplan gjenstår.
