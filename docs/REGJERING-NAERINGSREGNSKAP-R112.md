# R11.2 – næringsregnskapets kildegrunnlag

[Matvaretabellens API](https://www.matvaretabellen.no/api/) leverer matvareprofiler, næringsstoffdefinisjoner og kildehenvisninger. 20 presist navngitte matvarekandidater på tvers av de seks vareområdene i R11.0, syv målefelt per profil, maksimalt 140 numeriske referanser. Rått og tilberedt er ulike profiler. Kandidater må entydig matche det faktiske API-et; ingen fuzzy erstatning. API-et er uversjonert, og gjeldende datauttak dateres med faktisk hentetid, ETag/Last-Modified og SHA256; ikke merket som 2025-observasjoner. Energi i kcal og protein, fett, karbohydrat, kostfiber og vann i gram per 100 g spiselig mat. Spiselig andel i prosent gjelder matvaren slik den er beskrevet, ikke slaktevekt, rundvekt eller avling generelt. Ingen dobbelttelling av kJ og kcal. Opprinnelig kilde-ID og råprofil bevares. Eksakte navn og ID-er, enheter og kilder skal kontrolleres i CI. Ingen numeriske verdier godkjent ennå.

[Mattilsynets beskrivelse av data](https://www.mattilsynet.no/en/food-and-beverages/matvaretabellen/about-the-data-in-the-norwegian-food-composition-table) understreker spiselig del. En næringsprofil er ikke en nasjonal gjennomsnittssammensetning. Før en nasjonal næringsbalanse kan beregnes, kreves produktspesifikk bearbeiding, spiselig mengde, vekting og lager-/svinnregnskap. Alle lokale andeler, selvforsyning, faktisk forsyning og arbeidstid forblir ukjent.

## Første API-kontroll

[Kjøring 48298723021](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48298723021): 10/10 isolerte tester, 2121 matvarer, 57 næringsstoffdefinisjoner, 568 kilder. Alle 20 matvarenavn ble entydig funnet, men nærings-ID-ene Karbohydrat og Kostfiber var feil. Faktisk metadata bekrefter Karbo og Fiber, begge i gram. Rettet med egen regresjonstest. Ingen næringsverdier er godkjent før ny import.

## Bestått uttrekk

[Kjøring 48320199980](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48320199980): 11/11 tester, 20/20 eksakte matvareprofiler, 136 numeriske verdier, fire manglende spiselige andeler, 28 underliggende kildeobjekter. Rådataenes tre kontrollsummer er identiske med første import. Alle 140 felt lagres med eksakt ID, enhet, status og kilde-ID i [næringsregisteret](REGJERING-NAERINGSREFERANSER-R112.json). Manglende felt teller ikke som kildeverdier. Kildedata datert faktisk hentetid i 2026; ikke merket som 2025-observasjoner. Registeret gir ingen automatisk næringsforsyning. Ny CI kreves.
