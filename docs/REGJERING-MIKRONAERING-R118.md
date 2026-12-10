# R11.8 – mikronæringsstoffer og fettsyrer

Utvidelse av de samme 20 matvare-ID-ene fra R11.2 med 17 næringsstoffer: vitamin D, B12, C, folat, kalsium, jern, jod, selen, sink, magnesium, kalium, natrium, fosfor, omega-3, omega-6, EPA og DHA. Maksimalt 340 nye numeriske referanser. Enheter og originale nærings-ID-er fra den vellykkede Matvaretabellen-importens metadata (48320199980). Alle mengder per 100 g spiselig mat. EPA/DHA inngår i omega-3 og kan ikke summeres med totalen. Ingen individuelle anbefalinger eller modellberegnet næringsdekning. Manglende verdier beholdes som null, ikke 0.

Import krever identiske SHA256 for alle tre råfiler fra R11.2 og reproduserer de 140 tidligere feltene samt kildetekstene før nye verdier aksepteres. Ved endret API-datasett brukes originalt arkiv (artefakt 16295323718), eller egen eksplisitt ny baseline-kontroll. Ingen automatisk blanding av versjoner. 9 nye syntetiske tester klargjort; faktisk uttrekk og CI gjenstår. Ingen ny PR mens CI-køen er blokkert. Avhenger av #198.

## Kontrollert originalarkiv

Artefakt 16295323718 er hentet direkte og ZIP-ens SHA256 samt de tre råfilenes SHA256 er bekreftet. Uavhengig Python-uttrekk reproduserte alle 140 tidligere felt (inkl. kilde-ID) og ekstraherte 340/340 numeriske nye felt for de samme 20 matvare-ID-ene. 35 originale kilde-ID-er bevart; kildetekster finnes i arkivets sources.json. Overføring av kompakt uttrekk kontrollert med FNV-1a 3cad360e. Ingen endring av kildeverdier. Kamskjell (04.114): omega-3 0,01 g, EPA 0,03 g, DHA 0,03 g per 100 g. Delene overstiger totalen; disse tre feltene flagges og skal ikke brukes automatisk i beregninger. Kildeverdier er ikke alle direkte målte; kilde-ID 50 er vurdert naturlig null, 60a/60b under kvantifiseringsgrensen. Ingen forsyningsberegning. Registeret lagres nå, full CI gjenstår.

## Første PR-kontroll

48397592893: 8/9 tester bestått; test_source_change feilet fordi syntetisk baseline og mutert kilde delte samme Python-objekt. Baseline kopieres nå dypt, og testen bekrefter at opprinnelig kildetekst er uendret før avvisningskontrollen. Ingen kildeverdier eller importvalidering endret. Ny CI påkrevd.
