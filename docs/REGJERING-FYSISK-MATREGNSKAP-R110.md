# R11.0 – fysisk matregnskap

Seks matvareområder sammenstiller R10.7 (35 produksjonsreferanser), R10.8 (22 beregnede handelsmengder) og R10.9 (199 positive fangstceller). Ingen nye kildeverdier og ingen summering av fangst. Avling per dekar, fôr og samlede korntotaler beholdes i kilderegisteret men brukes ikke som produksjonsposter her. Fisk og sjømat inkluderer algereferanser separat; de klassifiseres ikke automatisk som mat. Omregning fra tonn til kg er kun enhetsomregning, ikke fra slaktevekt/rundvekt til spiselig mengde. Handelsfil foreløpig. Fangstuttrekket har 9636 manglende celler.

Før beregning av fysisk forsyning: sammenlignbar produkt- og vektavgrensning; lagerendringer; bearbeiding og ikke-matbruk; svinn; spiselig mengde og næringsinnhold; faktisk matforbruk. Alle resultatfelter for fysisk forsyning, selvforsyning, lokal andel og faktisk arbeidstid forblir null (ukjent). Ingen lokal befolkningsfordeling. Ingen endring av eksisterende kommunal arbeidsdekning.

## Enhetskontroll

Første R11.0-test (48285410927) avdekket binær flyttallsstøy ved 263,1 × 1 000 000. Omregningen returnerer nå hele kg bare når kildemengden faktisk er representerbar innen numerisk toleranse; originalverdien og enheten beholdes. Verdier med reell under-kg-presisjon avvises fremfor å avrundes skjult. Ny CI påkrevd.
