# Samfunnslaboratoriet V10

Felles kontrollpanel for V1–V9. Bruker de eksisterende beregningsmotorene direkte. Ingen ny modell for faktisk gjennomførbarhet. Status per delmodell: modellreferanse, uavklart grunnlag, beregnet avvik eller beregnet delregnskap. Påviste gap prioriteres over ukjent status der begge foreligger. Ingen samlet poengsum eller godkjenning. Ukjente verdier vises ikke som 0; beregnede resultater er fremdeles scenarioer.

Aktivt scenario kan byttes mellom allerede aktiverte innbyggertall, også der regnskapene fortsatt er tomme. V1 registrerer aktivt innbyggertall i øktlageret uten å overskrive eksisterende regnskap. Andre V1-parametere beholdes ved bytte; V4-regnskap ligger separat per innbyggertall. En eksplisitt lagret referanse er en avgrenset kopi av både parametere og hele regnskapsområdet. Ny lagring erstatter kun referansen, ikke aktive regnskap. Sammenligning viser begge kolonner uten automatisk økonomisk differanse, fordi år, geografi og omfang kan være ulike. Ingen implisitt skalering av økonomi. Kun lokal øktlagring, ikke varig arkiv, server eller synkronisering.

V8 stresstest sammenligner samme inngangsdata med valgt svikt og uten svikt. Endrer ingen inngangsdata. Normaldrift kan allerede ha underskudd. Utgifter og markedsinntekter reagerer ikke automatisk på svikt. Status er begrenset til mål i de eksisterende motorene. Kilder, faktisk kapasitet, rettigheter, lovverk, økologiske rammer og faglig kvalitet krever uavhengig vurdering.

Neste leveranse: samle testede PR-er i én publiserbar kjede, faktisk lokal nullmåling og uavhengig faglig avstemming før flere modellutvidelser.
