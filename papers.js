(() => {
  const vaultKey='pocket-level2-access-v1';
  let original,loading,error='',access='';
  const {cases}=window.LEVEL2;
  const from64=value=>Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  function acceptLink(){
    const match=/^#(level2(?:-quiz)?)\/([\w-]{43})$/.exec(location.hash);
    if(match){
      access=match[2];
      history.replaceState(null,'',location.pathname+location.search+'#'+match[1]);
    }else if(!access){
      try{access=localStorage.getItem(vaultKey)||''}catch{}
    }
    return !!match;
  }
  async function readBank(path){
    const token=access;
    const key=await crypto.subtle.importKey('raw',from64(token),'AES-GCM',false,['decrypt']);
    const res=await fetch(path+(path==='questions.bin'?'?v=2':'?v=1'),{referrerPolicy:'no-referrer'});
    if(!res.ok)throw new Error();
    const bytes=new Uint8Array(await res.arrayBuffer());
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
    const bank=JSON.parse(new TextDecoder().decode(plain));
    try{localStorage.setItem(vaultKey,token)}catch{}
    return bank;
  }
  let ready;
  function questions(){
    if(!access)return null;
    if(!ready)ready=readBank('questions.bin').then(bank=>{
      if(bank.length!==234||bank.some(q=>!q.answer.length||!q.explanation||(!q.options[q.answer[0]]&&!q.pictures?.[q.answer[0]])))throw new Error();
      return bank;
    }).catch(err=>{ready=null;throw err});
    return ready;
  }
  async function load(){
    try{
      const bank=await readBank('papers.bin');
      if(bank.length!==cases.length||bank.some((q,i)=>q.id!==cases[i].id))throw new Error();
      original=bank;
    }catch{error='原题暂时未能打开，请检查网络，或重新使用专属链接。'}
    finally{loading=false}
  }
  const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const blocks=items=>items.map(([type,text])=>type==='image'?'<img alt="原题参考图" src="'+text+'">':'<p>'+html(text)+'</p>').join('');
  function view({state,save,openDialog,redraw,animate}){
    const id=state.paper||1;
    const idx=Math.max(0,cases.findIndex(q=>q.id===id));
    const study=cases[idx];
    const full=original?.[idx];
    const progress=q=>q.steps.filter((_,i)=>state.checklists[q.id]?.[i]).length;
    const pick=n=>{
      const next=cases[n];
      if(!next)return;
      state.paper=next.id;save();redraw();window.scrollTo(0,0);
    };
    const root=document.getElementById('main');
    if(access&&!original&&!loading&&!error){
      loading=true;
      load().then(()=>{if(location.hash==='#level2')redraw()});
    }
    root.innerHTML=`<section class="paper practice-page operations-detail level-paper">
      <div class="paper-line"><button class="catalog" id="catalog" type="button"><svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/></svg>套题目录</button>
      <button class="link-button past-button" type="button" data-action="sources">历年考题</button><span>共 ${cases.length} 套</span></div>
      <article class="paper-body">
      <div class="question-meta"><span class="badge">第 ${study.id} 套</span>${study.topic}${full?.alias?' · 同第 '+full.alias+' 套':''}</div>
      <h1>${study.title}</h1>
      ${loading?'<p class="waiting" role="status">加载原题中…</p>':''}
      ${error?'<p role="alert">'+error+' <button class="link-button" id="retry">重试</button></p>':''}
      ${full?'<div class="brief">'+blocks(full.intro)+'</div>':''}
      ${full?.note?'<div class="paper-tools"><button class="button secondary" id="solution">文字解析</button></div>':''}
      ${full?`<div class="task-heading"><h2>操作要求</h2><span id="checked-count">${progress(full)} / ${full.steps.length}</span></div>
        <div class="progress" style="--progress:${progress(full)/full.steps.length}"><span></span></div>
        <div class="tasks">${full.steps.map((step,i)=>`<label><input type="checkbox" value="${i}" ${state.checklists[id]?.[i]?'checked':''}><div>${blocks(step)}</div></label>`).join('')}</div>`
        :`<div class="step-body">${loading||error?'':'<p>首次使用请用手机浏览器打开专属链接，查看完整题目。</p>'}</div>`}
      </article>
      <div class="foot"><button type="button" class="button secondary" id="back-paper" ${idx===0?'disabled':''}>上一套</button>
      <button type="button" class="button" id="forward-paper">${idx===cases.length-1?'套题目录':'下一套'}</button></div></section>`;
    const on=(sel,fn)=>root.querySelector(sel)?.addEventListener('click',fn);
    function catalog(){
      openDialog('二级 Word · 套题目录',`<div class="dialog-scroll">${cases.map((q,i)=>{
        const file=original?.[i];
        return `<button type="button" data-paper="${i}" class="step-link" ${i===idx?'aria-current="step"':''}><span class="step-index">${q.id}</span>${q.title}<small>${file?(file.note?'解析　':'')+progress(file)+' / '+file.steps.length:q.topic}</small></button>`
      }).join('')}</div>`);
      document.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>{b.closest('dialog').close();pick(+b.dataset.paper)});
    }
    on('#catalog',catalog);
    on('#retry',()=>{error='';redraw()});
    on('#back-paper',()=>pick(idx-1));
    on('#forward-paper',()=>idx===cases.length-1?catalog():pick(idx+1));
    on('#solution',()=>openDialog(study.title+' · 文字解析','<div class="dialog-scroll solution">'+html(full.note)+'</div>'));
    root.querySelectorAll('.tasks input').forEach(box=>box.onchange=()=>{
      (state.checklists[id]??=[])[+box.value]=box.checked;save();
      root.querySelector('#checked-count').textContent=progress(full)+' / '+full.steps.length;
      root.querySelector('.progress').style.setProperty('--progress',progress(full)/full.steps.length);
      animate(box,[{transform:'scale(.75)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],240);
    });
    animate(root.querySelector('.paper-body'),[{opacity:.4,transform:'translateY(10px)'},{opacity:1,transform:'none'}],220);
  }
  async function download(id,title) {
    if(!access)throw Error('请先用此浏览器打开一次专属链接');
    const path=id+'.bin';
    const paths=/-(3|5|7)$/.test(id)?[0,1,2,3].map(i=>path+'.'+i):[path];
    const parts=await Promise.all(paths.map(async p=>{
      const res=await fetch(p,{referrerPolicy:'no-referrer'});
      if(!res.ok)throw Error('下载失败，请重试');
      return res.arrayBuffer();
    }));
    const bytes=new Uint8Array(await new Blob(parts).arrayBuffer());
    const key=await crypto.subtle.importKey('raw',from64(access),'AES-GCM',false,['decrypt']);
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data],{type:'application/zip'}));
    a.download=title+'.zip';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  window.papers={view,acceptLink,questions,download};
})();
