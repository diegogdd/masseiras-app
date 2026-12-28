// Controle de lote de farinha: Almoxarifado, Ponte rolante e Líder
const AND=['','Piso','Meio','Topo'],bSt=b=>b.saldo===true?['ok','Liberado']:b.saldo===false?['bl','Sem saldo']:['bl','Sem saldo (aguarda líder)'];
const pilha=(r,a)=>S.AL.bags.filter(b=>b.rua===r&&b.andar===a).sort((x,y)=>x.pos-y.pos);
const LOC={101:'Produção',102:'Corredor',103:'Almoxarifado'},onde=b=>LOC[b.rua]||`Rua ${b.rua}, ${AND[b.andar].toLowerCase()}`,nomeL=b=>`${esc(b.moinho)}${b.tipo?' '+esc(b.tipo):''} ${esc(b.lote)}`;
const chaveT=b=>`${b.moinho}|${b.lote}|${b.tipo}`,classeT=t=>t==='Integral'?'integral':t==='E2'?'e2':'';
const tiposDe=m=>{const k=m.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return k.includes('coopavel')?['Francês','E2']:k.includes('frisia')?['Integral']:[]};
const chave=b=>b.moinho+'|'+b.lote;
// lotes mais antigos da rua: só compara lotes do MESMO moinho
function lotesVelhos(r){const M={};S.AL.bags.filter(b=>b.rua===r).forEach(b=>(M[b.moinho]=M[b.moinho]||new Set).add(chave(b)));
const ini=k=>Math.min(...S.AL.bags.filter(b=>chave(b)===k).map(b=>Date.parse(b.entrada_em)));
return new Set(Object.values(M).filter(s=>s.size>1).map(s=>[...s].sort((a,b)=>ini(a)-ini(b))[0]))}
function drawLotes(){const p=S.perfil,D=S.AL,vazio=n=>n>100&&p!=='almox'&&!D.bags.some(b=>b.rua===n);
const r=S.rua=!S.rua||vazio(S.rua)?1:S.rua,velhos=lotesVelhos(r);
const nq=n=>D.bags.filter(b=>b.rua===n).length,achou=n=>S.hl&&D.bags.some(b=>b.rua===n&&chaveT(b)===S.hl);
const botao=(n,nome,q,col)=>`<button class="${n===r?'sel':''} ${achou(n)?'achou':''}" style="${col}" onclick="S.rua=${n};drawLotes()" ${vazio(n)?'disabled':''}>${nome}<small>${q}</small></button>`;
const ruas=Array.from({length:9},(_,i)=>botao(i+1,'Rua '+(i+1),nq(i+1)+'/18','grid-row:1')).join('')+[[101,'1'],[102,'2/7'],[103,'9']].map(([n,c])=>botao(n,LOC[n],nq(n)+' bags',`grid-row:2;grid-column:${c}`)).join('');
const card=(b,frente)=>{const c=b.saldo?'ok':'bl';return `<div class="bag ${c} ${classeT(b.tipo)} ${b.rua<100&&velhos.has(chave(b))?'velho':''} ${S.hl===chaveT(b)?'achou':''}"><span class=lote>Lote:<b>${esc(b.lote)}</b></span>${b.tipo?`<span class=tipo>${esc(b.tipo)}</span>`:''}${logo(b.moinho)}<span class="selo ${c}">${b.saldo?'Liberado':'Sem Saldo'}</span>${frente&&p==='farinha'&&b.saldo?`<button onclick="aRetira(${b.id})">Retirar</button>`:''}${frente&&p==='almox'?`<button onclick="aApaga(${b.id})">Excluir</button>`:''}</div>`};
const drive=r>100?D.bags.filter(b=>b.rua===r).map(b=>card(b,true)).join('')+(p==='almox'&&!S.sel?`<button class=vaga onclick="aAbre(1,0)">+ Armazenar</button>`:''):[3,2,1].map(a=>{const l=pilha(r,a);return `<b>${AND[a]}</b><div class=andar>${[1,2,3,4,5,6].map(i=>{const b=l.find(x=>x.pos===i);if(!b&&p==='almox'&&S.sel){const m=S.sel.pos.includes(`${r}-${a}-${i}`);return `<button class="vaga ${m?'marcada':''}" onclick="aMarca(${a},${i})">${m?'✓ Marcado':'Marcar'}</button>`}if(!b)return p==='almox'?`<button class=vaga onclick="aAbre(${a},${i})">+ Armazenar</button>`:'<div class=vaga>Livre</div>';return card(b,b===l[l.length-1])}).join('')}</div><div class=saida>${a===1?'<img src="/img/paleteira.png" alt="Paleteira saindo com um bag">':''}</div>`}).join('');
const G={};D.bags.forEach(b=>(G[chaveT(b)]=G[chaveT(b)]||[]).push(b));
if(S.hl&&!G[S.hl])S.hl=null;S.HL=Object.keys(G);
const filtros=S.HL.map((k,i)=>{const b=G[k][0];return `<button class="${classeT(b.tipo)} ${S.hl===k?'sel':''}" onclick="aDestaca(${i})">${esc(b.moinho)}${b.tipo?' '+esc(b.tipo):''} - ${esc(b.lote)} - ${G[k].length} bags</button>`}).join('');
const lider1=p==='lider'&&S.turno!=='3º turno';S.GL=Object.values(G).sort((a,b)=>(a[0].saldo==null?0:1)-(b[0].saldo==null?0:1));
const lotes=S.GL.map((l,i)=>{const [c,t]=bSt(l[0]),loc={};l.forEach(b=>loc[onde(b)]=(loc[onde(b)]||0)+1);
return `<tr><td><b>${nomeL(l[0])}</b><td>${l.length}<td>${Object.entries(loc).map(([k,v])=>`${k} (${v})`).join('<br>')}<td><span class="tag ${c}">${t}</span>${lider1?`<td><button onclick="aSaldo(${i},true)">Tem saldo</button> <button onclick="aSaldo(${i},false)">Sem saldo</button>`:''}</tr>`}).join('');
A.innerHTML=head()+`<nav>${p==='lider'?`<button onclick="go('resumo')">Voltar</button>`:p==='farinha'?`<button onclick="go('farinha')">Silos e moegas</button>`:''}<button onclick="R()">Atualizar</button><button onclick="sair()">Sair</button></nav><main class="lt2 ${p==='almox'&&S.sel?'marcando':''}"><h2>Controle de lote de farinha</h2>
${p==='almox'&&!S.sel?'<button class=big onclick=aVarios()>Armazenar vários bags</button>':''}
<h3>Lotes em estoque</h3><div class=filtros>${filtros}</div><div class=corredor><span>← JBT</span><div class=ruas>${ruas}</div><span>Almoxarifado →</span></div>${r<100&&velhos.size?'<div class="balao alerta"><b>Atenção: Mais de um lote do mesmo moinho nessa rua.</b> O lote mais antigo está com a borda azul.</div>':''}${r<100?'<div class=sentido><span>Fundo</span><span>Frente (saída)</span></div>':`<h3>${LOC[r]}</h3>${S.sel?'<p>Aqui não há posições para marcar: cancele e use + Armazenar.</p>':''}`}<div class="drive ${r>100?'chao':''}">${drive}</div>
${p==='lider'?`<h3>Lotes armazenados</h3><div class=wrap><table><tr><th>Moinho e lote<th>Bags<th>Onde está<th>Saldo${lider1?'<th>Informar':''}</tr>${lotes||'<tr><td colspan=5>Nenhum bag armazenado.</tr>'}</table></div>`:''}
${p==='lider'?`<h3>Bags usados no ${esc(S.turno)}</h3><label>Dia<input type=date value="${S.acd||''}" onchange="S.acd=this.value;R()"></label><p><b>${S.AC.length}</b> bags</p><div class=wrap><table><tr><th>Hora<th>Moinho e lote<th>Posição</tr>${S.AC.map(b=>`<tr><td>${hm(b.saida_em)}<td>${nomeL(b)}<td>${onde(b)}</tr>`).join('')}</table></div>`:''}</main>${p==='almox'&&S.sel?`<div class=barra><b>${esc(S.sel.moinho)} · lote ${esc(S.sel.lote)}: ${S.sel.pos.length} marcados</b>${r<100?`<button onclick=aRuaToda()>Marcar vagas da rua ${r}</button>`:''}<button class=big onclick=aGrava()>Armazenar</button><button onclick="S.sel=null;drawLotes()">Cancelar</button></div>`:''}`}
V.lotes=async()=>{if(!['almox','farinha','lider'].includes(S.perfil))return go(home0());S.AL=await rpc('alm_estado');if(S.perfil==='lider')S.AC=await rpc('alm_consumo',{p_data:S.acd||null});drawLotes()};
// folha de cadastro que sobe do rodapé
function aDestaca(i){S.hl=S.hl===S.HL[i]?null:S.HL[i];drawLotes()}
function aTipo(i){const t=tiposDe(S.nv.moinho)[i];S.nv.tipo=S.nv.tipo===t?'':t;aFolha()}
function aVarios(){S.nv={multi:true,moinho:'',lote:''};aFolha()}
function aAbre(andar,pos){S.nv={rua:S.rua,andar,pos,moinho:'',lote:''};aFolha()}
function aFecha(){const e=document.getElementById('folha');if(e)e.remove()}
const lotesDe=m=>{const u=new Set(S.AL.usados.filter(x=>x.moinho===m).map(x=>x.lote));return [...new Set(S.AL.bags.filter(b=>b.moinho===m).map(b=>b.lote))].map(l=>[l,u.has(l)]).sort((a,b)=>b[1]-a[1])};
function aFolha(){aFecha();const n=S.nv,d=document.createElement('div');d.id='folha';d.className='folha';d.onclick=e=>{if(e.target===d)aFecha()};
d.innerHTML=`<div><h3>${n.multi?'Vários bags do mesmo lote':LOC[n.rua]||`Rua ${n.rua}, ${AND[n.andar].toLowerCase()}, posição ${n.pos} (1 = fundo)`}</h3><b>Moinho</b><div class=ops>${S.AL.moinhos.map((m,i)=>`<button class="${n.moinho===m?'sel':''}" onclick="aMoinho(${i})">${esc(m)}</button>`).join('')}</div>
${n.moinho&&tiposDe(n.moinho).length?`<b>Tipo</b><div class=tipos>${tiposDe(n.moinho).map((t,i)=>`<button class="${classeT(t)} ${n.tipo===t?'sel':''}" onclick="aTipo(${i})">${n.tipo===t?'✓ ':''}${t}</button>`).join('')}</div>`:''}
${n.rua>100?`<label>Quantidade de bags<input type=number min=1 max=200 inputmode=numeric value="${n.qtd||1}" oninput="S.nv.qtd=+this.value"></label>`:''}
${n.moinho?`<b>Lotes em estoque</b><div class=ops>${lotesDe(n.moinho).map(([l,u],i)=>`<button class="${n.lote===l?'sel':''}" onclick="aLote(${i})">${esc(l)}${u?' (em uso)':''}</button>`).join('')||'<span>Nenhum</span>'}</div><label>Ou digite um lote novo<input id=novo autocomplete=off oninput="S.nv.lote=this.value;this.closest('.folha').querySelectorAll('.ops+b+.ops button').forEach(x=>x.classList.remove('sel'))"></label><button onclick=aLerQR()>📷 Ler QR Code com a câmera</button>`:''}
<button class=big onclick=aEntra()>${n.multi?'Escolher posições':'Armazenar bag'}</button><button onclick=aFecha()>Cancelar</button></div>`;document.body.appendChild(d)}
function aMoinho(i){S.nv.moinho=S.AL.moinhos[i];S.nv.lote='';S.nv.tipo='';aFolha()}
function aLote(i){S.nv.lote=lotesDe(S.nv.moinho)[i][0];aFolha()}
async function aEntra(){const n=S.nv,lote=n.lote.trim().toUpperCase();if(!n.moinho||!lote)return alert('Escolha o moinho e o lote.');
const tipo=n.tipo||'';if(tiposDe(n.moinho).length>1&&!tipo)return alert('Escolha o tipo: '+tiposDe(n.moinho).join(' ou ')+'.');
if(n.multi){S.sel={moinho:n.moinho,lote,tipo,pos:[]};aFecha();return drawLotes()}
if(n.rua>100){const q=Math.floor(n.qtd||1);if(q<1||q>200)return alert('Informe de 1 a 200 bags.');aFecha();await rpc('alm_entrar_varios',{p_posicoes:Array(q).fill({rua:n.rua,andar:1,pos:0}),p_moinho:n.moinho,p_lote:lote,p_tipo:tipo});return R()}
const l=pilha(n.rua,n.andar),f=l[l.length-1];
if(f&&f.pos>n.pos){if(!confirm('Já existe bag na frente desta posição. Confirmar mesmo assim?'))return}else if(f&&(f.lote!==lote||f.moinho!==n.moinho)&&!confirm(`O bag vai ficar na frente do lote ${f.moinho} ${f.lote}. Continuar?`))return;
aFecha();await rpc('alm_entrar',{p_rua:n.rua,p_andar:n.andar,p_pos:n.pos,p_moinho:n.moinho,p_lote:lote,p_tipo:tipo});R()}
function aMarca(a,i){const k=`${S.rua}-${a}-${i}`,L=S.sel.pos,x=L.indexOf(k);x<0?L.push(k):L.splice(x,1);drawLotes()}
function aRuaToda(){[1,2,3].forEach(a=>[1,2,3,4,5,6].forEach(i=>{const k=`${S.rua}-${a}-${i}`;if(!pilha(S.rua,a).some(b=>b.pos===i)&&!S.sel.pos.includes(k))S.sel.pos.push(k)}));drawLotes()}
async function aGrava(){const v=S.sel,P=v.pos.map(k=>{const [rua,andar,pos]=k.split('-').map(Number);return{rua,andar,pos}});if(!P.length)return alert('Marque pelo menos uma posição.');
const frente=P.some(x=>pilha(x.rua,x.andar).some(b=>b.pos>x.pos));
if(!confirm(`Armazenar ${P.length} bags de ${v.moinho}, lote ${v.lote}?${frente?'\n\nAtenção: há posição marcada com bag já na frente.':''}`))return;
await rpc('alm_entrar_varios',{p_posicoes:P,p_moinho:v.moinho,p_lote:v.lote,p_tipo:v.tipo});S.sel=null;R()}
async function aRetira(id){if(confirm('Confirmar a retirada deste bag?')){try{await rpc('alm_sair',{p_id:id})}finally{R()}}}
async function aApaga(id){if(confirm('Excluir este cadastro? Use somente se foi lançado errado.')){await rpc('alm_sair',{p_id:id,p_excluir:true});R()}}
async function aSaldo(i,ok){const b=S.GL[i][0];if(confirm(`${b.moinho} ${b.lote}: ${ok?'TEM':'NÃO tem'} saldo sistêmico?`)){await rpc('alm_saldo',{p_moinho:b.moinho,p_lote:b.lote,p_saldo:ok});R()}}
const podeAtualizar=()=>S.v==='lotes'&&S.token&&!document.hidden&&!document.getElementById('folha')&&!document.getElementById('camera')&&!/INPUT|SELECT/.test(document.activeElement.tagName);
// só redesenha se algo mudou, e mantém a rolagem
async function aAtualiza(){if(!podeAtualizar())return;const E=await rpcQ('alm_estado'),C=S.perfil==='lider'?await rpcQ('alm_consumo',{p_data:S.acd||null}):null;
if(!E||!podeAtualizar()||(JSON.stringify(E)===JSON.stringify(S.AL)&&(!C||JSON.stringify(C)===JSON.stringify(S.AC))))return;
S.AL=E;if(C)S.AC=C;const x=document.querySelector('.drive')?.scrollLeft||0,y=scrollY;drawLotes();const d=document.querySelector('.drive');if(d)d.scrollLeft=x;scrollTo(0,y)}
setInterval(aAtualiza,15000);
if(S.v==='lotes')R();

// leitura do lote por QR Code (a biblioteca só é baixada no primeiro uso)
const carregaQR=()=>window.jsQR?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement('script');e.src='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';e.onload=ok;e.onerror=no;document.head.appendChild(e)});
async function aLerQR(){if(document.getElementById('camera'))return;
const d=document.createElement('div');d.id='camera';d.className='camera';d.innerHTML='<p>Aponte a câmera para o QR Code do lote</p><video playsinline muted></video><button class=big>Cancelar</button>';document.body.appendChild(d);
let cam,vivo=true;const fim=()=>{vivo=false;if(cam)cam.getTracks().forEach(t=>t.stop());d.remove()};d.querySelector('button').onclick=fim;
try{await carregaQR();cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});if(!vivo)return fim();
const v=d.querySelector('video');v.srcObject=cam;await v.play();const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
(function le(){if(!vivo)return;if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;x.drawImage(v,0,0);const q=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
if(q&&q.data.trim()){const i=document.getElementById('novo');fim();if(i){i.value=q.data.trim();i.dispatchEvent(new Event('input'))}return}}setTimeout(le,150)})()}
catch(e){if(vivo){fim();alert('Não foi possível abrir a câmera. Permita o acesso nas configurações do navegador ou digite o lote.')}}}
