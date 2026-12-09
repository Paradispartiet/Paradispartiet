# R10.8 – fysisk handel med matvarer

[Kilde: SSBs komplette 08801-datasett]( https://www.ssb.no/utenriksokonomi/utenrikshandel/artikler/import-og-eksport-alle-land-og-varenummer ) for 2025. SSBs nedlastingsside merker 2025 som foreløpig. 11 ikke-overlappende HS4-grupper, import og eksport separat, 22 mulige beregnede gruppereferanser i kg. Ingen godkjente tall ennå. Nedlastingsfilen og skjemaet må bekreftes i CI. Råfilens kontrollsum, CSV-kontrollsum og valgte land-/varelinjer lagres. Mengde1 brukes bare der dokumentert enhetskode betyr kg; mengde2 og kroner brukes ikke. Manglende verdier eller fraværende grupper blir null (ukjent), ikke antatt null kg. Ingen summering av overlappende geografiske totaler. Landkoder må valideres nærmere mot KLASS før publisering av resultater. Gruppenivå kan inkludere såvarer, ulike kvaliteter og bearbeidingsgrader. Ikke direkte sammenlignbar med jordbruksavling, slaktevekt eller fisk i rundvekt uten konverteringsgrunnlag.

- 1001: Hvete og meslin
- 1003: Bygg
- 1004: Havre
- 0701: Poteter, friske eller kjølte
- 0302: Fisk, fersk eller kjølt (unntatt filet mv.)
- 0303: Fisk, fryst (unntatt filet mv.)
- 0304: Fiskefilet og annet fiskekjøtt
- 0201: Storfekjøtt, ferskt eller kjølt
- 0202: Storfekjøtt, fryst
- 0203: Svinekjøtt
- 0207: Kjøtt og spiselig slakteavfall av fjørfe

Ingen selvforsyningsgrad, lokal allokering eller faktisk arbeidstid. Kildeverdier og beregnede grupper holdes adskilt i referansetellingen.

## Første import

[Kjøring 48279859006](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48279859006): 23/23 isolerte tester, arkiv hentet, men skjema avvist. Faktisk CSV-header: AARGANG;IMPEKS;varenr_aar;OBLAND;VNR_M2;M1_SUM;M2_SUM;V_SUM. Importmotoren er korrigert til det observerte varenummerfeltet, og en regresjonstest bruker den faktiske headeren. Mengde- og landkodekontrollene beholdes. Ny kjøring må bekrefte reelle data; ingen handelsmengder registrert ennå.

## Andre import – varenummerets suffiks

[Kjøring 48282658866](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48282658866): 24/24 isolerte tester, faktisk vare-ID `02012001_1998`. Importen støtter nå åtte sifre med valgfritt firesifret suffiks. Original ID og suffiks bevares, mens HS4-grupperingen bruker de fire første sifrene. Suffikset er ikke observasjonsåret; dette valideres fortsatt separat mot AARGANG=2025. Suffiksets nærmere statistiske betydning må kontrolleres før bruk på detaljert varenummernivå. Kollisjoner på retning, HS8 og land avvises også dersom suffiks/enhetskode avviker, inntil det er avklart at radene kan summeres. Ingen data godkjent ennå.

## Tredje import – 22 beregnede mengder

[Kjøring 48283033731](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48283033731): 28/28 isolerte tester, 2841 valgte kilderader, 22/22 numeriske grupper, ingen manglende mengder i utvalget. Alle 22 aggregater er lagret i [REGJERING-NASJONALE-HANDELSMENGDER-R108.json](REGJERING-NASJONALE-HANDELSMENGDER-R108.json) som avledede referanser, ikke individuelle kildeceller. 376 tidligere kildeverdier beholdes; 22 beregnede aggregater telles separat. SSBs [filbeskrivelse](https://www.ssb.no/utenriksokonomi/utenrikshandel/artikler/import-og-eksport-alle-land-og-varenummer) bekrefter mengde1 i kg for de valgte enhetskodene. Landkodevalidering mot [KLASS 100](https://www.ssb.no/klass/klassifikasjoner/100) med referansedato 31.12.2025 er lagt inn i ny import. Avviser ukjente koder og hierarki, ikke automatisk filtrering. Før publisering må ny kjøring bekrefte koder og aggregater; eventuelle spesialkoder må avklares, ikke erstattes. Foreløpig kildefil, ikke selvforsyningsgrad.

## Landkodekontroll bestått

[Kjøring 48283674420](https://github.com/Paradispartiet/Paradispartiet/actions/runs/48283674420): 30/30 tester. 141/141 observerte land-/territoriekoder samsvarer med KLASS 100 per 31.12.2025. Alle 22 grupper, 2841 kilderader, arkiv- og CSV-kontrollsummer er uendret. Registerstatus oppdatert med kontrollert landkoderegister og kontrollsum. Foreløpig handelsfil; ingen faktisk selvforsyningsgrad. Varenummersuffiksets detaljbetydning må fortsatt avklares før bruk på detaljert varenivå.
