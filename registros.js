(function(){
  const TRAININGS = {"A": ["1. Supino reto com barra", "2. Supino inclinado com halteres", "3. Crucifixo com halteres", "4. Tríceps testa com barra EZ", "5. Extensão unilateral acima da cabeça"], "B": ["1. Remada curvada com barra", "2. Puxada alta pronada", "3. Remada unilateral com halter", "4. Rosca direta com barra EZ", "5. Rosca martelo"], "C": ["1. Leg press", "2. Cadeira extensora", "3. Cadeira flexora", "4. Panturrilha no leg press", "5. Cadeira adutora"], "D": ["1. Supino reto com halteres", "2. Supino inclinado com halteres", "3. Crossover no cabo", "4. Rosca Scott", "5. Rosca inclinada com halteres", "6. Extensão de tríceps acima da cabeça", "7. Tríceps na polia com corda"], "S": ["1. Puxada neutra", "2. Remada com peito apoiado", "3. Crucifixo inverso com halteres"]};
  const KEY='meu-treino-historico-exercicios-v1';
  const $=id=>document.getElementById(id);
  const trainingSelect=$('trainingSelect'), exerciseSelect=$('exerciseSelect');
  const progress=$('exerciseProgress'), chart=$('loadChart'), summary=$('loadSummary'), historyBox=$('selectedHistory');
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function num(v){const n=Number(String(v).replace(',','.').replace(/[^\d.-]/g,''));return Number.isFinite(n)?n:null}
  function fmt(v){return (v>0?'+':'')+v.toFixed(1).replace('.',',')+' kg'}
  function currentRecords(){const names=TRAININGS[trainingSelect.value]||[];return read().filter(r=>names.includes(r.name))}
  function renderProgress(){
    const names=TRAININGS[trainingSelect.value]||[], records=currentRecords();
    progress.innerHTML=names.map(name=>{
      const rows=records.filter(r=>r.name===name).map(r=>({...r,n:num(r.load)})).filter(r=>r.n!==null);
      const first=rows.length?rows[0].n:null,last=rows.length?rows[rows.length-1].n:null;
      const delta=rows.length>1?last-first:0;
      const label=rows.length>1?fmt(delta):(rows.length===1?'1 registro':'Sem registros');
      return `<article class="progress-card"><span>${esc(name)}</span><strong>${rows.length?last.toLocaleString('pt-BR')+' kg':'—'}</strong><small>${label}${rows.length>1?' desde o primeiro registro':''}</small></article>`;
    }).join('');
    exerciseSelect.innerHTML=names.map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join('');
    renderChart();renderHistory();
  }
  function renderChart(){
    const name=exerciseSelect.value, rows=currentRecords().filter(r=>r.name===name).map(r=>({...r,n:num(r.load)})).filter(r=>r.n!==null);
    if(!rows.length){chart.innerHTML='<div class="chart-empty">Registre este exercício em mais de uma sessão para acompanhar a evolução.</div>';summary.textContent='Nenhuma carga registrada para este exercício.';return}
    const w=640,h=260,l=50,r=20,t=20,b=48,min=Math.min(...rows.map(x=>x.n)),max=Math.max(...rows.map(x=>x.n)),pad=Math.max((max-min)*.2,.5),lo=min-pad,hi=max+pad;
    const x=i=>rows.length===1?w/2:l+i*(w-l-r)/(rows.length-1),y=v=>t+(hi-v)*(h-t-b)/(hi-lo);
    const pts=rows.map((d,i)=>`${x(i)},${y(d.n)}`).join(' ');
    const grid=[0,1,2,3].map(i=>{let v=hi-(hi-lo)*i/3,yy=y(v);return `<line x1="${l}" y1="${yy}" x2="${w-r}" y2="${yy}" stroke="#dce5e8" stroke-dasharray="4 5"/><text x="${l-9}" y="${yy+4}" text-anchor="end" fill="#a9bbc2" font-size="11">${v.toFixed(1).replace('.',',')}</text>`}).join('');
    const dots=rows.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.n)}" r="5" fill="#70d6a6" stroke="#10252c" stroke-width="2"><title>${esc(d.date)}: ${d.n} kg</title></circle><text x="${x(i)}" y="${h-17}" text-anchor="middle" fill="#b7c8ce" font-size="11">${esc(d.date)}</text>`).join('');
    chart.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Evolução de carga de ${esc(name)}" preserveAspectRatio="xMidYMid meet">${grid}<polyline points="${pts}" fill="none" stroke="#70d6a6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`;
    const delta=rows.length>1?rows[rows.length-1].n-rows[0].n:0;
    summary.innerHTML=`<strong>Última carga: ${rows[rows.length-1].n.toLocaleString('pt-BR')} kg</strong><br>Variação desde o primeiro registro: ${rows.length>1?fmt(delta):'aguardando nova sessão'} · ${rows.length} registro(s)`;
  }
  function renderHistory(){
    const names=TRAININGS[trainingSelect.value]||[];
    const rows=read().filter(r=>names.includes(r.name)).slice().reverse().slice(0,30);
    historyBox.innerHTML=rows.length?rows.map(r=>`<div class="history-entry"><span>${esc(r.date)} · ${esc(r.name)}<br><small>${esc(r.reps)} repetições</small></span><strong>${esc(r.load)} kg</strong></div>`).join(''):'Nenhum registro encontrado para este treino.';
  }
  trainingSelect.addEventListener('change',renderProgress);
  exerciseSelect.addEventListener('change',renderChart);
  renderProgress();
})();