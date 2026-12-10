import {reconcileFeedComposition} from './paradis-feed-composition.mjs';
import {buildFeedProfileIndex} from './paradis-feed-profiles.mjs';
const make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:2}).format(n);
const animals={'dairy-cows':'Melkekyr','suckler-cows':'Ammekyr','other-cattle':'Andre storfe','sheep':'Sauer over ett år','other-animals':'Andre dyr, inkludert lam'};
const classes={roughage:'Grovfôr',concentrate:'Kraftfôr',other:'Annet fôr'};
const names={grossEnergyMJPerKgDM:'Bruttoenergi',crudeProteinGPerKgDM:'Råprotein',calciumGPerKgDM:'Kalsium',phosphorusGPerKgDM:'Fosfor'};
export async function mountFeedComposition(host,feed){
 if(feed.status!=='balanced-feed-scenario')return;
 const panel=make('details');panel.id='feed-composition';panel.append(make('summary','Fôrets kjemiske næringsinnhold (R13.4)'));host.append(panel);
 const status=make('p','Laster referanseprofiler …');status.setAttribute('role','status');status.id='feed-composition-status';panel.append(status);
 let library;
 try{const res=await fetch('docs/REGJERING-FORPROFILER-R133.json');if(!res.ok)throw Error('Kildebibliotek utilgjengelig');library=await res.json();buildFeedProfileIndex(library);}
 catch(e){status.textContent='Fôrprofiler kunne ikke lastes: '+e.message;return;}
 if(!panel.isConnected)return;
 panel.append(make('p','Fordel antatt opptak i kg tørrstoff. Tabellverdiene er ikke lokale målinger. Beite er allerede med i opptaket; ikke legg til ekstra beite.'));
 const fields={};
 for(const g of feed.groups){
  fields[g.id]={};
  for(const [c,kg] of Object.entries(g.demandKgDM)){
   fields[g.id][c]=[];if(kg===0)continue;
   const d=make('details');d.open=true;d.dataset.compositionGroup=g.id+'-'+c;d.append(make('summary',animals[g.id]+' · '+classes[c]+' · '+fmt(kg)+' kg TS'));
   for(const p of [...library.profiles.filter(x=>x.feedClass===c),{id:null,label:'Ukjent sammensetning'}]){
    const l=make('label',p.label+' (kg TS) '),input=make('input');input.type='number';input.min='0';input.step='any';input.placeholder='Ikke valgt';input.dataset.compositionProfile=p.id??'unknown';l.append(input);d.append(l);fields[g.id][c].push({profileId:p.id,input});
   }panel.append(d);
  }
 }
 const confirm=make('input');confirm.type='checkbox';confirm.id='feed-composition-confirm';const label=make('label');label.append(confirm,document.createTextNode(' Jeg bekrefter at tomme felt er ubrukte komponenter, og at ukjent fôr er angitt separat.'));panel.append(label);
 const button=make('button','Beregn kjemisk næringsinnhold');button.type='button';button.id='feed-composition-calculate';panel.append(button);
 const result=make('div');result.id='feed-composition-result';panel.append(result);
 const clear=()=>{result.replaceChildren();status.textContent='Ikke beregnet.';};
 panel.addEventListener('input',clear);panel.addEventListener('change',clear);clear();
 button.addEventListener('click',()=>{
  clear();if(!confirm.checked){status.textContent='Bekreft avgrensning før beregning.';return;}
  const selection=Object.fromEntries(Object.entries(fields).map(([id,cs])=>[id,Object.fromEntries(Object.entries(cs).map(([c,fs])=>[c,fs.filter(f=>f.input.value.trim()!==''||f.input.validity.badInput).map(f=>({profileId:f.profileId,kgDM:f.input.validity.badInput?NaN:Number(f.input.value)})).filter(f=>f.kgDM!==0)]))]));
  const r=reconcileFeedComposition(feed,library,selection);
  if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
  status.textContent=r.status==='complete-reference-composition'?'Fullstendig tabellbasert scenario – ikke målt opptak.':'Delvis kildebelagt scenario – ukjent total vises ikke som null.';
  const show=(container,totals,prefix)=>{
   const dl=make('dl');for(const [k,m] of Object.entries(totals)){
    dl.append(make('dt',names[k]));const value=make('dd',m.value===null?'Ukjent total · kjent delsum '+fmt(m.knownSubtotal)+' '+m.unit:fmt(m.value)+' '+m.unit);
    value.dataset.compositionResult=prefix+k;dl.append(value);dl.append(make('dd','Dekket tørrstoff: '+fmt(m.knownKgDM)+' / '+fmt(m.totalKgDM)+' kg'));
   }container.append(dl);
  };
  show(result,r.totals,'total-');for(const g of r.groups){const d=make('details');d.append(make('summary',animals[g.id]));show(d,g.totals,g.id+'-');result.append(d);}
  result.append(make('p','Bruttoenergi er ikke nettoenergi. Ingen vurdering av biologiske behov, faktisk opptak, dyrevelferd eller selvforsyning.'));
 });
}
