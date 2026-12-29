const D=window.REPORT_DATA;
const fmt=(v,unit)=>v==null?'Sin dato':unit==='seconds'?`${v} s`:unit==='percent'?`${Number(v).toLocaleString('es-CO',{maximumFractionDigits:1})}%`:v;
const good=(it,v)=>it.direction==='lower'?v<=it.target:v>=it.target;
const dec=(it)=>it.values[it.values.length-1];
const percentIndicators=D.indicators.filter(x=>x.unit==='percent'&&dec(x)!=null);
const passed=percentIndicators.filter(x=>good(x,dec(x))).length;
const failed=percentIndicators.length-passed;
document.getElementById('kpis').innerHTML=[
 ['Cumplen la meta',passed,'Indicadores porcentuales con dato que alcanzan el umbral contractual'],
 ['Requieren seguimiento',failed,'Indicadores porcentuales con dato que no alcanzan el umbral contractual']
].map(x=>`<article class="kpi"><label>${x[0]}</label><strong>${x[1]}</strong><small>${x[2]}</small></article>`).join('');
const groups=['Todos',...new Set(D.indicators.map(x=>x.group))];
const select=document.getElementById('groupFilter');
groups.slice(1).forEach(g=>select.add(new Option(g,g)));
function drawChart(it){
 const vals=it.values.map(v=>typeof v==='number'?v:null), valid=vals.filter(v=>v!=null);
 const max=it.unit==='seconds'?Math.max(it.target||0,...valid)*1.15:100;
 const min=0, W=520,H=105, pad=8;
 const pts=vals.map((v,i)=>v==null?null:[pad+i*(W-2*pad)/(vals.length-1),H-pad-(v-min)/(max-min)*(H-2*pad)]);
 const path=pts.filter(Boolean).map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
 const targetY=it.target==null?null:H-pad-(it.target-min)/(max-min)*(H-2*pad);
 const points=pts.map((p,i)=>p?`<g><circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#087a42"/><text x="${p[0]}" y="${Math.max(13,p[1]-18)}" text-anchor="middle" class="value-label">${it.unit==='seconds'?vals[i]+'s':Number(vals[i]).toLocaleString('es-CO',{maximumFractionDigits:1})+'%'}</text></g>`:'').join('');
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${targetY!==null?`<line class="targetline" x1="0" y1="${targetY}" x2="${W}" y2="${targetY}"/>`:''}<path d="${path}" fill="none" stroke="#00a94f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${points}</svg><div class="chart-labels">${D.months.map(m=>`<span>${m.slice(0,3)}</span>`).join('')}</div>`;
}
function renderIndicators(group='Todos'){
 const items=D.indicators.filter(x=>group==='Todos'||x.group===group);
 document.getElementById('indicatorCards').innerHTML=items.map(it=>{
  const v=dec(it), isMissing=v==null, ok=!isMissing&&good(it,v);
  const status=isMissing?'':ok?'Cumple la meta':'Requiere seguimiento';
  const cls=isMissing?'missing':ok?'':'near';
  const value=fmt(v,it.unit);
  const target=it.target==null?'Meta según plazo contractual':`Meta: ${fmt(it.target,it.unit)}`;
  return `<article class="indicator"><div class="indicator-top"><div><h3>${it.name}</h3>${status?`<span class="status ${cls}">${status}</span>`:""}</div><div class="metric">${value}</div></div><div class="note">${it.group} · ${target}</div>${it.unit==='percent'||it.unit==='seconds'?drawChart(it):'<div class="note">Registro: '+(v??'Sin dato')+'</div>'}</article>`;
 }).join('');
}
select.addEventListener('change',e=>renderIndicators(e.target.value));
renderIndicators();
const byGroup={};
D.indicators.forEach(it=>(byGroup[it.group]??=[]).push(it));
document.getElementById('processGrid').innerHTML=Object.entries(byGroup).map(([g,items])=>`<article class="process"><h3>${g}</h3><ul>${items.map(it=>{const v=dec(it);return `<li>${it.short}: <b>${fmt(v,it.unit)}</b></li>`}).join('')}</ul></article>`).join('');
