(() => {
  const root = document.getElementById('mindverse-agentome');
  if (!root) return;
  const scene = root.querySelector('.ma-scene'), svg = root.querySelector('.ma-diagram');
  const holders = root.querySelector('.ma-nodes'), annotations = root.querySelector('.ma-annotations');
  const person = root.querySelector('.ma-person'), pathLabel = root.querySelector('.ma-path');
  const announcement = root.querySelector('.ma-announcement'), ns = 'http://www.w3.org/2000/svg';
  // Proposed example workflows. A category cable has one continuous fiber per
  // destination, sharing the same core/front-end/back-end/category trunk.
  const domains = [
    {id:'physics',label:'Physics AI',color:'var(--viz-series-1)',core:-163,front:-151,back:-119,angle:-137,frontend:['design','Design','Design agent'],backend:['model','Model','Modeling agent'],resources:[
      ['physics-sdk','Physics SDKs','Physics','SDKs'],
      ['flow-pipeline','Fluid simulation pipeline','Fluid','Pipeline'],
      ['physics-mcp','Physics MCP','Physics','MCP'],
      ['physics-models','Physics models','Physics','Models','Plasma LPM · Thermal surrogates · Maxwell models'],
      ['physics-artifacts','Physics study artifacts','Physics','Artifacts']
    ],subjects:[
      ['fluid','Fluid Dynamics','Fluid',-174,'flow-pipeline'],
      ['plasma','Plasma Dynamics','Plasma',-124,'physics-models'],
      ['thermal','Thermal Physics','Thermal',-150,'physics-models',true],
      ['em','Electrodynamics','EM fields',-99,'physics-sdk',true]
    ]},
    {id:'quantum',label:'Quantum AI',color:'var(--viz-series-2)',core:-78,front:-64,back:-31,angle:-46,frontend:['ask','Ask','Inquiry agent'],backend:['plan','Plan','Planning agent'],resources:[
      ['quantum-sdk','Quantum SDKs','Quantum','SDKs'],
      ['chemistry-pipeline','Chemistry pipeline','Chemistry','Pipeline'],
      ['quantum-mcp','Quantum MCP','Quantum','MCP'],
      ['matter-lpm','Matter NQS','Matter','NQS'],
      ['quantum-artifacts','Quantum study artifacts','Quantum','Artifacts']
    ],subjects:[
      ['chemistry','Quantum Chemistry','Chemistry',-75,'chemistry-pipeline'],
      ['matter','Quantum Matter','Matter',-48,'matter-lpm'],
      ['fields','Quantum Fields','Fields',-20,'quantum-sdk',true]
    ]},
    {id:'bio',label:'Bio & Neuro AI',color:'var(--viz-series-3)',core:12,front:27,back:62,angle:45,frontend:['build','Build','Build agent'],backend:['run','Run','Execution agent'],resources:[
      ['bio-sdk','Bio & Neuro SDKs','Bio & Neuro','SDKs'],
      ['omics-pipeline','Omics integration pipeline','Omics','Pipeline'],
      ['neuro-mcp','Neuro MCP','Neuro','MCP'],
      ['eeg-models','EEG decoding models','EEG','Models'],
      ['bio-artifacts','Bio & Neuro study artifacts','Bio & Neuro','Artifacts']
    ],subjects:[
      ['omics','Multi-Omics Integration','Omics',23,'omics-pipeline'],
      ['bci','Brain Computer Interface','BCI',67,'eeg-models']
    ]},
    {id:'finance',label:'Econophysics AI',color:'var(--viz-series-4)',core:139,front:124,back:156,angle:137,frontend:['interpret','Interpret','Interpretation agent'],backend:['review','Review','Evaluation agent'],resources:[
      ['finance-sdk','Finance SDKs','Finance','SDKs'],
      ['market-pipeline','Market scenario pipeline','Market','Pipeline'],
      ['finance-mcp','Finance MCP','Finance','MCP'],
      ['market-models','Market scenario model','Market','Models'],
      ['trade-artifacts','Futures replay artifacts','Futures','Artifacts']
    ],subjects:[
      ['market','Market Surrogates','Markets',101,'market-models'],
      ['futures','Futures & Systematic Trading','Futures',131,'trade-artifacts'],
      ['qfinance','Quantum Finance','Quantum finance',163,'finance-sdk',true]
    ]}
  ];
  const nodes = new Map(), parents = new Map(), fibers = [], network = [], halos = [];
  let selected = null, hovered = null, focused = null, lastWidth = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let wave = null, heartbeat = null, heartbeatEnabled = true, pageActive = true;
  function wrap(text,limit) {const out=[];let line='';for(const word of text.split(' ')){if(line&&(line+' '+word).length>limit){out.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)out.push(line);return out;}
  function textLines(element,text,limit) {wrap(text,limit).forEach((line,i)=>{if(i)element.append(document.createElement('br'));element.append(document.createTextNode(line));});}
  function node(id,label,kind,domain,short=label,scope=null,planned=false,detail='') {
    const holder=document.createElement('div');holder.className='ma-holder';holder.dataset.kind=kind;
    holder.style.setProperty('--ma-node-color',domain.color);
    const button=document.createElement('button');button.className='ma-node';button.type='button';
    button.dataset.node=id;button.dataset.kind=kind;button.dataset.domain=domain.id;
    button.setAttribute('aria-pressed','false');
    const stage={frontend:'Front-end agent',backend:'Back-end agent',domain:'Category',resource:'Scoped resource',subject:'Subject'}[kind];
    button.setAttribute('aria-label',label+' · '+stage+' · Explore proposed connections');
    button.title=label+(detail?' · '+detail:'')+' · Illustrative architecture';
    if(kind==='resource'){button.dataset.resource=label;button.dataset.scope=domain.id;}
    const content=document.createElement('span');content.className='ma-label';button.append(content);holder.append(button);holders.append(holder);
    const n={id,label,short,kind,domain,scope,planned,detail,holder,button};nodes.set(id,n);
    n.render=compact=>{content.replaceChildren();if(scope){const s=document.createElement('span');s.className='ma-small ma-scope';textLines(s,scope,14);content.append(s);}
      const title=document.createElement('span');textLines(title,compact&&kind!=='resource'?label:short,compact?17:19);content.append(title);};
    button.addEventListener('pointerenter',()=>{hovered=id;paint();});button.addEventListener('pointerleave',()=>{hovered=null;paint();});
    button.addEventListener('focus',()=>{focused=id;paint();});button.addEventListener('blur',()=>{focused=null;paint();});
    button.addEventListener('click',()=>{selected=selected===id?null:id;paint();announcement.textContent=selected?'Selected concept: '+label+'. The highlighted category fibers and graph links are examples, not deployed integrations.':'Concept selection cleared.';});
  }
  domains.forEach((d,index)=>{
    d.index=index;
    node(d.frontend[0],d.frontend[2],'frontend',d,d.frontend[1]);node(d.backend[0],d.backend[2],'backend',d,d.backend[1]);node(d.id,d.label,'domain',d);
    parents.set(d.frontend[0],'self');parents.set(d.backend[0],d.frontend[0]);parents.set(d.id,d.backend[0]);
    d.resources.forEach(r=>{node(r[0],r[1],'resource',d,r[3],r[2],false,r[4]);parents.set(r[0],d.id);});
    d.subjects.forEach(s=>{node(s[0],s[1],'subject',d,s[2],null,Boolean(s[5]));parents.set(s[0],s[4]);});
  });
  // The outer annulus is a graph as well as a tree: tool access, model use and
  // study artifacts connect branches within a category and across categories.
  const links = [
    ['physics-sdk','flow-pipeline','Simulation tool access'],['physics-sdk','physics-models','Physics model interface'],['physics-mcp','flow-pipeline','Physics tool routing'],['physics-mcp','physics-models','Physics model routing'],['physics-artifacts','flow-pipeline','Simulation study records'],['physics-artifacts','physics-models','Model evaluation records'],['physics-models','em','Field-model methods'],
    ['quantum-sdk','chemistry-pipeline','Electronic-structure simulation'],['quantum-sdk','matter-lpm','Quantum model interface'],['quantum-mcp','chemistry-pipeline','Quantum tool routing'],['quantum-mcp','matter-lpm','Quantum model routing'],['quantum-artifacts','chemistry-pipeline','Molecular study records'],['quantum-artifacts','matter-lpm','Matter study records'],
    ['bio-sdk','omics-pipeline','Omics tool interface'],['bio-sdk','eeg-models','Neural model interface'],['neuro-mcp','omics-pipeline','Biological tool routing'],['neuro-mcp','eeg-models','Neural model routing'],['bio-artifacts','omics-pipeline','Integration study records'],['bio-artifacts','eeg-models','Decoding study records'],
    ['finance-sdk','market-pipeline','Scenario tool interface'],['finance-sdk','market-models','Market model interface'],['finance-mcp','market-pipeline','Market tool routing'],['finance-mcp','market-models','Market model routing'],['trade-artifacts','market-pipeline','Scenario study records'],['trade-artifacts','market-models','Model replay records'],['market-models','qfinance','Hybrid model comparison'],
    ['physics-mcp','quantum-mcp','Proposed MCP interoperability'],['quantum-artifacts','bio-artifacts','Reusable provenance and evidence formats'],['neuro-mcp','finance-mcp','Proposed MCP interoperability'],['finance-sdk','physics-sdk','Shared numerical and optimization methods'],['quantum-sdk','finance-sdk','Hybrid quantum–classical methods']
  ];
  function el(tag,attrs,parent=svg) {const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));parent.append(e);return e;}
  function polar(r,a,cx,cy){return{x:cx+r*Math.cos(a*Math.PI/180),y:cy+r*Math.sin(a*Math.PI/180)};}
  function unit(a,b){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return{x:dx/l,y:dy/l};}
  function add(p,v,t){return{x:p.x+v.x*t,y:p.y+v.y*t};}
  function labelAt(n,x,y){n.lx=x;n.ly=y;n.holder.style.left=x+'px';n.holder.style.top=y+'px';}
  function rect(n,pad=0){return{left:n.lx-n.w/2-pad,right:n.lx+n.w/2+pad,top:n.ly-n.h/2-pad,bottom:n.ly+n.h/2+pad};}
  function overlap(a,b){return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));}
  function inside(p,r){return p.x>r.left&&p.x<r.right&&p.y>r.top&&p.y<r.bottom;}
  function annotation(text,x,y){const e=document.createElement('div');e.className='ma-caption ma-small';e.textContent=text;e.style.left=x+'px';e.style.top=y+'px';annotations.append(e);}
  function smooth(points){let d=`M ${points[0].x} ${points[0].y}`;for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];d+=` C ${b.x+(c.x-a.x)/6} ${b.y+(c.y-a.y)/6} ${c.x-(e.x-b.x)/6} ${c.y-(e.y-b.y)/6} ${c.x} ${c.y}`;}return d;}
  function layout(){
    const width=scene.getBoundingClientRect().width;if(width<1)return;lastWidth=width;
    stopWave();stopHeartbeat();
    const compact=width<600,scale=Math.min(.8,(width-80)/700),cx=width/2,cy=compact?70:330;
    root.dataset.layout=compact?'compact':'radial';annotations.replaceChildren();nodes.forEach(n=>n.render(false));
    // Phones: scoped resources and subjects fold into their category (the subject cards below list them).
    const folded=n=>compact&&(n.kind==='resource'||n.kind==='subject');nodes.forEach(n=>{n.holder.style.display=folded(n)?'none':'';});
    const coreSize=compact?92:100;Object.assign(person.style,{left:cx+'px',top:cy+'px',width:coreSize+'px',height:coreSize+'px'});
    nodes.forEach(n=>{n.w=n.button.offsetWidth;n.h=n.button.offsetHeight;});
    let height=660;
    if(!compact){
      domains.forEach(d=>{
        [[d.frontend[0],112,d.front],[d.backend[0],181,d.back],[d.id,235,d.angle]].forEach(([id,r,a])=>Object.assign(nodes.get(id),polar(r*scale,a,cx,cy)));
        d.resources.forEach((r,i)=>Object.assign(nodes.get(r[0]),polar(282*scale,-180+d.index*90+8+i*18,cx,cy)));
        d.subjects.forEach(s=>Object.assign(nodes.get(s[0]),polar(359*scale,s[3],cx,cy)));
      });
      annotation('Front-end agents',cx,cy-146*scale);annotation('Back-end agents',cx,cy-216*scale);
      const placed=[...annotations.children].map(e=>{const x=parseFloat(e.style.left),y=parseFloat(e.style.top);return{left:x-e.offsetWidth/2-5,right:x+e.offsetWidth/2+5,top:y-e.offsetHeight/2-5,bottom:y+e.offsetHeight/2+5};});
      const portBoxes=[...nodes.values()].map(n=>({left:n.x-9*scale,right:n.x+9*scale,top:n.y-9*scale,bottom:n.y+9*scale}));
      const coreClearance=coreSize/2+10;
      const coreBox={left:cx-coreClearance,right:cx+coreClearance,top:cy-coreClearance,bottom:cy+coreClearance};
      const trunkSamples=[];domains.forEach(d=>{const p=[polar(62,d.core,cx,cy),nodes.get(d.frontend[0]),nodes.get(d.backend[0]),nodes.get(d.id)];for(let j=0;j<3;j++)for(let i=0;i<=12;i++)trunkSamples.push({x:p[j].x+(p[j+1].x-p[j].x)*i/12,y:p[j].y+(p[j+1].y-p[j].y)*i/12});});
      const order=[...nodes.values()].sort((a,b)=>({frontend:0,backend:1,domain:2,resource:3,subject:4}[a.kind]-{frontend:0,backend:1,domain:2,resource:3,subject:4}[b.kind]));
      for(const n of order){
        const angle=Math.atan2(n.y-cy,n.x-cx),tangent=angle+Math.PI/2,candidates=[];
        const base=n.kind==='subject'?25:n.kind==='resource'?32:38;
        for(const r of [base,base+15,base+28])for(const shift of [0,Math.PI,-Math.PI/4,Math.PI/4,-Math.PI/2,Math.PI/2,Math.PI*3/4,-Math.PI*3/4]){
          const x=Math.max(n.w/2+7,Math.min(width-n.w/2-7,n.x+Math.cos(tangent+shift)*r));
          const y=Math.max(n.h/2+10,Math.min(height-n.h/2-10,n.y+Math.sin(tangent+shift)*r));
          const b={left:x-n.w/2-4,right:x+n.w/2+4,top:y-n.h/2-4,bottom:y+n.h/2+4};
          let score=placed.reduce((s,p)=>s+overlap(b,p)*150,0);
          score+=portBoxes.reduce((s,p)=>s+overlap(b,p)*70,0)+overlap(b,coreBox)*150;
          score+=trunkSamples.filter(p=>inside(p,b)).length*30+Math.hypot(x-n.x,y-n.y)+(shift===0?0:8);
          candidates.push({x,y,b,score});
        }
        candidates.sort((a,b)=>a.score-b.score);const best=candidates[0];labelAt(n,best.x,best.y);placed.push(best.b);
      }
    }else{
      // One column per category, so each category's fiber bundle runs straight down without crossing labels.
      const colX=i=>width*(i+.5)/domains.length;let y=cy+coreSize/2+54;
      for(const[kind,caption]of [['frontend','Front-end agents'],['backend','Back-end agents']]){
        annotation(caption,cx,y-24);const h=Math.max(...domains.map(d=>nodes.get(d[kind][0]).h));
        domains.forEach((d,i)=>{const n=nodes.get(d[kind][0]);n.x=colX(i);n.y=y;labelAt(n,colX(i),y+18+h/2);});y+=18+h+52;
      }
      const h=Math.max(...domains.map(d=>nodes.get(d.id).h));
      domains.forEach((d,i)=>{const n=nodes.get(d.id);n.x=colX(i);n.y=y;labelAt(n,colX(i),y+20+h/2);});y+=20+h+28;
      domains.forEach(d=>[...d.resources.map(r=>r[0]),...d.subjects.map(t=>t[0])].forEach(id=>{const n=nodes.get(id),f=nodes.get(d.id);n.x=f.x;n.y=f.y;labelAt(n,f.lx,f.ly);}));
      height=y;
    }
    scene.style.height=height+'px';svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.replaceChildren();fibers.length=0;network.length=0;halos.length=0;
    const defs=el('defs',{});
    if(!compact)[78,146,218,389].forEach(r=>el('circle',{cx,cy,r:r*scale,class:'ma-ring','aria-hidden':'true'}));
    const graphLayer=el('g',{'aria-hidden':'true',class:'ma-outer-graph'});
    links.forEach(([from,to,why],i)=>{
      const a=nodes.get(from),b=nodes.get(to),cross=a.domain!==b.domain;
      if(folded(a)||folded(b))return;
      let points;
      if(compact){const bend=(a.y+b.y)/2;points=[a,{x:a.x,y:bend},{x:b.x,y:bend},b];}
      else{
        const aa=Math.atan2(a.y-cy,a.x-cx)*180/Math.PI,bb=Math.atan2(b.y-cy,b.x-cx)*180/Math.PI,delta=((bb-aa+540)%360)-180;
        points=[a];for(let j=1;j<8;j++){const t=j/8,r=Math.hypot(a.x-cx,a.y-cy)*(1-t)+Math.hypot(b.x-cx,b.y-cy)*t+Math.sin(Math.PI*t)*(cross?56:22)*scale;points.push(polar(r,aa+delta*t,cx,cy));}points.push(b);
      }
      const gradient=el('linearGradient',{id:'ma-graph-'+i,gradientUnits:'userSpaceOnUse',x1:a.x,y1:a.y,x2:b.x,y2:b.y},defs);
      el('stop',{offset:'0%',style:'stop-color:'+a.domain.color},gradient);el('stop',{offset:'100%',style:'stop-color:'+b.domain.color},gradient);
      const path=el('path',{d:smooth(points),class:'ma-graph-link'+(cross?' is-cross-domain':''),'data-from':from,'data-to':to,'data-cross-domain':cross,stroke:'url(#ma-graph-'+i+')'},graphLayer);
      el('title',{},path).textContent=why;network.push({from,to,cross,why,path});
    });
    const bundleLayer=el('g',{'aria-hidden':'true',class:'ma-category-bundles'});
    domains.forEach(d=>{
      const group=el('g',{'data-bundle':d.id,style:'color:'+d.color},bundleLayer);
      const front=nodes.get(d.frontend[0]),back=nodes.get(d.backend[0]),fork=nodes.get(d.id);
      const targets=[...d.resources.map(r=>r[0]),...d.subjects.map(s=>s[0])];
      const coreAngle=compact?90+(1.5-d.index)*22:d.core,start=polar(coreSize*.3,coreAngle,cx,cy),base=[start,front,back,fork],ghost=compact?{x:fork.x,y:fork.y+70}:polar(285*scale,d.angle,cx,cy);
      const tangent=base.map((p,i)=>i===0?unit({x:cx,y:cy},p):unit(base[i-1],base[i+1]||ghost));
      function trunk(lane){const q=base.map((p,i)=>{const t=tangent[i],normal={x:-t.y,y:t.x};return i===0?polar(coreSize*.3,coreAngle+lane*1.65,cx,cy):add(p,normal,lane*(compact?1.25:2.25*scale));});
        const stages=[];let path=`M ${q[0].x} ${q[0].y}`;for(let i=0;i<3;i++){const h=Math.hypot(q[i+1].x-q[i].x,q[i+1].y-q[i].y)*.36,c1=add(q[i],tangent[i],h),c2=add(q[i+1],tangent[i+1],-h);path+=` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${q[i+1].x} ${q[i+1].y}`;stages.push({id:base[i+1].id,path});}return{path,last:q[3],stages};}
      const halo=el('path',{d:trunk(0).path,class:'ma-bundle-halo'},group);halos.push({domain:d,element:halo});
      targets.forEach((id,index)=>{
        const target=nodes.get(id),lane=index-(targets.length-1)/2,tr=trunk(lane);let path=tr.path,last=tr.last;
        const via=[d.frontend[0],d.backend[0],d.id];
        const stops=target.kind==='subject'?[nodes.get(parents.get(id)),target]:[target];
        stops.forEach((point,j)=>{
          const end=j===stops.length-1?point:add(point,{x:-tangent[3].y,y:tangent[3].x},lane*.45);
          const outgoing=j===0?tangent[3]:(compact?{x:0,y:1}:unit({x:cx,y:cy},last));
          const incoming=compact?{x:0,y:1}:unit({x:cx,y:cy},point),length=Math.hypot(end.x-last.x,end.y-last.y),h=Math.min(compact?90:100,length*.48);
          const c1=add(last,outgoing,h),c2=add(end,incoming,-h*.65);path+=` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`;
          tr.stages.push({id:point.id,path});
          if(j<stops.length-1)via.push(point.id);last=end;
        });
        const element=el('path',{d:path,class:'ma-bundle-fiber','data-fiber-target':id,'data-via':['self',...via,id].join(' '),'data-category':d.id},group);
        fibers.push({domain:d,target:id,via,element,stages:tr.stages});
      });
    });
    const leaders=el('g',{'aria-hidden':'true',class:'ma-label-leaders'}),ports=el('g',{'aria-hidden':'true',class:'ma-node-ports'});
    nodes.forEach(n=>{
      if(!compact){const direction=unit({x:n.lx,y:n.ly},n),t=Math.min(n.w/2/Math.max(Math.abs(direction.x),.001),n.h/2/Math.max(Math.abs(direction.y),.001));const p=add({x:n.lx,y:n.ly},direction,t);n.leader=el('line',{x1:n.x,y1:n.y,x2:p.x,y2:p.y,class:'ma-label-leader',style:'color:'+n.domain.color},leaders);}
      n.marker=el('circle',{cx:n.x,cy:n.y,r:(n.kind==='domain'?13:['frontend','backend'].includes(n.kind)?11:4.5)*(compact?1:scale),class:'ma-waypoint ma-'+n.kind,'data-node':n.id,style:'color:'+n.domain.color+(folded(n)?';display:none':'')},ports);
      n.marker.addEventListener('pointerenter',()=>{hovered=n.id;paint();});n.marker.addEventListener('pointerleave',()=>{hovered=null;paint();});n.marker.addEventListener('click',()=>{n.button.focus();n.button.click();});
    });
    paint();reconcileHeartbeat();
  }
  function lineage(id){const out=[id];while(parents.has(id)){id=parents.get(id);out.unshift(id);}return out;}
  function paint(){
    const id=hovered||focused||selected,n=nodes.get(id),related=new Set(),activeFibers=new Set(),activeLinks=new Set();
    if(n){
      const whole=['frontend','backend','domain'].includes(n.kind);
      fibers.forEach(f=>{if(whole?f.domain===n.domain:f.target===id||f.via.includes(id)){activeFibers.add(f);related.add(f.target);f.via.forEach(key=>related.add(key));related.add('self');}});
      network.forEach(e=>{const on=whole?(nodes.get(e.from).domain===n.domain||nodes.get(e.to).domain===n.domain):e.from===id||e.to===id;if(on){activeLinks.add(e);related.add(e.from);related.add(e.to);}});
      pathLabel.textContent=n.label+' · Example path · '+lineage(id).map(key=>key==='self'?'Mindverse':nodes.get(key).short).join(' → ');
    }else pathLabel.textContent='';
    root.classList.toggle('has-active',Boolean(n));root.style.setProperty('--ma-active',n?.domain.color||domains[0].color);person.classList.toggle('is-connected',related.has('self'));
    fibers.forEach(f=>f.element.classList.toggle('is-active',activeFibers.has(f)));network.forEach(e=>e.path.classList.toggle('is-active',activeLinks.has(e)));
    halos.forEach(h=>h.element.classList.toggle('is-active',n?.domain===h.domain));
    nodes.forEach(node=>{const on=related.has(node.id)||node.id===id;node.button.classList.toggle('is-connected',on);node.button.setAttribute('aria-pressed',String(node.id===selected));node.marker?.classList.toggle('is-active',on);node.leader?.classList.toggle('is-active',on);});
    heartbeat?.highlights.forEach(({element,source})=>element.classList.toggle('is-active',source.classList.contains('is-active')));
  }
  // One reusable pulse train per connection. A first-traversal mask keeps the
  // signal causal; later heartbeats follow it without adding any SVG elements.
  function startHeartbeat(){
    if(heartbeat||!fibers.length)return;
    stopWave();
    const beatPeriod=1000,pulsePeriod=2000,animations=[],highlights=[];
    const layer=el('g',{class:'ma-heartbeat-layer','aria-hidden':'true'});
    svg.insertBefore(layer,svg.querySelector('.ma-label-leaders'));
    const defs=el('defs',{},layer),bounds=svg.getAttribute('viewBox').split(' ').map(Number);
    const arrivals=new Map([...nodes.keys()].map(id=>[id,Infinity]));
    const lengths=new Map(),measure=path=>{
      if(!lengths.has(path)){const p=document.createElementNS(ns,'path');p.setAttribute('d',path);lengths.set(path,p.getTotalLength());}
      return lengths.get(path);
    };
    const speed=Math.max(...fibers.map(f=>f.element.getTotalLength()),1)/3000,launch=180;
    let index=0;
    function train(source,color,length,delay,duration,reverse=false){
      const d=source.getAttribute('d'),maskId='ma-beat-reveal-'+index++;
      const mask=el('mask',{id:maskId,maskUnits:'userSpaceOnUse',x:-32,y:-32,width:bounds[2]+64,height:bounds[3]+64},defs);
      const reveal=el('path',{d,pathLength:1000,fill:'none',stroke:'white','stroke-width':14,'stroke-dasharray':'1000 1000'},mask);
      const head=el('path',{d,pathLength:1000,class:'ma-heartbeat-head',stroke:source.getAttribute('stroke')||'currentColor',style:'color:'+color,mask:'url(#'+maskId+')'},layer);
      const pitch=pulsePeriod/duration*1000,dash=Math.min(160,pitch*.22,24/Math.max(length,1)*1000);
      head.setAttribute('stroke-dasharray',dash+' '+(pitch-dash));
      animations.push(reveal.animate([{strokeDashoffset:reverse?-1000:1000},{strokeDashoffset:0}],{duration,delay,easing:'linear',fill:'both'}));
      animations.push(head.animate([{strokeDashoffset:reverse?-1000:dash},{strokeDashoffset:reverse?-1000+pitch:dash-pitch}],{duration:pulsePeriod,delay,easing:'linear',iterations:Infinity,fill:'both'}));
      highlights.push({element:head,source});
    }
    fibers.forEach(f=>{
      f.stages.forEach(s=>arrivals.set(s.id,Math.min(arrivals.get(s.id),launch+measure(s.path)/speed)));
      const length=f.element.getTotalLength();train(f.element,f.domain.color,length,launch,length/speed);
    });
    const edges=network.map(e=>{const length=e.path.getTotalLength();return{...e,length,duration:Math.max(300,Math.min(1000,length/speed))};});
    const pending=new Set(nodes.keys());
    while(pending.size){
      const id=[...pending].reduce((a,b)=>arrivals.get(a)<=arrivals.get(b)?a:b);pending.delete(id);
      edges.forEach(e=>{const other=e.from===id?e.to:e.to===id?e.from:null;if(other&&pending.has(other))arrivals.set(other,Math.min(arrivals.get(other),arrivals.get(id)+e.duration));});
    }
    edges.forEach(e=>{const reverse=arrivals.get(e.to)<arrivals.get(e.from),first=reverse?e.to:e.from;train(e.path,nodes.get(first).domain.color,e.length,arrivals.get(first),e.duration,reverse);});
    nodes.forEach(n=>{
      const port=el('circle',{cx:n.x,cy:n.y,r:Number(n.marker.getAttribute('r'))+2.5,class:'ma-heartbeat-node',style:'color:'+n.domain.color},layer);
      animations.push(port.animate([{strokeOpacity:0,offset:0},{strokeOpacity:.72,offset:.06},{strokeOpacity:.2,offset:.18},{strokeOpacity:0,offset:.36},{strokeOpacity:0,offset:1}],{duration:pulsePeriod,delay:arrivals.get(n.id),iterations:Infinity,fill:'both'}));
      highlights.push({element:port,source:n.marker});
    });
    const rest={transform:'translate(-50%, -50%) scale(1)',boxShadow:'0 0 10px rgba(164,224,248,.1)'};
    animations.push(person.animate([
      {...rest,offset:0},
      {transform:'translate(-50%, -50%) scale(1.035)',boxShadow:'0 0 24px rgba(164,224,248,.34)',offset:.14},
      {...rest,offset:.42},{...rest,offset:1}
    ],{duration:beatPeriod,iterations:Infinity,easing:'ease-in-out',fill:'both'}));
    const began=document.timeline.currentTime??performance.now();animations.forEach(a=>{a.startTime=began;});
    heartbeat={animations,highlights,layer,paused:[]};root.classList.add('is-heartbeat');
    root.dataset.heartbeatState='running';root.dataset.waveState='heartbeat';paint();
  }
  function stopHeartbeat(){
    if(!heartbeat)return;
    heartbeat.animations.forEach(a=>a.cancel());heartbeat.layer.remove();heartbeat=null;
    root.classList.remove('is-heartbeat');root.dataset.waveState='idle';
  }
  function reconcileHeartbeat(){
    const reduced=reducedMotion.matches||!svg.animate;
    if(reduced){
      stopHeartbeat();root.dataset.heartbeatState='reduced-motion';person.removeAttribute('aria-pressed');
      person.setAttribute('aria-label','Mindverse: illuminate every connection');person.title='Illuminate every connection';return;
    }
    person.setAttribute('aria-pressed',String(heartbeatEnabled));
    person.setAttribute('aria-label',heartbeatEnabled?'Mindverse: pause heartbeat':'Mindverse: start heartbeat');
    person.title=heartbeatEnabled?'Pause the heartbeat':'Start the heartbeat';
    if(!heartbeatEnabled){stopHeartbeat();root.dataset.heartbeatState='paused';return;}
    const r=scene.getBoundingClientRect(),visible=pageActive&&!document.hidden&&r.bottom>0&&r.top<window.innerHeight;
    if(!visible){
      if(heartbeat&&!heartbeat.paused.length){
        heartbeat.paused=heartbeat.animations.filter(a=>a.playState==='running'||a.pending);
        heartbeat.paused.forEach(a=>a.pause());
      }
      root.dataset.heartbeatState='suspended';return;
    }
    if(!heartbeat)startHeartbeat();
    else if(heartbeat.paused.length){heartbeat.paused.forEach(a=>a.play());heartbeat.paused=[];}
    root.dataset.heartbeatState='running';
  }
  // The illumination follows the actual Bezier geometry, including every
  // shared trunk and cross-domain link. It never changes the pinned concept.
  function illuminateNode(id){
    const n=nodes.get(id);if(!n)return;
    [n.button,n.marker,n.leader].forEach(e=>e?.classList.add('is-wave-reached'));
  }
  function stopWave(completed=false){
    if(!wave)return;
    cancelAnimationFrame(wave.frame);clearTimeout(wave.timer);
    wave.animations.forEach(a=>a.cancel());wave.layer?.remove();wave=null;
    root.classList.remove('is-illuminating');root.dataset.waveState='idle';
    person.classList.remove('is-illuminated');
    root.querySelectorAll('.is-wave-reached').forEach(e=>e.classList.remove('is-wave-reached'));
    if(completed)announcement.textContent='Your Mindverse illuminated. All four categories and their connections are linked by your ideas.';
  }
  function illuminate(){
    stopWave();
    const current={animations:[],frame:0,timer:0,layer:null};wave=current;
    root.classList.add('is-illuminating');person.classList.add('is-illuminated');
    announcement.textContent='Illuminating your Mindverse, from you through the agents to every domain and connection.';
    if(reducedMotion.matches||!svg.animate){
      root.dataset.waveState='still';nodes.forEach(n=>illuminateNode(n.id));
      [...fibers.map(f=>f.element),...network.map(e=>e.path),...halos.map(h=>h.element)].forEach(e=>e.classList.add('is-wave-reached'));
      current.timer=setTimeout(()=>stopWave(true),2600);return;
    }
    root.dataset.waveState='flowing';
    const layer=el('g',{class:'ma-glow-layer','aria-hidden':'true'});
    svg.insertBefore(layer,svg.querySelector('.ma-label-leaders'));current.layer=layer;
    const lengths=new Map(),measure=path=>{
      if(!lengths.has(path)){const p=document.createElementNS(ns,'path');p.setAttribute('d',path);lengths.set(path,p.getTotalLength());}
      return lengths.get(path);
    };
    const speed=Math.max(...fibers.map(f=>f.element.getTotalLength()),1)/3000,startDelay=180;
    const arrivals=new Map([...nodes.keys()].map(id=>[id,Infinity])),events=[];
    let lastPulse=0;
    function pulse(element,color,length,delay,duration,reverse=false){
      const d=element.getAttribute('d'),stroke=element.getAttribute('stroke')||'currentColor';
      const group=el('g',{style:'color:'+color},layer);
      const trail=el('path',{d,pathLength:1000,class:'ma-wave-trail',stroke,'stroke-dasharray':'1000 1000'},group);
      const head=el('path',{d,pathLength:1000,class:'ma-wave-head',stroke},group);
      // A constant physical pulse length keeps small branches crisp on mobile.
      const dash=Math.min(160,Math.max(12,30/Math.max(length,1)*1000));
      head.setAttribute('stroke-dasharray',dash+' '+(1000+dash*2));
      const options={duration,delay,easing:'linear',fill:'both'};
      current.animations.push(trail.animate([
        {strokeDashoffset:reverse?-1000:1000},{strokeDashoffset:0}
      ],options));
      current.animations.push(head.animate([
        {strokeDashoffset:reverse?-1000:dash,opacity:0,offset:0},
        {opacity:1,offset:.08},{opacity:1,offset:.88},
        {strokeDashoffset:reverse?dash:-1000,opacity:0,offset:1}
      ],options));
      lastPulse=Math.max(lastPulse,delay+duration);
      events.push({at:delay+duration,run:()=>element.classList.add('is-wave-reached')});
    }
    fibers.forEach(f=>{
      f.stages.forEach(s=>arrivals.set(s.id,Math.min(arrivals.get(s.id),startDelay+measure(s.path)/speed)));
      const length=f.element.getTotalLength();pulse(f.element,f.domain.color,length,startDelay,length/speed);
    });
    // Seed the outer graph with fiber arrivals, then let the earliest reached
    // endpoint carry the signal onward. This also illuminates all cross-links.
    const edges=network.map(e=>({...e,length:e.path.getTotalLength(),duration:Math.max(300,Math.min(1000,e.path.getTotalLength()/speed))}));
    const pending=new Set(nodes.keys());
    while(pending.size){
      const id=[...pending].reduce((a,b)=>arrivals.get(a)<=arrivals.get(b)?a:b);pending.delete(id);
      edges.forEach(e=>{const other=e.from===id?e.to:e.to===id?e.from:null;if(other&&pending.has(other))arrivals.set(other,Math.min(arrivals.get(other),arrivals.get(id)+e.duration));});
    }
    edges.forEach(e=>{
      const reverse=arrivals.get(e.to)<arrivals.get(e.from),first=reverse?e.to:e.from;
      pulse(e.path,nodes.get(first).domain.color,e.length,arrivals.get(first),e.duration,reverse);
    });
    nodes.forEach(n=>events.push({at:arrivals.get(n.id),run:()=>illuminateNode(n.id)}));
    halos.forEach(h=>events.push({at:arrivals.get(h.domain.id),run:()=>h.element.classList.add('is-wave-reached')}));
    events.sort((a,b)=>a.at-b.at);
    const began=document.timeline.currentTime??performance.now();let next=0;
    current.animations.forEach(animation=>{animation.startTime=began;});
    function tick(now){
      if(wave!==current)return;
      const elapsed=now-began;
      while(next<events.length&&events[next].at<=elapsed)events[next++].run();
      if(elapsed>=lastPulse)root.dataset.waveState='afterglow';
      if(elapsed>=lastPulse+1100){stopWave(true);return;}
      current.frame=requestAnimationFrame(tick);
    }
    current.frame=requestAnimationFrame(tick);
  }
  person.addEventListener('click',()=>{
    if(reducedMotion.matches||!svg.animate){illuminate();return;}
    heartbeatEnabled=!heartbeatEnabled;stopWave();reconcileHeartbeat();
    announcement.textContent=heartbeatEnabled?'Mindverse heartbeat started. Select the centre to pause.':'Mindverse heartbeat paused. Select the centre to resume.';
  });
  root.addEventListener('keydown',event=>{if(event.key==='Escape'){stopWave();heartbeatEnabled=false;reconcileHeartbeat();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWave();reconcileHeartbeat();});
  window.addEventListener('pagehide',()=>{pageActive=false;stopWave();reconcileHeartbeat();});
  window.addEventListener('pageshow',()=>{pageActive=true;reconcileHeartbeat();});
  reducedMotion.addEventListener('change',()=>{stopWave();reconcileHeartbeat();});
  root.dataset.waveState='idle';
  const observer=new ResizeObserver(()=>{const width=scene.getBoundingClientRect().width;if(Math.abs(width-lastWidth)>.5)layout();});observer.observe(scene);
  const visibilityObserver=new IntersectionObserver(()=>reconcileHeartbeat());visibilityObserver.observe(scene);
  document.fonts?.ready.then(layout);layout();
})();
