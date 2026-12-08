import {bands,capacityFields,compareRooms} from './paradis-sambruk.mjs';
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:1});
const num=id=>{const s=el(id).value.trim();return /^\d+$/.test(s)?Number(s):null;};
const container=el('room-bands');
for(const [id,label] of bands){const section=document.createElement('section'),h=document.createElement('h3'),form=document.createElement('div');h.textContent=label;form.className='r07-form';section.append(h,form);container.append(section);for(const [k,name] of capacityFields){const l=document.createElement('label'),i=document.createElement('input');l.textContent=name+' (romtimer/uke)';i.id='room-'+id+'-'+k;i.inputMode='numeric';i.maxLength=10;l.append(i);form.append(l);}}
function render(){
 const p={roomCount:num('room-count'),...Object.fromEntries(['category','boundary','period','source'].map(k=>[k,el('room-'+k).value])),...Object.fromEntries(['compatible','protected','disjoint','accessible'].map(k=>[k,el('room-'+k).checked])),bands:Object.fromEntries(bands.map(([id])=>[id,Object.fromEntries(capacityFields.map(([k])=>[k,num('room-'+id+'-'+k)]))]))};
 const x=compareRooms(p),t=x.totals;
 el('room-status').textContent=t?'Avstemt scenario for representativ uke – øvre kapasitetsgrense, ikke en bookingplan.':'Ufullstendig: '+x.issues.join('; ');
 for(const k of ['available','possible','uncovered','unused'])el('room-result-'+k).textContent=t?fmt(t[k])+' romtimer':'Ukjent';
 el('room-coverage').textContent=x.coverage==null?'Ukjent / ikke relevant':fmt(x.coverage*100)+' %';
 const list=el('room-results-bands');list.replaceChildren();if(t)for(const b of x.rows){const p=document.createElement('p');p.textContent=b.label+': opptil '+fmt(b.possible)+' av '+fmt(b.demand)+' romtimer kan dekkes; '+fmt(b.uncovered)+' udekket.';list.append(p);}
}
el('shared-rooms').addEventListener('input',render);el('shared-rooms').addEventListener('change',render);render();el('room-load').textContent='Sambruksregnskap klart – ingen forhåndsutfylte tall.';
