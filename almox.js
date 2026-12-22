// Controle de lote de farinha: Almoxarifado, Ponte rolante e Líder
const AND=['','Piso','Meio','Topo'],bSt=b=>b.saldo===true?['ok','Liberado']:b.saldo===false?['bl','Sem saldo']:['bl','Sem saldo (aguarda líder)'];
const pilha=(r,a)=>S.AL.bags.filter(b=>b.rua===r&&b.andar===a).sort((x,y)=>x.pos-y.pos);
const onde=b=>`Rua ${b.rua}, ${AND[b.andar].toLowerCase()}`,nomeL=b=>`${esc(b.moinho)} ${esc(b.lote)}`;
// lote mais antigo com outro lote colocado na frente
const presos=()=>S.AL.bags.filter(b=>pilha(b.rua,b.andar).some(f=>f.pos>b.pos&&(f.moinho!==b.moinho||f.lote!==b.lote)));
const chave=b=>b.moinho+'|'+b.lote;
function loteVelho(r){const L=S.AL.bags.filter(b=>b.rua===r);if(new Set(L.map(chave)).size<2)return null;
const ini=k=>Math.min(...S.AL.bags.filter(b=>chave(b)===k).map(b=>Date.parse(b.entrada_em)));return [...new Set(L.map(chave))].sort((a,b)=>ini(a)-ini(b))[0]}
function drawLotes(){const p=S.perfil,D=S.AL,r=S.rua=S.rua||1;
const ruas=Array.from({length:9},(_,i)=>i+1).map(n=>{const q=D.bags.filter(b=>b.rua===n).length;return `<button class="${n===r?'sel':''}" onclick="S.rua=${n};drawLotes()">Rua ${n}<small>${q}/18</small></button>`}).join('');
const drive=[3,2,1].map(a=>{const l=pilha(r,a);return `<b>${AND[a]}</b><div class=andar>${[1,2,3,4,5,6].map(i=>{const b=l.find(x=>x.pos===i);if(!b&&p==='almox'&&S.sel){const m=S.sel.pos.includes(`${r}-${a}-${i}`);return `<button class="vaga ${m?'marcada':''}" onclick="aMarca(${a},${i})">${m?'✓ Marcado':'Marcar'}</button>`}if(!b)return p==='almox'?`<button class=vaga onclick="aAbre(${a},${i})">+ Armazenar</button>`:'<div class=vaga>Livre</div>';const c=b.saldo?'ok':'bl',frente=b===l[l.length-1];
return `<div class="bag ${c} ${chave(b)===loteVelho(r)?'velho':''}"><span class=lote>Lote:<b>${esc(b.lote)}</b></span>${logo(b.moinho)}<span class="selo ${c}">${b.saldo?'Liberado':'Sem Saldo'}</span>${frente&&p==='farinha'&&b.saldo?`<button onclick="aRetira(${b.id})">Retirar</button>`:''}${frente&&p==='almox'?`<button onclick="aApaga(${b.id})">Excluir</button>`:''}</div>`}).join('')}</div><div class=saida>${a===1?'<img src="/img/paleteira.png" alt="Paleteira saindo com um bag">':''}</div>`}).join('');
const G={};D.bags.forEach(b=>(G[b.moinho+'|'+b.lote]=G[b.moinho+'|'+b.lote]||[]).push(b));
const lider1=p==='lider'&&S.turno!=='3º turno';S.GL=Object.values(G).sort((a,b)=>(a[0].saldo==null?0:1)-(b[0].saldo==null?0:1));
const lotes=S.GL.map((l,i)=>{const [c,t]=bSt(l[0]),loc={};l.forEach(b=>loc[onde(b)]=(loc[onde(b)]||0)+1);
return `<tr><td><b>${nomeL(l[0])}</b><td>${l.length}<td>${Object.entries(loc).map(([k,v])=>`${k} (${v})`).join('<br>')}<td><span class="tag ${c}">${t}</span>${lider1?`<td><button onclick="aSaldo(${i},true)">Tem saldo</button> <button onclick="aSaldo(${i},false)">Sem saldo</button>`:''}</tr>`}).join('');
const pr=presos();
A.innerHTML=head()+`<nav>${p==='lider'?`<button onclick="go('resumo')">Voltar</button>`:p==='farinha'?`<button onclick="go('farinha')">Silos e moegas</button>`:''}<button onclick="R()">Atualizar</button><button onclick="sair()">Sair</button></nav><main class="lt2 ${p==='almox'&&S.sel?'marcando':''}"><h2>Controle de lote de farinha</h2>
${p==='almox'&&!S.sel?'<button class=big onclick=aVarios()>Armazenar vários bags</button>':''}
<div class=corredor><span>← JBT</span><div class=ruas>${ruas}</div><span>Almoxarifado →</span></div>${loteVelho(r)?'<div class="balao alerta"><b>Atenção: Mais de um lote nessa rua.</b> O lote mais antigo está com a borda azul.</div>':''}<div class=sentido><span>Fundo</span><span>Frente (saída)</span></div><div class=drive>${drive}</div>
${pr.length?`<div class=balao><b>Bags com outro lote na frente:</b>${[...new Set(pr.map(b=>`<div>${onde(b)}: ${nomeL(b)}</div>`))].join('')}</div>`:''}
<h3>Lotes armazenados</h3><div class=wrap><table><tr><th>Moinho e lote<th>Bags<th>Onde está<th>Saldo${lider1?'<th>Informar':''}</tr>${lotes||'<tr><td colspan=5>Nenhum bag armazenado.</tr>'}</table></div>
${p==='lider'?`<h3>Bags usados no ${esc(S.turno)}</h3><label>Dia<input type=date value="${S.acd||''}" onchange="S.acd=this.value;R()"></label><p><b>${S.AC.length}</b> bags</p><div class=wrap><table><tr><th>Hora<th>Moinho e lote<th>Posição</tr>${S.AC.map(b=>`<tr><td>${hm(b.saida_em)}<td>${nomeL(b)}<td>${onde(b)}</tr>`).join('')}</table></div>`:''}</main>${p==='almox'&&S.sel?`<div class=barra><b>${esc(S.sel.moinho)} · lote ${esc(S.sel.lote)}: ${S.sel.pos.length} marcados</b><button onclick=aRuaToda()>Marcar vagas da rua ${r}</button><button class=big onclick=aGrava()>Armazenar</button><button onclick="S.sel=null;drawLotes()">Cancelar</button></div>`:''}`}
V.lotes=async()=>{if(!['almox','farinha','lider'].includes(S.perfil))return go(home0());S.AL=await rpc('alm_estado');if(S.perfil==='lider')S.AC=await rpc('alm_consumo',{p_data:S.acd||null});drawLotes()};
// folha de cadastro que sobe do rodapé
function aVarios(){S.nv={multi:true,moinho:'',lote:''};aFolha()}
function aAbre(andar,pos){S.nv={rua:S.rua,andar,pos,moinho:'',lote:''};aFolha()}
function aFecha(){const e=document.getElementById('folha');if(e)e.remove()}
const lotesDe=m=>{const u=new Set(S.AL.usados.filter(x=>x.moinho===m).map(x=>x.lote));return [...new Set(S.AL.bags.filter(b=>b.moinho===m).map(b=>b.lote))].map(l=>[l,u.has(l)]).sort((a,b)=>b[1]-a[1])};
function aFolha(){aFecha();const n=S.nv,d=document.createElement('div');d.id='folha';d.className='folha';d.onclick=e=>{if(e.target===d)aFecha()};
d.innerHTML=`<div><h3>${n.multi?'Vários bags do mesmo lote':`Rua ${n.rua}, ${AND[n.andar].toLowerCase()}, posição ${n.pos} (1 = fundo)`}</h3><b>Moinho</b><div class=ops>${S.AL.moinhos.map((m,i)=>`<button class="${n.moinho===m?'sel':''}" onclick="aMoinho(${i})">${esc(m)}</button>`).join('')}</div>
${n.moinho?`<b>Lotes em estoque</b><div class=ops>${lotesDe(n.moinho).map(([l,u],i)=>`<button class="${n.lote===l?'sel':''}" onclick="aLote(${i})">${esc(l)}${u?' (em uso)':''}</button>`).join('')||'<span>Nenhum</span>'}</div><label>Ou digite um lote novo<input id=novo autocomplete=off oninput="S.nv.lote=this.value;this.closest('.folha').querySelectorAll('.ops+b+.ops button').forEach(x=>x.classList.remove('sel'))"></label><button onclick=aLerQR()>📷 Ler QR Code com a câmera</button>`:''}
<button class=big onclick=aEntra()>${n.multi?'Escolher posições':'Armazenar bag'}</button><button onclick=aFecha()>Cancelar</button></div>`;document.body.appendChild(d)}
function aMoinho(i){S.nv.moinho=S.AL.moinhos[i];S.nv.lote='';aFolha()}
function aLote(i){S.nv.lote=lotesDe(S.nv.moinho)[i][0];aFolha()}
async function aEntra(){const n=S.nv,lote=n.lote.trim().toUpperCase();if(!n.moinho||!lote)return alert('Escolha o moinho e o lote.');
if(n.multi){S.sel={moinho:n.moinho,lote,pos:[]};aFecha();return drawLotes()}
const l=pilha(n.rua,n.andar),f=l[l.length-1];
if(f&&f.pos>n.pos){if(!confirm('Já existe bag na frente desta posição. Confirmar mesmo assim?'))return}else if(f&&(f.lote!==lote||f.moinho!==n.moinho)&&!confirm(`O bag vai ficar na frente do lote ${f.moinho} ${f.lote}. Continuar?`))return;
aFecha();await rpc('alm_entrar',{p_rua:n.rua,p_andar:n.andar,p_pos:n.pos,p_moinho:n.moinho,p_lote:lote});R()}
function aMarca(a,i){const k=`${S.rua}-${a}-${i}`,L=S.sel.pos,x=L.indexOf(k);x<0?L.push(k):L.splice(x,1);drawLotes()}
function aRuaToda(){[1,2,3].forEach(a=>[1,2,3,4,5,6].forEach(i=>{const k=`${S.rua}-${a}-${i}`;if(!pilha(S.rua,a).some(b=>b.pos===i)&&!S.sel.pos.includes(k))S.sel.pos.push(k)}));drawLotes()}
async function aGrava(){const v=S.sel,P=v.pos.map(k=>{const [rua,andar,pos]=k.split('-').map(Number);return{rua,andar,pos}});if(!P.length)return alert('Marque pelo menos uma posição.');
const frente=P.some(x=>pilha(x.rua,x.andar).some(b=>b.pos>x.pos));
if(!confirm(`Armazenar ${P.length} bags de ${v.moinho}, lote ${v.lote}?${frente?'\n\nAtenção: há posição marcada com bag já na frente.':''}`))return;
await rpc('alm_entrar_varios',{p_posicoes:P,p_moinho:v.moinho,p_lote:v.lote});S.sel=null;R()}
async function aRetira(id){if(confirm('Confirmar a retirada deste bag?')){try{await rpc('alm_sair',{p_id:id})}finally{R()}}}
async function aApaga(id){if(confirm('Excluir este cadastro? Use somente se foi lançado errado.')){await rpc('alm_sair',{p_id:id,p_excluir:true});R()}}
async function aSaldo(i,ok){const b=S.GL[i][0];if(confirm(`${b.moinho} ${b.lote}: ${ok?'TEM':'NÃO tem'} saldo sistêmico?`)){await rpc('alm_saldo',{p_moinho:b.moinho,p_lote:b.lote,p_saldo:ok});R()}}
setInterval(()=>{if(S.v==='lotes'&&S.token&&!document.hidden&&!/INPUT|SELECT/.test(document.activeElement.tagName))R()},20000);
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
