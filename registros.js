(function(){
  const TRAININGS = {"A": ["1. Supino reto com barra", "2. Supino inclinado com halteres", "3. Crucifixo com halteres", "4. Tríceps testa com barra EZ", "5. Extensão unilateral acima da cabeça"], "B": ["1. Remada curvada com barra", "2. Puxada alta pronada", "3. Remada unilateral com halter", "4. Rosca direta com barra EZ", "5. Rosca martelo"], "C": ["1. Leg press", "2. Cadeira extensora", "3. Cadeira flexora", "4. Panturrilha no leg press", "5. Cadeira adutora"], "D": ["1. Supino reto com halteres", "2. Supino inclinado com halteres", "3. Crossover no cabo", "4. Rosca Scott", "5. Rosca inclinada com halteres", "6. Extensão de tríceps acima da cabeça", "7. Tríceps na polia com corda"], "S": ["1. Puxada neutra", "2. Remada com peito apoiado", "3. Crucifixo inverso com halteres"]};
  const KEY='meu-treino-historico-exercicios-v1';
  const COLORS=['#70d6a6','#78b7ff','#f4b860','#d69cff','#ff8c9b','#80d8d8','#c5d477'];
  const $=id=>document.getElementById(id);
  const trainingSelect=$('trainingSelect');
  const progress=$('exerciseProgress'), chart=$('loadChart'), summary=$('loadSummary'), historyBox=$('selectedHistory'), legend=$('loadLegend');
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function num(v){const n=Number(String(v).replace(',','.').replace(/[^\d.-]/g,''));return Number.isFinite(n)?n:null}
  function fmt(v){return (v>0?'+':'')+v.toFixed(1).replace('.',',')+' kg'}
  function recordsForTraining(){const names=TRAININGS[trainingSelect.value]||[];return read().filter(r=>names.includes(r.name))}
  function exerciseRows(name){return recordsForTraining().filter(r=>r.name===name).map(r=>({...r,n:num(r.load)})).filter(r=>r.n!==null)}
  function renderProgress(){
    const names=TRAININGS[trainingSelect.value]||[];
    progress.innerHTML=names.map(name=>{
      const rows=exerciseRows(name),first=rows.length?rows[0].n:null,last=rows.length?rows[rows.length-1].n:null;
      const delta=rows.length>1?last-first:0;
      const label=rows.length>1?fmt(delta):(rows.length===1?'1 registro':'Sem registros');
      return `<article class="progress-card"><span>${esc(name)}</span><strong>${rows.length?last.toLocaleString('pt-BR')+' kg':'—'}</strong><small>${label}${rows.length>1?' desde o primeiro registro':''}</small></article>`;
    }).join('');
    renderChart();renderHistory();
  }
  function renderChart(){
    const names=TRAININGS[trainingSelect.value]||[];
    const all=recordsForTraining();
    const dates=[...new Set(all.map(r=>String(r.date||'')))];
    if(!dates.length){
      chart.innerHTML='<div class="chart-empty">Registre as cargas dos exercícios deste treino para começar a comparar a evolução.</div>';
      legend.innerHTML='';summary.textContent='Nenhuma carga registrada para este treino.';
      return;
    }
    const series=names.map((name,i)=>{
      const rows=exerciseRows(name);
      const byDate={};
      rows.forEach(r=>{byDate[String(r.date||'')]=r.n});
      return {name,color:COLORS[i%COLORS.length],values:dates.map(d=>Object.prototype.hasOwnProperty.call(byDate,d)?byDate[d]:null),rows};
    }).filter(s=>s.values.some(v=>v!==null));
    if(!series.length){
      chart.innerHTML='<div class="chart-empty">Os registros encontrados não possuem cargas numéricas válidas.</div>';
      legend.innerHTML='';summary.textContent='';return;
    }
    const vals=series.flatMap(s=>s.values.filter(v=>v!==null));
    const min=Math.min(...vals),max=Math.max(...vals),pad=Math.max((max-min)*.18,1);
    const w=700,h=300,l=52,r=20,t=22,b=55,lo=Math.max(0,min-pad),hi=max+pad;
    const x=i=>dates.length===1?w/2:l+i*(w-l-r)/(dates.length-1);
    const y=v=>t+(hi-v)*(h-t-b)/(hi-lo);
    const grid=[0,1,2,3,4].map(i=>{const v=hi-(hi-lo)*i/4,yy=y(v);return `<line x1="${l}" y1="${yy}" x2="${w-r}" y2="${yy}" stroke="#dce5e8" stroke-dasharray="4 5"/><text x="${l-9}" y="${yy+4}" text-anchor="end" fill="#a9bbc2" font-size="11">${v.toFixed(0)}</text>`}).join('');
    const xlabels=dates.map((d,i)=>`<text x="${x(i)}" y="${h-18}" text-anchor="middle" fill="#b7c8ce" font-size="11">${esc(d)}</text>`).join('');
    const lines=series.map(s=>{
      let segments=[],current=[];
      s.values.forEach((v,i)=>{if(v===null){if(current.length)segments.push(current);current=[]}else current.push([x(i),y(v)])});
      if(current.length)segments.push(current);
      const paths=segments.map(seg=>seg.length>1?`<polyline points="${seg.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${s.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`:``).join('');
      const dots=s.values.map((v,i)=>v===null?'':`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="${s.color}" stroke="#10252c" stroke-width="2"><title>${esc(s.name)} · ${esc(dates[i])}: ${v} kg</title></circle>`).join('');
      return paths+dots;
    }).join('');
    chart.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Gráfico com ${series.length} linhas de evolução das cargas" preserveAspectRatio="xMidYMid meet">${grid}${lines}${xlabels}</svg>`;
    legend.innerHTML=series.map(s=>`<span class="legend-item"><i style="background:${s.color}"></i>${esc(s.name.replace(/^\d+\.\s*/,''))}</span>`).join('');
    const summaries=series.map(s=>{
      const valid=s.values.filter(v=>v!==null),delta=valid.length>1?valid[valid.length-1]-valid[0]:null;
      return `<div>${esc(s.name)}: <strong>${delta===null?'aguardando novo registro':fmt(delta)}</strong></div>`;
    }).join('');
    summary.innerHTML=`<strong>Variação por exercício</strong>${summaries}`;
  }
  function renderHistory(){
    const names=TRAININGS[trainingSelect.value]||[];
    const rows=read().filter(r=>names.includes(r.name)).slice().reverse().slice(0,30);
    historyBox.innerHTML=rows.length?rows.map(r=>`<div class="history-entry"><span>${esc(r.date)} · ${esc(r.name)}<br><small>${esc(r.reps)} repetições</small></span><strong>${esc(r.load)} kg</strong></div>`).join(''):'Nenhum registro encontrado para este treino.';
  }
  trainingSelect.addEventListener('change',renderProgress);
  renderProgress();
})();