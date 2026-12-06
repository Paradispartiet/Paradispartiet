import {actors,flows,timeFields,calculateMarket} from './paradis-market.mjs';
import {scopeFor} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),scope=scopeFor(shared),plan=()=>scope.market;
const fmt=(n,u='kr')=>n==null?'–':(u==='kr'?(n/1e6).toLocaleString('nb-NO',{maximumFractionDigits:3})+' mill. kr':n.toLocaleString('nb-NO',{maximumFractionDigits:2})+' '+u);
const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const groups={basic:flows.slice(0,3),public:flows.slice(3,7),free:flows.slice(7,13),external:flows.slice(13),time:timeFields};
let active='basic';
function lines(id,rows){const p=el(id);p.replaceChildren();for(const [label,value] of rows){const line=make('div',undefined,'op-line');line.append(make('span',label),make('strong',value));p.append(line);}}
function render(){const x=calculateMarket(shared.input,scope),m=x.money,t=x.time;
 el('market-status').textContent=m?'Årsstrømmer avstemt som scenario, ikke dokumentert finansiering.':'Pengekretsløpet kan ikke beregnes før alle pengeposter og underlag er utfylt.';
 el('market-problems').replaceChildren(...x.problems.map(p=>make('p',p,'op-warning')));
 for(const [id,k] of [['market-basic','basic'],['market-gap','publicGap'],['market-trade','tradeBalance'],['market-closure','closure']])el(id).textContent=fmt(m?.[k]);
 const balances=el('market-balances');balances.replaceChildren();
 for(const [id,name] of actors){const box=make('section');box.append(make('h3',name));const a=m?.balances[id];for(const [label,value] of [['Innbetaling',a?.in],['Utbetaling',a?.out],['Netto kontantstrøm',a?.balance]]){const line=make('div',undefined,'op-line');line.append(make('span',label),make('strong',fmt(value)));box.append(line);}balances.append(box);}
 lines('market-summary',[['Samlet import',fmt(m?.imports)],['Eksport',fmt(m?.exports)],['Skatter og avgifter',fmt(m?.tax)]]);
 lines('market-time',[['V1: teoretisk samfunnsinnsats (ikke netto)',fmt(x.theoreticalHours,'t')],['Disponibel tid i dette regnskapet',fmt(t?.available,'t')],['Fordelt tid',fmt(t?.allocated,'t')],['Gjenstående tid (negativ = overfordelt)',fmt(t?.remaining,'t')],['Godskrevet innsats inkl. omsorg/opplæring',fmt(t?.credited,'t')],['Udekket direkte BasicMarked-behov (negativ = overskudd)',fmt(t?.directGap,'t')]]);
 lines('market-comparison',[['BasicMarked-utgift, V9 minus V8',fmt(x.comparison?.basicDifference)],['Offentlig gap, V9 minus V8',fmt(x.comparison?.publicGapDifference)]]);
}
function select(id){active=id;el('market-section').value=id;const isTime=id==='time',row=isTime?plan().time:plan().money,sourceKey=isTime?'timeSource':'moneySource';el('market-unit').textContent=isTime?'Timer per år. Samme time kan bare føres én gang.':'Millioner kroner per år. Høyst tre desimaler. Tomt = ukjent, 0 = eksplisitt null.';el('market-source').value=plan()[sourceKey]??'';const parent=el('market-fields');parent.replaceChildren();for(const [key,label] of groups[id]){const l=make('label',label),i=make('input');i.id='market-'+key;i.value=row[key]??'';i.placeholder='Ukjent';i.inputMode='decimal';i.maxLength=200;l.append(i);parent.append(l);i.addEventListener('input',()=>{row[key]=i.value;persist();render();});}render();}
function load(){el('market-boundary').value=plan().boundary??'';el('market-confirmed').checked=plan().confirmed===true;el('market-compare').checked=plan().compareOperation===true;select('basic');}
el('market-section').addEventListener('change',()=>select(el('market-section').value));
el('market-boundary').addEventListener('input',()=>{plan().boundary=el('market-boundary').value;persist();render();});
for(const [id,key] of [['market-confirmed','confirmed'],['market-compare','compareOperation']])el(id).addEventListener('change',()=>{plan()[key]=el(id).checked;persist();render();});
el('market-source').addEventListener('input',()=>{plan()[active==='time'?'timeSource':'moneySource']=el('market-source').value;persist();render();});
el('market-reset').addEventListener('click',()=>{scope.market={money:{},time:{}};persist();load();});
showShared();load();
