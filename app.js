(() => {
  'use strict';
  const { questions: sourceQuestions, operations:provOps } = window.WORD_DATA;
  const contest = [...sourceQuestions,...window.CONTEST_BASICS].map(question => {
    const correction = window.WORD_ANSWER_CORRECTIONS[question.id];
    return correction ? { ...question, originalAnswer: question.answer, ...correction } : question;
  });
  let topics = {...window.WORD_TOPICS};
  topics['计算机基础']=[null,'先看题目在问哪一部分。处理器负责执行指令，内存临时放正在用的数据，硬盘长期保存文件。字长看一次处理多少位，主频看每秒多少个时钟周期。','网络题先分清对象。网址指向网页，邮箱用 @ 分隔用户名和域名，IPv4 地址写成四段数字，每段从 0 到 255。'];
  const contestTopics=topics;
  const examTopics={...window.WORD_TOPICS,...Object.fromEntries(Object.entries(LEVEL2.topics).map(([k,t])=>[k,[null,...t]]))};
  let finals=false,level=false, questions=contest,operations=provOps;
  const finalData=window.FINALS;
  const finalTopics=contestTopics;
  const finalQuestions=[...finalData.questions,...contest.filter(q=>q.subject==='basic')];
  const matched=['xh-659','xh-660','xh-661','xh-662','xh-212','xh-210'];
  const external=(url,label)=>`<a class="step-link" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  const examLink='https://ncre.neea.edu.cn/html1/report/2501/90-1.htm';
  const basicLink='https://ncre.neea.edu.cn/xhtml1/report/2501/104-1.htm';
  function sources(){
    const recall=(id,name)=>button('past-paper',name+' ›','step-link','data-index="'+id+'"');
    openDialog('二级 · 历年考题',`<div class="dialog-scroll past">
      <h3>2026 年 3 月 · 考生回忆</h3>
      ${button('recall','企业质量管理浅析 · 操作清单 ›','step-link')}
      <h3>2025 年 9 月 · 回忆同主题</h3>
      ${recall(15,'互联网统计报告')}${recall(19,'家长会通知')}
      ${external('https://mjineng.hqqt.com/news/2025-9/17583523426352.html','9 月 20 日考后汇总')}
      <h3>2025 年 3 月 · 回忆同主题</h3>
      ${recall(18,'北京明华中学 · 医保通知')}${recall(21,'德国主要城市')}${recall(19,'家长会通知')}
      ${external('https://m.hqwx.com/news/2025-3/17432162171574.html','3 月 29 日考后汇总')}
      <h3>中国教育考试网 · 官方样题</h3>
      ${imported?button('matched','练习相符的 6 题 ›','step-link'):''}
      ${external(examLink,'MS Office 样题及参考答案')}${external(basicLink,'公共基础样题及参考答案')}
      <h3>公开练习资料</h3>
      ${external('https://cdn.biaoxue100.com/project/material/202109/4458cbe0180c45b02fe3eb01cb40ee391112.pdf#page=42','精选题 · 文档保护（第 42 页）')}
      ${external('https://cdn.biaoxue100.com/project/material/202109/4458cbe0180c45b02fe3eb01cb40ee391112.pdf#page=29','精选题 · 软件测试（第 29 页）')}
    </div>`);
  }
  function recallList(){
    const items=['把 A4 纸张方向改为横向。上、下各留 2 厘米，左、右各留 2.5 厘米。','用渐变填充的艺术字制作报告封面标题。','正文分为等宽两栏，栏间距为 1 字符，显示分隔线。','给质量控制流程段落加 1.5 磅蓝边，底纹设为灰色。','用流程类 SmartArt 呈现流程文字，选择彩色样式。','将质量图居中，文字环绕选四周型。','更新目录域，目录的页码靠右。','在页脚居中显示当前页和总页数。'];
    openDialog('企业质量管理浅析',`<div class="dialog-scroll past"><h3>2026 年 3 月 · 考生回忆节选</h3>
      ${items.map((t,i)=>`<label class="task-row"><input type="checkbox" name="recall" value="${i}" ${state.recall?.[i]?'checked':''}><span>${t}</span></label>`).join('')}
      ${external('https://mjineng.hqqt.com/news/2026-3/17746969455417.html','查看考后回忆来源')}</div>`);
  }
  let years = [...new Set(questions.map(q => q.year))].reverse();
  const main = document.getElementById('main');
  const dialog = document.getElementById('dialog');
  const status = document.getElementById('status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let STORAGE;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[ch]);
  const button = (action, label, cls = 'button secondary', attributes = '') =>
    `<button type="button" class="${cls}" data-action="${action}" ${attributes}>${label}</button>`;
  const select = (name, label, choices, value, cls = '') =>
    `<select class="${cls}" name="${name}" aria-label="${label}">${choices.map(([key, text]) =>
      `<option value="${esc(key)}" ${String(key) === String(value) ? 'selected' : ''}>${esc(text)}</option>`
    ).join('')}</select>`;
  const progress = (value, label) => `<div class="progress" role="progressbar" aria-label="${label}" aria-valuenow="${Math.round(value * 100)}" style="--progress:${value}"><span></span></div>`;
  const headings = (title, text, extra = '') => `<div class="heading"><div><h1>${title}</h1><p>${text}</p></div>${extra}</div>`;
  const optionsFor = values => values.map(value => [value, value]);
  let state, imported, useSource=false, entry=0;
  function changeBank(exam,national){
    finals=national;operations=finals?finalData.operations:provOps;
    useSource=exam&&!!imported;
    level=exam;
    STORAGE=level?'level2-xh-v1':finals?'word-finals-v1':'word-contest-practice-v1';
    questions=level?(imported||[]):finals?finalQuestions:contest;
    years=[...new Set(questions.map(q=>q.year))].sort((a,b)=>b-a);
    topics=level?examTopics:finals?finalTopics:contestTopics;
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(STORAGE)||'{}')||{}}catch{}
    if(level){
      try{
        const shared=JSON.parse(localStorage.getItem('level2-shared-v1')||localStorage.getItem('level2-practice-v1')||'{}')||{};
        for(const k of ['paper','checklists','notebook'])if(shared[k]!==undefined)saved[k]=shared[k];
      }catch{}
    }
    state={
      year:level||finals?'all':'2025',setNo:'all',subject:useSource?'all':'word',positions:{}, kind:'all',order:'original',topic:'all',mode:'practice',
      caseId:finals?operations.at(-1).id:'2025-invite',opMode:'steps',position:'',currentStep:{},attempts:{},wrong:{},stars:{},seen:{},
      mastered:{},checklists:{},timers:{},notebook:'',...saved
    };
    if(level&&imported){
      for(const q of imported.filter(q=>q.sameAs)){
        for(const group of ['seen','wrong','stars']){
          if(state[group][q.id])state[group][q.sameAs]=true;
          delete state[group][q.id];
        }
        if(state.position===q.id&&state.setNo==='all')state.position=q.sameAs;
      }
    }
    shuffleOrder=state.shuffle||[];
    displayTopic=state.displayTopic||'编辑与快捷键';
    queue=[];
  }
  const destination=page=>level?({quiz:'level2-quiz',operations:'level2',knowledge:'level2-knowledge'})[page]:finals?'final-'+page:page;
  const bankCount=()=>level?questions.filter(q=>!q.sameAs).length:questions.length;
  function updateStats(){
    const n=level&&!imported?0:Object.keys(state.seen).length, missed=level&&!imported?0:Object.keys(state.wrong).length;
    document.querySelector('#stat-title').textContent=level?'计算机二级进度':finals?'国赛备考进度':'省初赛进度';
    document.querySelector('#stat-numbers').textContent=level&&!imported?'首次使用请扫专属二维码':'已答 '+n+' / '+bankCount()+' 题';
    document.querySelector('.stats .progress').style.setProperty('--progress',n/Math.max(1,bankCount()));
    document.querySelector('#misses').textContent=missed||'';
  }
  let route, queue = [], current = 0;
  let selection = [];
  let result = null;
  let shuffleOrder = [];
  let advanceTimer;
  let progressTimer;
  let swipe;
  let swallowClick = 0;
  let displayTopic = '编辑与快捷键';

  function say(text) {
    clearTimeout(progressTimer);
    status.textContent = text;
    progressTimer = setTimeout(() => { status.textContent = ''; }, 1550);
  }
  function save() {
    updateStats();
    try {
      localStorage.setItem(STORAGE, JSON.stringify(state));
      if(level)localStorage.setItem('level2-shared-v1',JSON.stringify({paper:state.paper,checklists:state.checklists,notebook:state.notebook}));
    }
    catch { say('浏览器空间不可用，学习记录未能保存'); }
  }
  function topicFor(question) {
    if(question.topic)return question.topic;
    if(question.subject==='basic') return '计算机基础';
    const exact = ['页面布局', '页眉页脚', '表格', '引用', '图文对象', '编辑与快捷键', '文字排版', '文件与视图'];
    return exact.find(key => topics[key][0].test(question.stem)) || '文件与视图';
  }
  function explanationFor(question) {
    return question.explanation || window.WORD_EXPLANATIONS[question.id];
  }
  function dedupKey(question) {
    if(finals||question.origin==='xh')return question.sameAs||question.id;
    const clean = str => str.normalize('NFKC').toLowerCase().replace(/[\s_。．，（）()]/g, '');
    return JSON.stringify([
      clean(question.stem), Object.values(question.options).map(clean).sort(),
      (question.originalAnswer || question.answer).map(id => clean(question.options[id])).sort()
    ]);
  }
  function refreshQueue(keepPosition = true) {
    let candidates = questions.filter(q =>
      (!useSource||state.setNo==='all'||(state.setNo==='matched'?matched.includes(q.id):q.paperNo===(state.setNo==='mock'?0:(Number(state.setNo)-1)%16+1))) &&
      (state.subject==='all' || (q.subject||'word')===state.subject) &&
      (state.year === 'all' || String(q.year) === state.year) &&
      (state.kind === 'all' || state.kind === q.kind) &&
      (state.topic === 'all' || topicFor(q) === state.topic)
    ).sort((a,b) => b.year-a.year || a.number-b.number);
    if (state.order === 'wrong') candidates = candidates.filter(q => state.wrong[dedupKey(q)]);
    if (state.order === 'stars') candidates = candidates.filter(q => state.stars[dedupKey(q)]);
    if (state.year === 'all') {
      const found = new Set();
      candidates = candidates.filter(q => {
        const key = dedupKey(q);
        if (found.has(key)) return false;
        found.add(key);
        return true;
      });
    }
    if (state.order === 'random') {
      const known = new Map(candidates.map(q=>[q.id,q]));
      if (shuffleOrder.length !== candidates.length || shuffleOrder.some(id=>!known.has(id))) {
        shuffleOrder = candidates.map(q=>q.id);
        for (let i=shuffleOrder.length-1;i>0;i--) {
          const j=Math.floor(Math.random()*(i+1));
          [shuffleOrder[i],shuffleOrder[j]]=[shuffleOrder[j],shuffleOrder[i]];
        }
      }
      state.shuffle=shuffleOrder;
      candidates=shuffleOrder.map(id=>known.get(id));
    }
    queue = candidates;
    current = keepPosition ? Math.max(0, queue.findIndex(q=>q.id===state.position)) : 0;
    state.position = queue[current]?.id || '';
  }

  function navState(){
    const reviewing=route==='quiz' && state.order==='wrong';
    document.querySelectorAll('nav a').forEach(a=>{
      a.hash=destination(a.dataset.page);
      if(!reviewing&&a.dataset.page===route)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const review=document.querySelector('nav button');
    if(reviewing)review.setAttribute('aria-current','page');else review.removeAttribute('aria-current');
    document.querySelector('nav').style.setProperty('--tab',reviewing?3:['quiz','operations','knowledge'].indexOf(route));
  }
  async function opening() {
    const loadId=++entry;
    clearTimeout(advanceTimer);
    const linked=window.papers.acceptLink();
    const hash=location.hash.slice(1);
    const exam=hash.startsWith('level2');
    const national=hash.startsWith('final-');
    const previous=level;
    const changed=level!==exam||finals!==national;
    if(dialog.open)dialog.close();
    let loadedNow=false;
    if(exam&&!imported){
      const pending=window.papers.questions();
      if(pending){
        main.innerHTML='<p role="status" class="empty">正在打开小黑课堂题库…</p>';
        try{imported=await pending;loadedNow=true}catch{
          if(loadId!==entry)return;
          if(hash!=='level2'){
            main.innerHTML='<section class="paper empty"><p>题库加载失败，请检查网络或重新打开专属链接。</p><button class="button" data-action="retry-bank">重新加载</button></section>';
            return;
          }
        }
        if(loadId!==entry)return;
      }
    }
    if(!state||changed||linked||loadedNow)changeBank(exam,national);
    if(hash==='final-basic'){
      if(state.subject!=='basic')state.positions[state.subject]=state.position;
      Object.assign(state,{subject:'basic',year:'all',kind:'all',topic:'all',order:'original',position:state.subject==='basic'?state.position:state.positions.basic||''});
      history.replaceState(null,'',location.pathname+location.search+'#final-quiz');
    }
    route=hash.endsWith('operations')||hash==='level2'?'operations':hash.endsWith('knowledge')?'knowledge':'quiz';
    document.body.classList.toggle('level2',level);
    document.body.classList.toggle('finals',finals);
    document.getElementById('final-link').setAttribute('aria-current',finals?'page':'false');
    for(const [id,base] of [['contest-link',''],['final-link','final-'],['level-link','level2-']]){
      document.getElementById(id).hash=base==='level2-'&&route==='operations'?'level2':base+route;
    }
    document.getElementById('level-link').setAttribute('aria-current',level?'page':'false');
    document.getElementById('contest-link').setAttribute('aria-current',level||finals?'false':'page');
    document.title=(level?'计算机二级':finals?'国赛决赛':'省初赛')+' · Word 练习册';
    updateStats();
    clearTimeout(advanceTimer);
    selection = [];
    result = null;
    document.body.dataset.route=route;
    navState();
    if (dialog.open) dialog.close();
    if (route === 'quiz'&&(!level||imported)){refreshQueue();save()}
    render();
    animate(main,[{transform:previous===level?'translateY(9px)':('translateX('+(level?36:-36)+'px)'),opacity:.4},{transform:'none',opacity:1}],250);
    window.scrollTo(0,0);
  }
  const animate = (target, frames, duration = 175) => {
    if (target && !motion.matches && typeof target.animate === 'function') {
      target.animate(frames, { duration, easing:'cubic-bezier(.2,.75,.25,1)' });
    }
  };
  function segment(action, left, right, active, labels) {
    return `<div class="segment" style="--selected:${active===right?1:0}">
      ${button(action, labels[0], '', `data-value="${left}" aria-pressed="${active===left}"`)}
      ${button(action, labels[1], '', `data-value="${right}" aria-pressed="${active===right}"`)}
    </div>`;
  }
  const root=document.documentElement;
  const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
  function focusView(on){
    root.classList.toggle('focus-view',on);
    const control=document.querySelector('.expand');
    control.setAttribute('aria-pressed',String(on));
    control.setAttribute('aria-label',on?'退出全屏':'进入全屏');
    control.querySelector('span').textContent=on?'退出':'全屏';
  }
  async function toggleScreen(){
    clearTimeout(advanceTimer);
    const on=!root.classList.contains('focus-view');
    focusView(on);
    const request=root.requestFullscreen||root.webkitRequestFullscreen;
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    if(!on){
      if(fullscreenElement()&&exit)try{await exit.call(document)}catch{focusView(!!fullscreenElement())}
      return;
    }
    try{
      if(!request)throw Error();
      await request.call(root);
    }catch{
      say('浏览器未允许系统全屏，已切换到专注模式');
    }
  }
  for(const event of ['fullscreenchange','webkitfullscreenchange']){
    document.addEventListener(event,()=>focusView(!!fullscreenElement()));
  }
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!dialog.open&&!fullscreenElement())focusView(false);
  });
  function quizShell() {
    return `<h1 class="sr-only">客观题练习</h1>
      <section class="paper practice-page" aria-label="练习题">
        <div class="quiz-header">
          ${finals&&state.order!=='wrong'?`<div class="final-subject">${segment('final-subject','word','basic',state.subject,['国赛 Word · 58','公共基础 · 120'])}</div>`:''}
          <div class="quiz-top">
            ${segment('mode','memory','practice',state.mode,['背题','刷题'])}
            <span class="spacer"></span>
            ${level?button('sources','历年考题','link-button past-button'):''}
            <button type="button" class="leave-focus" data-action="fullscreen" aria-label="退出全屏">退出全屏</button>
            ${button('map','<span id="counter"></span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>','button secondary sheet-progress','aria-label="打开答题卡"')}
          </div>
          ${progress(0,'题目位置')}
        </div>
        <div class="stage" id="stage"></div>
        <div class="foot">
          ${button('prev','‹ 上一题')}
          ${button('favorite','☆ 收藏','link-button quick-star')}
          ${button('next','下一题 ›','button')}
        </div>
      </section>`;
  }
  function formatOption(q,id,label){
    const f=q.mathOptions?.[id];
    if(f){
      const expression=esc(f).replaceAll('＝','=').replaceAll('＜','&lt;').replace(/\{([^}]+)\}/g,'<sub>$1</sub>').replaceAll('⋈','<span class="join">⋈</span>');
      return '<span class="math">'+expression+'</span>';
    }
    if(q.id==='xh-192')return '<span class="math">'+esc(label).replace('^2','<sup>2</sup>').replace('log2',' log<sub>2</sub> ')+'</span>';
    if(/^=[A-Za-z]+\(/.test(label))return '<code>'+esc(label)+'</code>';
    return esc(label);
  }
  function typeset(q){
    const clean=t=>esc(t).replace(/[（(][　 ]*[）)]。?$/,'（　）');
    if(q.schema)return `<h2>${clean(q.stem.slice(q.stem.lastIndexOf('检索')))}</h2><div class="schema">${q.schema.map(([name,fields])=>`<div><b>${esc(name)}</b><span>${esc(fields)}</span></div>`).join('')}</div><button type="button" class="original-toggle" data-action="original">原题及公式图 ↗</button>`;
    return '<h2>'+clean(q.stem).replace(/(front=rear=\d+|top=[\dm]+(?:\+1)?|[SQ]\(1:[\dm]+\)|n[（(]n[－-]1[）)]\/2)/g,'<span class="variable">$1</span>')+'</h2>';
  }
  function renderQuizQuestion(direction = 0, reveal = false) {
    const question = queue[current];
    navState();
    const stage = document.getElementById('stage');
    const counter = document.getElementById('counter');
    const bar = main.querySelector('.progress');
    const next = main.querySelector('[data-action=next]');
    const prev = main.querySelector('[data-action=prev]');
    const ratio = queue.length ? (current+1) / queue.length : 0;
    counter.textContent = queue.length ? `${current+1} / ${queue.length}` : '0 题';
    bar.style.setProperty('--progress',ratio);
    bar.setAttribute('aria-valuenow',Math.round(ratio*100));
    next.disabled = !question;
    next.textContent=current===queue.length-1 && question?'本组小结':'下一题 ›';
    const star=main.querySelector('.quick-star');
    star.hidden=!question;
    star.textContent=question&&state.stars[dedupKey(question)]?'★ 已收藏':'☆ 收藏';
    star.setAttribute('aria-pressed',String(!!(question&&state.stars[dedupKey(question)])));
    prev.disabled = !question || current === 0;
    counter.parentElement.disabled = !question;
    if (!question) {
      stage.innerHTML = state.order==='wrong'?`<div class="empty"><h2>当前范围没有错题</h2>${button('exit-review','返回练习','button')}</div>`:
        `<div class="empty"><h2>${state.order==='stars'?'这个范围还没有收藏':'当前范围没有题目'}</h2>${button('reset-filter','查看全部题目','button')}</div>`;
      return;
    }
    const source=level&&state.setNo==='matched'?'样题同考法 · '+(question.subject==='word'?'Word 第 '+(matched.indexOf(question.id)+1):'公共基础 第 '+(question.id==='xh-212'?4:5))+' 题':level?('小黑课堂 · '+(question.paperNo===0?'模拟考场':('第'+(state.setNo==='all'?question.paperNo:state.setNo)+'套'))+' · 第'+question.slot+'题')
      : (finals?(question.subject==='basic'?'省赛公共题':'国赛'):question.subject?'计算机基础':'Word')+' · '+question.year+' · 第 '+question.number+' 题';
    const orderLabel={original:'',wrong:'错题',stars:'收藏',random:'随机'}[state.order];
    const memory = state.mode === 'memory';
    const attempt = memory ? null : result;
    const grading = memory || attempt !== null;
    const topic = topicFor(question);
    const expanded = explanationFor(question);
    const correctLabels = question.kind === '判断'
      ? question.options[question.answer[0]]
      : question.answer.join(question.anyAnswer?' 或 ':'、');
    const choices = Object.entries(question.options).map(([id,label])=>{
      const checked = !memory && selection.includes(id);
      const correct = question.answer.includes(id);
      const grade = grading ? (correct?'correct':checked?'wrong':'') : '';
      const indicator = grade ? `<span class="result-icon" aria-label="${correct?'正确选项':'选错'}">${correct?'✓':'×'}</span>` : '';
      return button('choice',`<span class="letter">${id}</span><span>${formatOption(question,id,label)}</span>${indicator}`,
        `choice ${grade}`,`data-value="${id}" aria-pressed="${checked}" ${grading?'disabled':''}`);
    }).join('');
    stage.innerHTML = `<article class="question${question.schema?' with-math':''}${memory?' memorizing':''}" data-id="${question.id}">
      <div class="question-meta"><span class="badge">${question.kind}</span><button type="button" class="source" data-action="settings">${source}${orderLabel?' · '+orderLabel:''}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button></div>
      ${typeset(question)}
      ${question.figure?`<img class="q-figure" src="${esc(question.figure)}" alt="原题配图" data-action="diagram" role="button" tabindex="0">`:''}
      <div class="options" role="group" aria-label="答案选项">${choices}</div>
      ${grading?`<div class="feedback ${attempt?.correct?'correct':attempt?'wrong':''}" aria-live="polite">
        <div class="feedback-head">${button('topic',topic+' ›','link-button feedback-topic',`data-value="${topic}"`)}
        <strong class="score">${attempt?(attempt.correct?'✓ 答对了':'× 答错了 · 正确答案 '+correctLabels):'参考答案 '+correctLabels}</strong></div>
        ${expanded?`<p>${esc(expanded)}</p>`:question.kind!=='判断'?`<p>${esc(question.answer.map(id=>question.options[id]).join('、'))}</p>`:''}
        ${question.detail?`<details class="more-note"><summary>展开原解析</summary><p>${esc(question.detail)}</p></details>`:''}
        ${question.paper?button('return-paper','回到第 '+question.paper+' 套','link-button feedback-topic',`data-index="${question.paper}"`):''}
      </div>`:''}
      ${!grading && question.kind==='不定项'?`<div class="submit-wrap"><span>可选一项或多项</span>${button('submit','确认答案','button',selection.length?'':'disabled')}</div>`:''}
    </article>`;
    if(direction || !reveal)stage.scrollTop=0;
    if (direction) animate(stage.querySelector('.question'), [
      { transform:`translateX(${direction * 64}px)`, opacity:.55 },{ transform:'translateX(0)',opacity:1 }
    ]);
    if (reveal){
      revealFeedback(stage.querySelector('.feedback'));
      stage.querySelectorAll('.result-icon').forEach(el=>animate(el,[{transform:'scale(.35)'},{transform:'scale(1.4)'},{transform:'scale(1)'}],320));
      if(result&&!result.correct)animate(stage.querySelector('.choice.wrong'),[0,-5,4,-3,2,0].map(n=>({transform:'translateX('+n+'px)'})),260);
    }
  }
  function revealFeedback(feedback) {
    if (!feedback) return;
    animate(feedback,[{transform:'translateY(-5px)',opacity:.35},{transform:'translateY(0)',opacity:1}],145);
    const stage=feedback.closest('.stage');
    const {top,bottom}=feedback.getBoundingClientRect();
    const bounds=stage.getBoundingClientRect();
    if (result && (!result.correct || state.stay) && (top<bounds.top || bottom>Math.min(bounds.bottom,innerHeight))) {
      feedback.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
    }
  }
  function move(index) {
    if (index < 0 || index >= queue.length || index === current) return;
    clearTimeout(advanceTimer);
    const direction = Math.sign(index-current);
    current=index;
    state.position=queue[index].id;
    selection=[];
    result=null;
    save();
    renderQuizQuestion(direction);
    if(window.scrollY>30)window.scrollTo(0,0);
  }
  function grade() {
    const question=queue[current];
    if (!question || !selection.length || result) return;
    const correct=question.anyAnswer
      ? question.answer.includes(selection[0])
      : selection.length===question.answer.length && selection.every(id=>question.answer.includes(id));
    const key=dedupKey(question);
    state.attempts[question.id]=(state.attempts[question.id]||0)+1;
    state.seen[question.sameAs||question.id]=true;
    if (correct) delete state.wrong[key];
    else state.wrong[key]=true;
    result={correct};
    save();
    renderQuizQuestion(0,true);
    if(correct && !state.stay && current+1<queue.length && state.mode==='practice'){
      animate(main.querySelector('[data-action=next]'),[{boxShadow:'0 0 0 0 var(--blue-soft)'},{boxShadow:'0 0 0 7px var(--blue-soft)'},{boxShadow:'0 0 0 0 transparent'}],700);
    }
    if (correct && !state.stay && current+1<queue.length) {
      advanceTimer=setTimeout(()=>{
        if (route==='quiz' && state.mode==='practice' && queue[current]?.id===question.id && !dialog.open) move(current+1);
      },780);
    }
  }

  function activeCase() { return operations.find(op=>op.id===state.caseId) || operations.at(-1); }
  function currentStep(op) { return Math.min(op.steps.length-1, Math.max(0,state.currentStep[op.id] || 0)); }
  function asset(op, file) { return 'assets/'+op.id+'/'+file; }
  function stepStatus(op, i) { return state.mastered[op.id+'-'+i] || ''; }
  function references(op) {
    return op.pages.length ? `<div class="reference-grid">${op.pages.map((file,i)=>`<a href="${asset(op,file)}" target="_blank" rel="noopener" aria-label="放大参考效果 ${i+1}"><img src="${asset(op,file)}" alt="参考效果 ${i+1}" loading="lazy"></a>`).join('')}</div>` :
      '<p>此套参考效果为 Word 文档，随素材包提供。</p>';
  }
  function operationView() {
    const op=activeCase();
    return `<h1 class="sr-only">Word 操作题</h1>
        <section class="paper practice-page operations-detail">
          <div class="op-top">
            ${segment('op-mode','steps','full',state.opMode,['分步练','Word 实操'])}
            ${select('case','选择操作题',operations.slice().reverse().map(item=>[item.id,item.year+' '+item.title]),op.id,'select')}
          </div>
          <div id="operation-content">${state.opMode==='steps'?stepContent(op):fullContent(op)}</div>
        </section>`;
  }
  function finalGuide(op,i){
    const guide=window.FINAL_GUIDES[op.id][i];
    return `<section class="final-answer"><strong>参考操作</strong><p>${esc(guide.text)}</p>
      ${guide.pic?`<button type="button" data-action="guide-image" data-index="${i}" aria-label="放大原题样例"><img alt="原题样例" src="${guide.pic}"></button>`:''}</section>`;
  }
  function stepContent(op) {
    const i=currentStep(op);
    const [title,requirement,path,why,check]=op.steps[i];
    const mark=stepStatus(op,i);
    return `<div class="question-meta">${button('step-map',`第 ${i+1} / ${op.steps.length} 步 <span aria-hidden="true">▦</span>`,'button secondary compact','aria-label="打开步骤目录"')}</div>
      <h2 class="op-title">${esc(title)}</h2>
      ${finals?`${requirement.length>160?`<details class="long-task"><summary>${esc(requirement.slice(0,58))}…　展开原题</summary><p class="final-task">${esc(requirement)}</p></details>`:`<p class="operation-prompt final-task">${esc(requirement)}</p>`}${finalGuide(op,i)}<details class="step-detail"><summary>题目背景</summary><p>${esc(op.intro)}</p></details>`:`<div class="step-body">
        <p><strong>操作</strong>　${esc(path)}</p>
        <p><strong>原因</strong>　${esc(why)}</p>
        <p><strong>检查</strong>　${esc(check)}</p>
      </div>
      <details class="step-detail"><summary>查看原题要求</summary>
        <p class="operation-prompt">${esc(requirement)}</p>
      </details>`}
      <div class="step-actions">
        ${button('step-prev','‹ 上一步','button secondary',i===0?'disabled':'')}
        ${button('step-mark',mark==='done'?'已掌握':mark==='review'?'待重练':'标记','link-button')}
        ${button('step-next','下一步 ›','button',i===op.steps.length-1?'disabled':'')}
      </div>`;
  }
  function elapsed(op) {
    const timer=state.timers[op.id];
    return timer ? timer.accumulated+(timer.started?Date.now()-timer.started:0) : 0;
  }
  function updateClock() {
    const clock=document.getElementById('clock');
    if (!clock) return;
    const seconds=Math.floor(elapsed(activeCase())/1000);
    const value=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    if (clock.textContent!==value) clock.textContent=value;
  }
  function fullContent(op) {
    const checklist=state.checklists[op.id] || [];
    const active=!!state.timers[op.id]?.started;
    return `<div class="practical-bar">
        ${finals?button('final-pack','下载试题、素材与答案','button'):`<a class="button" href="${asset(op,'practice.zip')}" download="${esc(op.title)}-练习素材.zip">下载整套素材</a>`}
        <button type="button" class="button secondary timer-button" data-action="timer">
          <span id="clock" class="clock">00:00</span><span data-timer-label>${active?'暂停':'计时'}</span>
        </button>
      </div>
      ${finals?`<p class="file-instruction">${esc(op.intro)}</p>`:`<p class="file-instruction">用电脑 Word 操作，另存为 <strong>${esc(op.filename)}</strong></p>`}
      <div class="task-heading"><h2>实操清单</h2><span id="checked-count">${checklist.filter(Boolean).length} / ${op.steps.length}</span></div>
      <div class="check-list">${op.steps.map(([title,requirement,,,check],i)=>`
        <div class="task-row">
          <input type="checkbox" name="check" value="${i}" aria-label="完成 ${esc(title)}" ${checklist[i]?'checked':''}>
          <details>
            <summary>${esc(title)}</summary>
            <p>${esc(requirement)}</p>
            ${finals?finalGuide(op,i):''}
            ${check?`<p><strong>自查</strong>　${esc(check)}</p>`:''}
          </details>
        </div>`).join('')}</div>
      ${finals?"":`<details class="step-detail"><summary>整卷原题</summary><p class="operation-prompt">${esc(op.intro)}</p><ul class="full-list">${op.requirements.map(line=>`<li>${esc(line)}</li>`).join('')}</ul></details>
      <details class="step-detail"><summary>单独下载与参考</summary>
        <div class="reference-files">
          <a href="${asset(op,'starter.docx')}" download="${esc(op.title)}-练习文档.docx">Word 练习文档</a>
          <a href="${asset(op,'answer.docx')}" download="${esc(op.filename)}">参考成品</a>
          ${op.rubric?`<a href="${asset(op,'rubric.docx')}" download="${esc(op.title)}-评分说明.docx">原评分说明</a>`:''}
        </div>${references(op)}
      </details>`}`;
  }
  function knowledgeView() {
    const examples=level?[]:operations.filter(op=>op.steps.some(step=>step[5]===displayTopic));
    const [,basics,detail]=topics[displayTopic];
    const amount=new Set(questions.filter(q=>topicFor(q)===displayTopic).map(dedupKey)).size;
    return `${headings(level?'二级知识点':'计挑知识点','')}
      <div class="split">
        <section class="paper knowledge-detail">
          <h2>${displayTopic}</h2><p>${basics}</p><p>${detail}</p>
          ${amount?`<div class="actions">${button('topic-quiz',`练习相关客观题（${amount} 道）`,'button')}</div>`:''}
          ${examples.length?`<div class="step-detail"><h3>相关操作题</h3><div class="actions">${examples.map(item=>button('open-case',`${item.year} ${esc(item.title)}`,'button secondary',`data-id="${item.id}" data-topic="${displayTopic}"`)).join('')}</div></div>`:''}
        </section>
        <aside class="side"><h2>选择知识点</h2><div class="knowledge-list">${Object.keys(topics).map(key=>button('topic',key,'step-link',`data-value="${key}" ${key===displayTopic?'aria-current="step"':''}`)).join('')}</div></aside>
      </div>`;
  }
  function render() {
    if(level&&!imported&&route==='quiz'){
      main.innerHTML='<section class="paper empty"><h2>二级题库 · 233 题</h2><p>Word 64 题　公共基础 169 题</p><p>手机首次使用请扫专属二维码。</p><button class="button" data-action="sources">历年考题与官方样题</button> <a class="button secondary" href="#level2">查看操作题目录</a></section>';
    }else if(level && route==='operations'){
      window.papers.view({state,save,openDialog,animate,redraw:render});
    }else if(route==='quiz') {
      main.innerHTML=quizShell();
      renderQuizQuestion();
    } else {
      main.innerHTML=route==='operations'?operationView():knowledgeView();
      updateClock();
    }
  }
  function openDialog(title, content) {
    clearTimeout(advanceTimer);
    dialog.scrollTop=0;
    dialog.querySelector('.dialog-inner').innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${title}</h2>${button('close','×','icon-button','aria-label="关闭"')}</div>${content}`;
    if (!dialog.open) dialog.showModal();
  }
  function showMap() {
    openDialog('答题卡',`<div class="dialog-scroll"><div class="answer-grid">${queue.map((q,i)=>button('jump',i+1,state.wrong[dedupKey(q)]?'no':state.seen[q.sameAs||q.id]?'ok':'',`data-index="${i}" aria-label="跳至第 ${i+1} 题" ${i===current?'aria-current="true"':''}`)).join('')}</div></div>`);
  }
  function showSettings() {
    const fields=route==='quiz'&&(!level||imported)?`<div class="filters">
      ${finals?'':`      <label>练习范围${select('subject','练习范围',useSource?[['all','Word + 公共基础'],['word','Word · 64 题'],['basic','公共基础 · 169 题']]:[['word','Word'],['basic',level?'二级公共基础':'计算机基础'],['all','混合练习']],state.subject)}</label>`}
      ${useSource?`<label>原卷套号${select('setNo','原卷套号',[['all','全部套题（去重）'],['matched','官方样题同考法 · 6 题'],['mock','模拟考场补充 · 10 题'],...Array.from({length:40},(_,i)=>[String(i+1),'第 '+(i+1)+' 套'+(i>15?'（同第 '+(i%16+1)+' 套）':'')])],state.setNo)}</label>`:''}
      ${level?'':`<label>年份${select('year','年份',[['all','全部年份'],...years.filter(y=>!finals||state.subject!=='word'||y>=2023).map(y=>[y,y+' 年'])],state.year)}</label>`}
      <label>顺序${select('order','练习顺序',[['original','顺序练习'],['random','随机练习'],['wrong','错题练习'],['stars','我的收藏']],state.order)}</label>
      ${level||finals?'':`<label>题型${select('kind','题型',[['all','全部题型'],...optionsFor(['单选','不定项','判断'])],state.kind)}</label>`}
      <label>知识点${select('topic','知识点',[['all','全部知识点'],...optionsFor(Object.keys(topics))],state.topic)}</label>
    </div><label class="auto"><input type="checkbox" name="advance" ${state.stay?'':'checked'}>答对自动下一题</label>`:'';
    openDialog(level?'二级练习设置':'计挑练习设置',`${fields}<div class="settings-actions">
      ${button('notebook','学习笔记')}${button('record','学习记录')}
      ${route==='quiz'?button('clear-range','恢复默认范围'):''}
    </div>`);
  }
  function showStepMap() {
    const op=activeCase();
    const steps=op.steps.map(([name],i)=>{
      const mark=stepStatus(op,i);
      return button('step',`<span class="step-index ${mark}">${mark==='done'?'✓':mark==='review'?'↺':i+1}</span><span>${esc(name)}</span>`,'step-link',`data-index="${i}" ${i===currentStep(op)?'aria-current="step"':''}`);
    });
    openDialog('步骤目录',`<div class="step-links">${steps.join('')}</div>`);
  }
  function showRecord() {
    const practiced=Object.keys(state.seen).length;
    const wrong=Object.keys(state.wrong).length;
    const done=Object.values(state.mastered).filter(x=>x==='done').length;
    const check=Object.values(state.checklists).reduce((n,list)=>n+list.filter(Boolean).length,0);
    openDialog('学习记录',`<p class="stat-line"><span>已答客观题</span><strong>${practiced} / ${questions.length}</strong></p>
      <p class="stat-line"><span>待复习错题</span><strong>${wrong}</strong></p>
      ${level?'':`<p class="stat-line"><span>能复述的操作步骤</span><strong>${done}</strong></p>`}
      <p class="stat-line"><span>实操已自查步骤</span><strong>${check}</strong></p>
      <div class="actions">${button('review','复习错题','button')}${button('notebook','打开笔记')}</div>`);
  }
  function go(page) {
    page=destination(page);
    if(location.hash==='#'+page || (!location.hash && page==='quiz')) opening();
    else location.hash=page;
  }
  function leaveReview(){
    Object.assign(state,state.beforeReview||{subject:'word',year:level||finals?'all':'2025',kind:'all',order:'original',topic:'all',position:''});
    delete state.beforeReview;
    save();go('quiz');
  }
  function startReview() {
    if(state.order!=='wrong')state.beforeReview=Object.fromEntries(['subject','year','setNo','kind','topic','order','mode','position'].map(k=>[k,state[k]]));
    Object.assign(state,{setNo:'all',subject:'all',year:'all',kind:'all',topic:'all',order:'wrong',mode:'practice',position:''});
    save();
    go('quiz');
  }
  function moveStep(index) {
    const op=activeCase();
    if(index<0 || index>=op.steps.length || index===currentStep(op)) return;
    const direction=Math.sign(index-currentStep(op));
    state.currentStep[op.id]=index;
    save();
    render();
    animate(document.getElementById('operation-content'),[{transform:`translateX(${direction*14}px)`,opacity:.6},{transform:'translateX(0)',opacity:1}]);
    if(matchMedia('(max-width:640px)').matches) window.scrollTo(0,0);
  }

  document.addEventListener('click', event=>{
    if(state?.order==='wrong' && event.target.closest('nav [data-page="quiz"]')){event.preventDefault();leaveReview();return}
    const target=event.target.closest('[data-action]');
    if (!target) return;
    const {action,value,id}=target.dataset;
    if(!state && action!=='retry-bank' && action!=='fullscreen')return;
    const index=Number(target.dataset.index);
    if (swallowClick > performance.now() && action==='choice') return;
    switch(action) {
      case 'final-subject':
        if(!finals||state.subject===value)return;
        clearTimeout(advanceTimer);
        state.positions[state.subject]=state.position;
        Object.assign(state,{subject:value,year:'all',kind:'all',topic:'all',position:state.positions[value]||''});
        if(['wrong','stars'].includes(state.order))state.order='original';
        selection=[];result=null;refreshQueue();save();render();break;
      case 'mode':
        if(state.mode===value) return;
        clearTimeout(advanceTimer);
        state.mode=value;
        main.querySelector('.quiz-top .segment').style.setProperty('--selected',value==='practice'?1:0);
        main.querySelectorAll('[data-action=mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));
        save();
        renderQuizQuestion(0,value==='memory');
        break;
      case 'prev': move(current-1); break;
      case 'next':
        if(current<queue.length-1)move(current+1);
        else {
          const done=queue.filter(q=>state.seen[q.sameAs||q.id]).length;
          const missed=queue.filter(q=>state.wrong[dedupKey(q)]).length;
          openDialog('本组小结',`<p>已答 ${done} / ${queue.length} 题，待复习 ${missed} 题</p><div class="actions">${button('jump','从头再练','button secondary','data-index="0"')}${missed?button('review','复习错题','button'):''}</div>`);
        }break;
      case 'return-paper':state.paper=index;save();go('operations');break;
      case 'choice':
        if(state.mode!=='practice'||result) return;
        if(queue[current].kind==='不定项'){
          selection=selection.includes(value)?selection.filter(id=>id!==value):[...selection,value];
          target.setAttribute('aria-pressed',String(selection.includes(value)));
          main.querySelector('[data-action=submit]').disabled=!selection.length;
        } else { selection=[value]; grade(); }
        break;
      case 'submit': grade(); break;
      case 'sources':sources();break;
      case 'recall':recallList();break;
      case 'past-paper':state.paper=index;save();dialog.close();go('operations');break;
      case 'matched':
        Object.assign(state,{subject:'all',setNo:'matched',order:'original',topic:'all',kind:'all',year:'all',position:''});
        dialog.close();save();go('quiz');break;
      case 'original':{
        const q=queue[current];
        openDialog('小黑课堂 · 原题',`<div class="dialog-scroll originals"><p>${esc(q.stem)}</p>${Object.entries(q.pictures).map(([k,v])=>`<div>${q.id==='xh-18'?k:''}<img class="equation" src="${esc(v)}" alt="选项 ${k}"></div>`).join('')}</div>`);
        break;
      }
      case 'diagram':openDialog('原题配图','<img style="width:100%" src="'+esc(queue[current].figure)+'" alt="题目配图">');break;
      case 'guide-image':{
        const op=activeCase(),guide=window.FINAL_GUIDES[op.id][index];
        openDialog(op.steps[index][0],`<div class="guide-zoom"><img alt="原题样例" src="${guide.pic}"></div>`);break;
      }
      case 'final-pack':{
        const op=activeCase();target.disabled=true;target.textContent='正在准备…';
        window.papers.download(op.id,op.year+'国赛-'+op.title).catch(e=>say(e.message.includes('专属')?e.message:'请重新打开专属链接后重试')).finally(()=>{target.disabled=false;target.textContent='下载试题、素材与答案'});
        break;
      }
      case 'retry-bank':opening();break;
      case 'fullscreen': toggleScreen();break;
      case 'settings': showSettings(); break;
      case 'favorite': {
        if (!queue[current]) return;
        const key=dedupKey(queue[current]);
        if(state.stars[key])delete state.stars[key];else state.stars[key]=true;
        if(state.order==='stars' && !state.stars[key]){
          selection=[];
          result=null;
          refreshQueue();
          renderQuizQuestion();
          if(dialog.open)showSettings();
        } else {
          target.setAttribute('aria-pressed',String(!!state.stars[key]));
          target.textContent=state.stars[key]?'★ 已收藏':'☆ 收藏';
          animate(target,[{transform:'scale(.88)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],250);
        }
        save();
        break;
      }
      case 'map': showMap(); break;
      case 'jump': dialog.close(); if(index===current){selection=[];result=null;renderQuizQuestion()}else move(index);break;
      case 'record': showRecord(); break;
      case 'review': startReview(); break;
      case 'exit-review':leaveReview();break;
      case 'close': dialog.close(); break;
      case 'notebook':
        openDialog('学习笔记','<textarea id="note" aria-label="学习笔记" rows="7" style="width:100%;font:inherit;padding:8px;border:1px solid #aabbe0;border-radius:8px" placeholder="记录容易混淆的 Word 操作…"></textarea>');
        document.getElementById('note').value=state.notebook;
        break;
      case 'clear-range':
        Object.assign(state,{setNo:'all',subject:useSource?'all':'word',year:level||finals?'all':'2025',kind:'all',topic:'all',order:'original',position:''});
        opening();save();break;
      case 'reset-filter':
        Object.assign(state,{setNo:'all',subject:finals?(state.subject==='basic'?'basic':'word'):'all',year:'all',kind:'all',topic:'all',order:'original'});
        opening();
        save();
        break;
      case 'open-case': {
        state.caseId=id;
        state.opMode='steps';
        if(target.dataset.topic){
          const op=activeCase();
          state.currentStep[op.id]=op.steps.findIndex(step=>step[5]===target.dataset.topic);
        }
        save();
        go('operations');
        break;
      }
      case 'op-mode':
        if(state.opMode===value)return;
        state.opMode=value;
        save();
        render();
        animate(document.getElementById('operation-content'),[{opacity:.5},{opacity:1}]);
        break;
      case 'step-map': showStepMap(); break;
      case 'step': dialog.close(); moveStep(index); break;
      case 'step-prev': moveStep(currentStep(activeCase())-1); break;
      case 'step-next': moveStep(currentStep(activeCase())+1); break;
      case 'step-mark': {
        const op=activeCase();
        const mark=stepStatus(op,currentStep(op));
        openDialog('标记这一步',`<div class="settings-actions">
          ${button('mark-done','已掌握','button',`aria-pressed="${mark==='done'}"`)}
          ${button('mark-review','待重练','button secondary',`aria-pressed="${mark==='review'}"`)}
        </div>`);
        break;
      }
      case 'mark-review':
      case 'mark-done': {
        const op=activeCase();
        const i=currentStep(op);
        const mark=action==='mark-done'?'done':'review';
        state.mastered[op.id+'-'+i]=mark;
        dialog.close();
        save();
        say(mark==='done'?'已记下：能说出步骤':'已标记需要重练');
        if(mark==='done'&&i<op.steps.length-1) moveStep(i+1);
        else render();
        break;
      }
      case 'timer': {
        const op=activeCase();
        const timer=state.timers[op.id] ||= {accumulated:0,started:0};
        if(timer.started){timer.accumulated=elapsed(op);timer.started=0;}
        else timer.started=Date.now();
        save();
        target.querySelector('[data-timer-label]').textContent=timer.started?'暂停':'继续';
        updateClock();
        break;
      }
      case 'topic': state.displayTopic=displayTopic=value;save();go('knowledge');break;
      case 'topic-quiz':
        Object.assign(state,{setNo:'all',subject:(displayTopic==='计算机基础'||LEVEL2.topics[displayTopic])?'basic':'word',year:'all',kind:'all',topic:displayTopic,order:'original',position:''});
        save();
        go('quiz');
        break;
    }
  });
  document.addEventListener('change', event=>{
    const input=event.target;
    if(input.name==='recall'){(state.recall||=[])[+input.value]=input.checked;save();return}
    if(input.name==='advance'){state.stay=!input.checked;save();return}
    if(input.name==='subject' && route==='quiz'){
      state.positions[state.subject]=state.position;
      state.subject=input.value;if(state.setNo==='mock'&&state.subject==='word')state.setNo='all';
      state.position=state.positions[input.value]||'';
      state.kind=state.topic='all';
      if(['wrong','stars'].includes(state.order)) state.order='original';
      selection=[];result=null;refreshQueue();render();save();
      if(dialog.open)showSettings();
      return;
    }
    if (['setNo','year','kind','order','topic'].includes(input.name) && route==='quiz') {
      clearTimeout(advanceTimer);
      if(input.name==='order' && input.value==='wrong'){startReview();return}
      state[input.name]=input.value;
      if(input.name==='setNo'){state.topic='all';if(input.value==='mock')state.subject='basic';if(input.value==='matched')state.subject='all'}
      if(input.name==='topic' && input.value!=='all'){
        if(finals)state.year='all';
        state.subject=(input.value==='计算机基础'||LEVEL2.topics[input.value])?'basic':'word';
        if(state.subject==='basic') state.kind='all';
      }
      if(input.name==='kind' && ['判断','不定项'].includes(input.value) && state.subject==='basic'){
        state.subject='word';
        state.topic='all';
      }
      shuffleOrder=[];
      selection=[];
      result=null;
      refreshQueue(false);
      save();
      renderQuizQuestion(0);
      if(finals)render();
      if(!dialog.open){render();animate(main.querySelector('.paper'),[{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],230);return}
      showSettings();
      dialog.querySelector(`select[name="${input.name}"]`)?.focus({preventScroll:true});
    } else if(input.name==='case' && route==='operations'){
      state.caseId=input.value;
      save();
      render();
    } else if(input.name==='check' && route==='operations'){
      const op=activeCase();
      const list=state.checklists[op.id] ||= [];
      list[Number(input.value)]=input.checked;
      save();
      document.getElementById('checked-count').textContent=list.filter(Boolean).length+' / '+op.steps.length;
    }
  });
  document.addEventListener('input',event=>{
    if(event.target.id==='note'){state.notebook=event.target.value;save();}
  });
  main.addEventListener('pointerdown',event=>{
    const card=event.target.closest('.question');
    if(!card || event.pointerType==='mouse' || !event.isPrimary || dialog.open ||
      event.target.closest('a, summary, [data-action]:not([data-action=choice])')) return;
    clearTimeout(advanceTimer);
    swipe={card,id:event.pointerId,x:event.clientX,y:event.clientY,dx:0};
  });
  main.addEventListener('pointermove',event=>{
    if(swipe?.id!==event.pointerId)return;
    const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;
    if(!swipe.dx && Math.abs(dx)<12)return;
    if(!swipe.dx && Math.abs(dy)>Math.abs(dx)){swipe=null;return;}
    swipe.dx=dx;
    swipe.card.classList.add('tracking');
    if(!motion.matches)swipe.card.style.transform=`translateX(${Math.max(-70,Math.min(70,dx*.45))}px)`;
  });
  function finishSwipe(event, cancelled) {
    if(swipe?.id!==event.pointerId)return;
    const {card,dx,x,y}=swipe;
    swipe=null;
    const offset=card.style.transform || 'translateX(0)';
    card.style.transform='';
    card.classList.remove('tracking');
    const distance=event.clientX-x;
    if(!cancelled && Math.abs(distance)>60 && Math.abs(distance)>Math.abs(event.clientY-y)*1.5){
      swallowClick=performance.now()+320;
      const target=current+(distance<0?1:-1);
      if(target>=0 && target<queue.length){move(target);return;}
    }
    if(dx)animate(card,[{transform:offset},{transform:'translateX(0)'}],140);
  }
  main.addEventListener('pointerup',event=>finishSwipe(event,false));
  main.addEventListener('pointercancel',event=>finishSwipe(event,true));
  document.addEventListener('keydown',event=>{
    if(event.target.matches('.q-figure')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.click();return}
    if(dialog.open||event.altKey||event.metaKey||event.ctrlKey||event.target.closest('select,input,textarea'))return;
    const d=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
    if(!d)return;
    if (route==='quiz'&&queue.length)move(current+d);
    else if(route==='operations'&&level)document.getElementById(d>0?'forward-paper':'back-paper')?.click();
    else if(route==='operations'&&state.opMode==='steps')moveStep(currentStep(activeCase())+d);
  });
  window.addEventListener('hashchange',()=>{
    if(location.hash!=='#main')opening();
  });
  setInterval(updateClock,500);
  opening();
})();
