const req=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>a.reduce((s,v)=>s+v,0);
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
export function readTimeBenchmarks(d,f,school,gp){
 req(d.status==='validated-import-log-numeric-snapshot'&&d.region==='4224'&&d.year===2025&&d.rows.length===449&&d.counts.extracted===782&&d.counts.missing===333&&d.actualWorkMinutes===null&&Object.keys(d.tables).length===6,'Ugyldig importregister');
 req(new Set(d.rows.map(r=>JSON.stringify([r.table,Object.entries(r.codes).sort()]))).size===449,'Dupliserte celler');
 for(const r of d.rows)req((r.codes.Region??r.codes.KOKkommuneregion0000)==='4224'&&r.codes.Tid==='2025'&&typeof r.value==='number'&&Number.isFinite(r.value)&&d.tables[r.table]&&/^[a-f0-9]{64}$/.test(d.tables[r.table].sha256),'Ugyldig kildecelle');
 const get=(table,codes)=>{const a=d.rows.filter(r=>r.table===table&&Object.entries(codes).every(([k,v])=>r.codes[k]===v));req(a.length===1&&a[0].unit.base==='antall'&&num(a[0].value),'Mangler entydig antall '+table+JSON.stringify(codes));return a[0].value;};
 const index=(table,i)=>{const a=d.rows.filter(r=>r.table===table&&r.index===i);req(a.length===1&&a[0].unit.base==='antall'&&num(a[0].value),'Mangler celle '+table+':'+i);return a[0].value;};
 const cell=(reg,id,unit)=>{req(reg.region==='4224'&&reg.year==='2025','Feil referanseperiode');const a=reg.rows.filter(r=>r.id===id);req(a.length===1&&a[0].unit.base===unit&&num(a[0].value),'Mangler '+id);return a[0].value;};
 req(f.status==='external-reference-not-local-measurement'&&f.references.length===3&&f.actualWorkMinutes===null,'Ugyldige faktorer');
 const ref=id=>{const a=f.references.filter(r=>r.id===id);req(a.length===1&&a[0].source.startsWith('https://')&&a[0].limitation,'Kilde mangler');return a[0];};
 const g=ref('gp-qualicopc'),s=ref('teacher-sfs'),k=ref('kindergarten-udir');
 req(g.minutes===18.6&&g.sampleGPs===198&&g.reportedMin===10&&g.reportedMax===30&&s.annualHours===1687.5&&s.seniorAnnualHours===1650&&JSON.stringify(s.teachingHours)===JSON.stringify([741,606,635,664,711])&&JSON.stringify(k.hours)===JSON.stringify([21,37,45])&&k.fullTimeHours===45&&k.smallRatio===3&&k.largeRatio===6,'Faktorverdier krever kildekontroll');
 const careCodes=['08.2','18','19','20','21','25'],careDays=careCodes.map(id=>({id,days:get('11644',{Alder:'Ialt',TenesteType:id,ContentsCode:'ForbrukDogn'})}));
 const careTotal=sum(careDays.map(x=>x.days)),meals=get('11644',{Alder:'Ialt',TenesteType:'05'}),alarms=get('11644',{Alder:'Ialt',TenesteType:'06'}),allDays=get('11644',{Alder:'Ialt',TenesteType:'00'});
 req(careTotal+meals+alarms+sum(['26','27','28'].map(id=>get('11644',{Alder:'Ialt',TenesteType:id})))===allDays,'Døgn avviker');
 const grades=Array.from({length:10},(_,i)=>({grade:i+1,count:get('11980',{KOKeierfh0000:'K',KOKtrinn0000:String(i+1).padStart(2,'0'),ContentsCode:'KOSelev0000'})}));
 const pupils=get('11980',{KOKeierfh0000:'K',KOKtrinn0000:'0',ContentsCode:'KOSelev0000'});
 req(sum(grades.map(x=>x.count))===pupils,'Elevtotal avviker');
 const bands=['0032','3340','4100'];
 const ageGroups=['000','001','002','003','004','005','006'].map(age=>{
  const read=band=>get('14522',{KOKalder0000:age,KOKeierforhold0000:'0',KOKoppholdstid0000:band,ContentsCode:'KOSbhgbarn0000'});
  const counts=bands.map(read),total=read('0000');req(sum(counts)===total,'Oppholdskategorier avviker');
  return {age:Number(age),counts,total,weightedPlaces:sum(counts.map((n,i)=>n*k.hours[i]))/k.fullTimeHours};
 });
 const children=sum(ageGroups.map(a=>a.total));
 req(children===get('14522',{KOKalder0000:'F000-006',KOKeierforhold0000:'0',KOKoppholdstid0000:'0000',ContentsCode:'KOSbhgbarn0000'}),'Barnetotal avviker');
 const small=sum(ageGroups.filter(a=>a.age<3).map(a=>a.weightedPlaces)),large=sum(ageGroups.filter(a=>a.age>=3).map(a=>a.weightedPlaces)),weighted=small*2+large;
 const corrected=cell(school,'kindergarten.correctedChildren','antall'),actualFte=cell(school,'kindergarten.basicStaff','årsverk');
 const normFte=small/k.smallRatio+large/k.largeRatio;
 const consultations=cell(gp,'12005:13','antall'),practice=cell(gp,'12005:14','antall');
 const teaching=cell(school,'school.regularTeaching','antall');
 return {status:'reference-benchmarks-not-local-work',care:{allDays,careDays,institutionAndAcuteDays:careTotal,mealServiceDays:meals,alarmServiceDays:alarms},education:{pupils,grades,teaching,teacherScenarios:s.teachingHours.map(annualTeaching=>({annualTeaching,fte:teaching/annualTeaching,annualHours:teaching/annualTeaching*s.annualHours})),contractedTeachers:cell(school,'school.teachers','årsverk')},kindergarten:{children,ageGroups,smallPlaces:small,largePlaces:large,weightedPlaces:weighted,correctedReported:corrected,normFte,reportedBasicFte:actualFte},gp:{consultations,practice,referenceMinutes:g.minutes,consultationScenarioHours:consultations*g.minutes/60,practiceScenarioHours:practice*g.minutes/60},housing:{applications:index('12012',0),refusals:index('12012',1),allocated:index('13140',0),receivedBuilding:index('13021',0),processedBuilding:index('13021',2)},sources:f.references,actualWorkMinutes:null,verifiedMinimumHours:null,totalHours:null,overallFeasibility:null};
}
