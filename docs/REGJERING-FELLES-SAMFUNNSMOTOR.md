# Felles samfunnsmotor V4

Alle tre simulatorene bruker et versjonert felles scenarioregister i nettleserfanens sessionStorage. Ingen server, brukerprofil, sporing eller synkronisering mellom enheter er innført. Bruk ikke personopplysninger. Nettleserinnstillinger kan hindre lagring; vis status. Data kan forsvinne ved lukking av fanen, og nettlesere kan kopiere en økt ved duplisering av fanen.

V1 eier seks felles scenarioparametere. V2 og V3 viser felles innbyggertall og teoretiske timer. V2 viser også V1s skalerte offentlige referanser, adskilt fra lokale budsjettfelt. Budsjetter og overgangsår holdes i separate områder per innbyggertall. Endrede parametere skal vurderes mot lagrede beløp; det finnes ingen automatisk kostnadsskalering eller netto arbeidskapasitetsberegning. V2s tall beskriver et selvstendig analyseår, ikke alle V3-år.

V3 kan eksplisitt hente seks entydige summer fra fullstendig V2 til et valgt år uten eksisterende økonomifelt: eksisterende drift, beholdt drift, overgangsdrift, investering, ekstern drifts- og investeringsfinansiering. Ny drift og ordinære inntektsendringer vises som referanser for manuell fordeling. Lån, avdrag, netto timer og rettighetsforutsetning må fortsatt fastsettes. Ingen overskriving, ingen automatisk gjentakelse i senere år, ingen garanti om likt prisår eller tjenesteomfang. V3 er et øyeblikksbilde ved overføring, ikke en dynamisk kobling til V2. Ved senere endringer må tallene avstemmes igjen.

Nullstilling gjelder den aktuelle simulatoren; samfunnssimulatorens nullstilling endrer felles parametere, men sletter ikke budsjettene. Økonomisk grunnkontroll og faktiske kostnader er fortsatt ikke dokumentert. Neste steg: felles prisår, scenario-ID, kilder per felt og maskinlesbar import/eksport.
