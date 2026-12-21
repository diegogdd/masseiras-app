// Controle de lote de farinha: Almoxarifado, Ponte rolante e Líder
const AND=['','Piso','Meio','Topo'],bSt=b=>b.saldo===true?['ok','Liberado']:b.saldo===false?['bl','Bloqueado']:['ag','Aguardando líder'];
const pilha=(r,a)=>S.AL.bags.filter(b=>b.rua===r&&b.andar===a).sort((x,y)=>x.pos-y.pos);
const onde=b=>`Rua ${b.rua}, ${AND[b.andar].toLowerCase()}`,nomeL=b=>`${esc(b.moinho)} ${esc(b.lote)}`;
// lote mais antigo com outro lote colocado na frente
const presos=()=>S.AL.bags.filter(b=>pilha(b.rua,b.andar).some(f=>f.pos>b.pos&&(f.moinho!==b.moinho||f.lote!==b.lote)));
function drawLotes(){const p=S.perfil,D=S.AL,r=S.rua=S.rua||1,F=S.af2=S.af2||{andar:1,moinho:D.moinhos[0]||'',lote:''};
const ruas=Array.from({length:13},(_,i)=>i+1).map(n=>{const q=D.bags.filter(b=>b.rua===n).length;return `<button class="${n===r?'sel':''}" onclick="S.rua=${n};drawLotes()">Rua ${n}<small>${q}/18</small></button>`}).join('');
const drive=[3,2,1].map(a=>{const l=pilha(r,a);return `<b>${AND[a]}</b><div class=andar>${[1,2,3,4,5,6].map(i=>{const b=l.find(x=>x.pos===i);if(!b)return '<div class=vaga>Livre</div>';const [c,t]=bSt(b),frente=b===l[l.length-1];
return `<div class="bag ${c}"><strong>${esc(b.moinho)}</strong><span>${esc(b.lote)}</span><em>${t}</em>${frente&&p==='farinha'&&b.saldo?`<button onclick="aRetira(${b.id})">Retirar</button>`:''}${frente&&p==='almox'?`<button onclick="aApaga(${b.id})">Excluir</button>`:''}</div>`}).join('')}</div>`}).join('');
const G={};D.bags.forEach(b=>(G[b.moinho+'|'+b.lote]=G[b.moinho+'|'+b.lote]||[]).push(b));
const lider1=p==='lider'&&S.turno!=='3º turno';S.GL=Object.values(G).sort((a,b)=>(a[0].saldo==null?0:1)-(b[0].saldo==null?0:1));
const lotes=S.GL.map((l,i)=>{const [c,t]=bSt(l[0]),loc={};l.forEach(b=>loc[onde(b)]=(loc[onde(b)]||0)+1);
return `<tr><td><b>${nomeL(l[0])}</b><td>${l.length}<td>${Object.entries(loc).map(([k,v])=>`${k} (${v})`).join('<br>')}<td><span class="tag ${c}">${t}</span>${lider1?`<td><button onclick="aSaldo(${i},true)">Tem saldo</button> <button onclick="aSaldo(${i},false)">Sem saldo</button>`:''}</tr>`}).join('');
const pr=presos();
A.innerHTML=head()+`<nav>${p==='lider'?`<button onclick="go('resumo')">Voltar</button>`:p==='farinha'?`<button onclick="go('farinha')">Silos e moegas</button>`:''}<button onclick="R()">Atualizar</button><button onclick="sair()">Sair</button></nav><main><h2>Controle de lote de farinha</h2>
${p==='almox'?`<div class=f><label>Andar da rua ${r}<select onchange="S.af2.andar=+this.value">${[1,2,3].map(a=>`<option value=${a} ${F.andar===a?'selected':''}>${AND[a]} (${6-pilha(r,a).length} livres)</option>`).join('')}</select></label><label>Moinho<select onchange="S.af2.moinho=this.value">${D.moinhos.map(m=>`<option ${F.moinho===m?'selected':''}>${esc(m)}</option>`).join('')}</select></label><label>Lote<input id=alote value="${esc(F.lote)}" oninput="S.af2.lote=this.value" autocomplete=off></label><button class=big onclick=aEntra()>Armazenar bag</button></div>`:''}
<div class=ruas>${ruas}</div><div class=sentido><span>Fundo</span><span>Frente (saída)</span></div><div class=drive>${drive}</div>
${pr.length?`<div class=balao><b>Bags com outro lote na frente:</b>${[...new Set(pr.map(b=>`<div>${onde(b)}: ${nomeL(b)}</div>`))].join('')}</div>`:''}
<h3>Lotes armazenados</h3><div class=wrap><table><tr><th>Moinho e lote<th>Bags<th>Onde está<th>Saldo${lider1?'<th>Informar':''}</tr>${lotes||'<tr><td colspan=5>Nenhum bag armazenado.</tr>'}</table></div>
${p==='lider'?`<h3>Bags usados no ${esc(S.turno)}</h3><label>Dia<input type=date value="${S.acd||''}" onchange="S.acd=this.value;R()"></label><p><b>${S.AC.length}</b> bags</p><div class=wrap><table><tr><th>Hora<th>Moinho e lote<th>Posição</tr>${S.AC.map(b=>`<tr><td>${hm(b.saida_em)}<td>${nomeL(b)}<td>${onde(b)}</tr>`).join('')}</table></div>`:''}</main>`}
V.lotes=async()=>{if(!['almox','farinha','lider'].includes(S.perfil))return go(home0());S.AL=await rpc('alm_estado');if(S.perfil==='lider')S.AC=await rpc('alm_consumo',{p_data:S.acd||null});drawLotes()};
async function aEntra(){const F=S.af2,r=S.rua,l=pilha(r,F.andar),f=l[l.length-1],lote=F.lote.trim().toUpperCase();if(!lote)return alert('Informe o lote.');
if(!confirm(`Armazenar ${F.moinho} ${lote} na rua ${r}, ${AND[F.andar].toLowerCase()}?${f&&(f.lote!==lote||f.moinho!==F.moinho)?`\n\nAtenção: vai ficar na frente do lote ${f.moinho} ${f.lote}.`:''}`))return;
await rpc('alm_entrar',{p_rua:r,p_andar:F.andar,p_moinho:F.moinho,p_lote:lote});R()}
async function aRetira(id){if(confirm('Confirmar a retirada deste bag?')){try{await rpc('alm_sair',{p_id:id})}finally{R()}}}
async function aApaga(id){if(confirm('Excluir este cadastro? Use somente se foi lançado errado.')){await rpc('alm_sair',{p_id:id,p_excluir:true});R()}}
async function aSaldo(i,ok){const b=S.GL[i][0];if(confirm(`${b.moinho} ${b.lote}: ${ok?'TEM':'NÃO tem'} saldo sistêmico?`)){await rpc('alm_saldo',{p_moinho:b.moinho,p_lote:b.lote,p_saldo:ok});R()}}
setInterval(()=>{if(S.v==='lotes'&&S.token&&!document.hidden&&!/INPUT|SELECT/.test(document.activeElement.tagName))R()},20000);
if(S.v==='lotes')R();
