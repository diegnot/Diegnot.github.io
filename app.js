
(function(){
  const $ = id => document.getElementById(id);
  const weightInput = $('currentWeight');
  const weightButton = $('saveWeight');
  const weightStatus = $('weightStatus');
  const weightSummary = $('weightSummary');
  const weightHistory = $('weightHistory');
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
  function render(){
    const weights=read(WEIGHT_KEY);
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
