
(function(){
  const $ = id => document.getElementById(id);
  const weightInput = $('currentWeight');
  const weightButton = $('saveWeight');
  const weightStatus = $('weightStatus');
  const weightSummary = $('weightSummary');
  const weightHistory = $('weightHistory');
  const weightChart = $('weightChart');
  const exerciseHistory = $('exerciseHistory');
  const WEIGHT_KEY = 'meu-treino-historico-peso-v1';
  const EX_KEY = 'meu-treino-historico-exercicios-v1';
  const CURRENT_KEY = 'meu-treino-peso-atual';

  function read(key){
    try { return JSON.parse(localStorage.getItem(key) || '[]'); }
    catch(e){ return []; }
  }
  function write(key,value){
    localStorage.setItem(key,JSON.stringify(value));
  }
  function today(){
    return new Date().toLocaleDateString('pt-BR');
  }
  function safeText(value){
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function renderWeightChart(weights){
    if(!weights.length){
      weightChart.innerHTML='<div class="chart-empty">Seu gráfico aparecerá aqui depois do primeiro registro.</div>';
      return;
    }
    const data=weights.map(w=>({value:Number(String(w.value).replace(',','.')),date:String(w.date||'')})).filter(x=>Number.isFinite(x.value));
    if(!data.length){weightChart.textContent='Não há registros válidos para exibir.';return;}
    const width=640,height=250,left=48,right=18,top=20,bottom=48;
    const min=Math.min(...data.map(d=>d.value)),max=Math.max(...data.map(d=>d.value));
    const padding=Math.max((max-min)*0.22,0.5),low=min-padding,high=max+padding;
    const x=i=>data.length===1?width/2:left+i*(width-left-right)/(data.length-1);
    const y=v=>top+(high-v)*(height-top-bottom)/(high-low);
    const points=data.map((d,i)=>`${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
    const grid=[0,1,2,3].map(i=>{const val=high-(high-low)*i/3,yy=y(val);return `<line x1="${left}" y1="${yy}" x2="${width-right}" y2="${yy}" stroke="#dce5e8" stroke-dasharray="4 5"/><text x="${left-9}" y="${yy+4}" text-anchor="end" fill="#a9bbc2" font-size="11">${val.toFixed(1).replace('.',',')}</text>`}).join('');
    const dots=data.map((d,i)=>{const xx=x(i),yy=y(d.value),label=d.date.replace(/^\d{2}\/(\d{2})\/\d{4}$/,'$1');return `<circle cx="${xx}" cy="${yy}" r="5" fill="#70d6a6" stroke="#10252c" stroke-width="2"><title>${d.date}: ${d.value.toFixed(2).replace('.',',')} kg</title></circle><text x="${xx}" y="${height-17}" text-anchor="middle" fill="#b7c8ce" font-size="11">${label}</text>`}).join('');
    const latest=data[data.length-1];
    weightChart.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Evolução do peso corporal" preserveAspectRatio="xMidYMid meet">${grid}<polyline points="${points}" fill="none" stroke="#70d6a6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg><div class="chart-current"><span>Último registro</span><strong>${latest.value.toFixed(2).replace('.',',')} kg</strong></div>`;
  }
  function render(){
    const weights=read(WEIGHT_KEY);
    renderWeightChart(weights);
    if(weights.length){
      const first=Number(String(weights[0].value).replace(',','.'));
      const last=Number(String(weights[weights.length-1].value).replace(',','.'));
      const diff=last-first;
      const sign=diff>0?'+':'';
      weightSummary.innerHTML='<strong>Peso atual: '+safeText(weights[weights.length-1].value)+' kg</strong><br>Variação desde o primeiro registro: '+sign+diff.toFixed(2).replace('.',',')+' kg · '+weights.length+' registro(s)';
      weightHistory.innerHTML=weights.slice().reverse().slice(0,8).map(w=>'<div class="history-entry"><span>'+safeText(w.date)+'</span><strong>'+safeText(w.value)+' kg</strong></div>').join('');
    } else {
      weightSummary.textContent='Registre seu peso acima para começar a acompanhar sua evolução.';
      weightHistory.textContent='';
    }
    const records=read(EX_KEY).slice().reverse().slice(0,10);
    exerciseHistory.innerHTML=records.length?records.map(r=>'<div class="history-entry"><span>'+safeText(r.date)+' · '+safeText(r.name)+'<br><small>'+safeText(r.reps)+' repetições</small></span><strong>'+safeText(r.load)+'</strong></div>').join(''):'Nenhuma carga registrada ainda.';
  }
  try {
    const saved=localStorage.getItem(CURRENT_KEY);
    if(saved) weightInput.value=saved;
  } catch(e){}
  weightButton.addEventListener('click',function(){
    const value=weightInput.value.trim().replace(/\s*kg\s*/i,'');
    const numeric=Number(value.replace(',','.'));
    if(!value || !Number.isFinite(numeric) || numeric<=0){
      weightStatus.textContent='Digite um peso válido, por exemplo 63,5.';
      weightInput.focus();return;
    }
    try{
      const history=read(WEIGHT_KEY);
      history.push({date:today(),value:numeric.toFixed(2).replace('.',',')});
      write(WEIGHT_KEY,history);
      localStorage.setItem(CURRENT_KEY,numeric.toFixed(2).replace('.',','));
      weightInput.value=numeric.toFixed(2).replace('.',',');
      weightStatus.textContent='Peso registrado em '+today()+'.';
      render();
    }catch(e){weightStatus.textContent='Não foi possível salvar neste navegador.';}
  });
  document.querySelectorAll('.exercise').forEach(card=>{
    const button=card.querySelector('.save-exercise');
    const inputs=card.querySelectorAll('.fields input');
    const status=card.querySelector('.exercise-status');
    button.addEventListener('click',function(){
      const load=inputs[0].value.trim();
      const reps=inputs[1].value.trim();
      if(!load || !reps){
        status.textContent='Preencha a carga e as repetições antes de salvar.';return;
      }
      try{
        const history=read(EX_KEY);
        history.push({date:today(),name:card.dataset.exerciseName,load:load,reps:reps});
        write(EX_KEY,history);
        status.textContent='Registro salvo em '+today()+'.';
        render();
      }catch(e){status.textContent='Não foi possível salvar neste navegador.';}
    });
  });
  render();
})();
