# R10.6 – sammenlignbar nasjonal forsyningshandel

49 varegrupper, inkludert totalen, fra R10.5s utvalg i SSB 08819. Ny avgrenset spørring ber om både import og eksport for identiske SITC-koder, året 2025 og målet Verdi. 98 forventede celler, ikke 98 nye unike kildeverdier: importcellene overlapper R10.5 og skal avstemmes, ikke telles dobbelt. Ingen nye tall verifisert ennå. R10.6 kan testes parallelt med R10.5; før integrering må baseline-ID-er og verdier kontrolleres mot godkjent R10.5-register.

[Kilde 08819](https://www.ssb.no/statbank/table/08819/) · [Kildeplan](REGJERING-FORSYNINGSHANDEL-KILDEPLAN-R106.json)

Verdi i kroner er ikke fysisk mengde, innenlandsk produksjon, faktisk forbruk eller forsyning til Åseral. Handelsbalanse kan beregnes for sammenlignbare pengeverdier, men ikke brukes som selvforsyningsgrad. Totalen skal ikke summeres med delgruppene. Manglende eksport er ukjent, aldri null. Før fysisk forsyningsregnskap trengs samsvarende produktklassifikasjon, mengdeenhet, innenlandsk produksjon, import, eksport, lagerendringer og forbruk. Ingen automatisk lokal allokering eller beregnet arbeidstid.

## Kontrollert importresultat

[Kjøring 48264010933](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48264010933): 98/98 numeriske celler, ingen manglende. Samtlige 49 importverdier samsvarer med R10.5 (varekode, etikett, enhet og verdi). 49 nye eksportverdier bevares i [handelsregisteret](REGJERING-NASJONAL-FORSYNINGSHANDEL-R106.json). Importverifikasjoner er ikke nye unike referanser. Dermed 341 unike kildeverdier samlet (172 kommunale, 30 regionale, 90 nasjonale fra R10.5 og 49 nye eksportverdier). Handelsbalansen for totalen er 660 852 434 tusen kroner. Ikke summer totalen med delgruppene. Dette er handelsverdi, ikke fysisk varebalanse eller selvforsyning. Ingen allokering eller arbeidstid.
