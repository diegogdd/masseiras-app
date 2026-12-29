// Página Impressões: etiqueta de identificação de pallets. Carregado só em /impressoes, antes do app.js.
// Usa S, A, rpc, rpcQ, esc, head, sair do app.js só na hora de executar.
(function(){
const pad=(n,l)=>String(n).padStart(l,'0');
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2)};
// Data de fabricação padrão: no 3º turno, a partir das 21:00 já conta como o dia seguinte; até 06:30 da madrugada segue o dia corrente (mesmo dia de produção)
function dataFab(){const d=new Date(),m=d.getHours()*60+d.getMinutes();if(typeof S!=='undefined'&&S&&S.turno==='3º turno'&&m>=21*60)d.setDate(d.getDate()+1);return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2)}
const fmt=i=>{if(!i)return'';const [y,m,d]=i.split('-');return d+'/'+m+'/'+y.slice(2)};
// Validade = fabricação + N dias (ex.: PF0005: 31/10/26 + 90 = 29/01/27; SP0118: 16/09/26 + 180 = 15/03/27)
const DIAS={PF0005:90,SP0118:180}; // validade padrão (dias) por código; os demais começam com 90
function validade(i,dias){if(!i)return'';const [y,m,d]=i.split('-').map(Number),a=new Date(y,m-1,d+dias);return a.getFullYear()+'-'+pad(a.getMonth()+1,2)+'-'+pad(a.getDate(),2)}
const POR_FOLHA=18; // cartões por folha da ficha de testes (3 colunas x 6 linhas)
const F={pal:true,fic:true,man:false,prod:null,qtd:150,fab:hoje(),dias:90,ordem:'',ini:1,fim:1,desc:'',lastro:10,alt:15};
let PR=[];
const cur=()=>PR.find(p=>String(p.id)===String(F.prod));
const dk=p=>'imp_'+(p.codigo||p.id);
function carrega(p){let d={};try{d=JSON.parse(localStorage.getItem(dk(p))||'{}')}catch(e){}F.desc=d.desc!=null?d.desc:p.nome;F.lastro=10;F.alt=15;F.dias=d.dias!=null&&d.dias!==''?d.dias:(DIAS[p.codigo]||90)}
function guarda(){const p=cur();if(!p)return;try{localStorage.setItem(dk(p),JSON.stringify({desc:F.desc,dias:F.dias}))}catch(e){}}
const tam=(t,max,larg)=>Math.min(max,larg/(Math.max(t.length,1)*.5)).toFixed(1)+'mm';
const PALLET='<svg viewBox="0 0 60 50" fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round"><rect x="6" y="4" width="22" height="12"/><rect x="28" y="4" width="22" height="12"/><rect x="6" y="16" width="22" height="12"/><rect x="28" y="16" width="22" height="12"/><path d="M6 4l8-3h22l14 3M50 4l6-3v24l-6 3"/><rect x="2" y="32" width="56" height="5" fill="#000"/><rect x="5" y="37" width="8" height="7"/><rect x="26" y="37" width="8" height="7"/><rect x="47" y="37" width="8" height="7"/></svg>';
function etq(n){const p=cur(),cod=p.codigo||'',lt=String(F.ordem),sb=pad(n,2),tn=parseInt(S.turno)||0,tot=(Number(F.lastro)||0)*(Number(F.alt)||0),bc=t=>`<div class=bcw><svg class=bc data-v="${esc(t)}" preserveAspectRatio="none"></svg></div>`;
return `<div class=etq>
<div class="cl v"><div class=cp>Validade</div><div class=cv><span class=dt>${fmt(validade(F.fab,Number(F.dias)||0))}</span></div></div>
<div class="cl q"><div class=cp>Quantidade</div><div class=cv>${bc(String(F.qtd))}<span class=big style="font-size:30mm">${esc(F.qtd)}</span></div></div>
<div class="cl fb"><div class=cp>Fabricação</div><div class=cv><span class=dt>${fmt(F.fab)}</span></div></div>
<div class="cl cd"><div class=cp>Código</div><div class=cv><span class=big style="font-size:${tam(cod,30,112)}">${esc(cod)}</span>${bc(cod)}</div></div>
<div class="cl sl"><div class=cp>Sublotes</div><div class=cv><span class=big style="font-size:48mm">${esc(sb)}</span></div></div>
<div class="cl lt"><div class=cp>Lote</div><div class=cv><span class=big style="font-size:${tam(lt,17,112)}">${esc(lt)}</span>${bc(lt)}</div></div>
<div class="cl tu"><div class=cp>Turno</div><div class=cv>${[1,2,3].map(t=>`<div class=tl>${t}<i>${t===tn?'X':''}</i></div>`).join('')}</div></div>
<div class="cl pl"><div class=cp>Paletização</div><div class=cv><div class=tx>Qtd por lastro: ${esc(F.lastro)}<br>Altura: ${esc(F.alt)}<br>Total: ${tot?tot:''}</div>${PALLET}</div></div>
<div class="cl ds"><div class=cp>Descrição</div><div class=cv>${esc(F.desc)}</div></div>
<div class="cl rs"><div class=cp>Responsável</div><div class=cv></div></div>
<div class="cl hr"><div class=cp>Horário</div><div class=cv></div></div>
<div class="cl pp"><div class=cp>Peso palete</div><div class=cv>KG</div></div>
</div>`}
function barras(el){el.querySelectorAll('svg.bc').forEach(s=>{try{JsBarcode(s,s.dataset.v,{format:'CODE128',displayValue:false,margin:0,width:2,height:60});
  const w=s.getAttribute('width'),h=s.getAttribute('height');if(!s.getAttribute('viewBox')&&w&&h)s.setAttribute('viewBox','0 0 '+parseFloat(w)+' '+parseFloat(h));s.removeAttribute('width');s.removeAttribute('height');s.setAttribute('preserveAspectRatio','none')}catch(e){}})}

// Ficha de testes: um cartão por lote/sublote, 18 por folha A4 retrato; a última folha é completada com a sequência seguinte
function fichaCard(n){const p=cur(),cod=p.codigo||'',tn=parseInt(S.turno)||0;
const pt=cod+(p.nome?' - '+p.nome:'');
return `<div class=tc><div class=tr>Produto:<b style="font-size:${tam(pt,3.6,42)}">${esc(pt)}</b></div>
<div class="tr sm"><span style="flex:1">Lote:</span><span style="flex:1;border-left:.2mm solid #000;padding-left:11mm">SubLote:</span></div>
<div class="tr lt"><div class=ln>${esc(F.ordem)}</div><div><div class=tt><span>Teste 1</span><span> :</span></div></div><div><div class=tt><span>Teste 2</span><span> :</span></div></div></div>
<div class=tr>Fabricação:<b>${fmt(F.fab)}</b></div>
<div class=tr>Turno:<b>${tn?tn+'º':''}</b></div>
<div class=tr>Pallet:<b>${pad(n,2)}</b></div>
<div class="tr ms">Mescla:<span class=moi-ficha><i data-n="Realta">R</i><i data-n="Coopavel">C</i><i data-n="Bunge">B</i><i data-n="Frisia">F</i><i data-n="Roseflor">RO</i></span></div></div>`}
function folhaFicha(ini){let h='';for(let i=0;i<POR_FOLHA;i++)h+=fichaCard(ini+i);return '<div class="pg fi"><div class=ft>'+h+'</div></div>'}
function fichas(ini,fim){let o='';for(let k=ini;k<=fim;k+=POR_FOLHA)o+=folhaFicha(k);return o}
const ANT={'1º turno':'3º turno','2º turno':'1º turno','3º turno':'2º turno'};
// Próximo lote vem dos registros da transpaleteira (mesma conta da tela de pallets); lote inicial e final já começam nele
function lote0(){const p=cur();if(!p||!S.PL||typeof pNx!=='function')return;const n=Number(pNx(p.id));if(n>0){F.ini=n;F.fim=n}}
function info(){const p=cur(),L=(S.PL&&S.PL.lista)||[],t=ANT[S.turno];if(!p||!t)return'';
  const meus=L.filter(x=>p.codigo&&x.codigo?x.codigo===p.codigo:x.produto===p.nome),lt=x=>Number(x.lote)||0,a=meus.filter(x=>x.turno===t).map(lt),dia=meus.map(lt),ud=dia.length?Math.max(...dia):0;
  const txt=a.length?`Último lote apontado no <b>${t}</b>: <b>${Math.max(...a)}</b>`:`Nenhum lote apontado no <b>${t}</b> para este produto neste dia`;
  return txt+(ud&&(!a.length||ud>Math.max(...a))?` · último apontado no dia: <b>${ud}</b>`:'')}
function previa(){const w=document.getElementById('pw');if(!w||!cur())return;
  const n=Math.max(1,parseInt(F.ini)||1);w.innerHTML=etq(n);barras(w);
  const e=w.firstElementChild,k=Math.min(1,w.clientWidth/e.offsetWidth);e.style.transform='scale('+k+')';w.style.height=(e.offsetHeight*k)+'px';
  const pf=document.getElementById('pf');if(pf){pf.innerHTML=folhaFicha(n);const g=pf.firstElementChild.firstElementChild,k=Math.min(1,pf.clientWidth/g.offsetWidth);g.style.transformOrigin='0 0';g.style.transform='scale('+k+')';pf.style.height=(g.offsetHeight*k)+'px'}
  const ul=document.getElementById('ul');if(ul)ul.innerHTML=info();const lt=document.getElementById('lt'),v=document.getElementById('vl'),tt=document.getElementById('tt');
  const fi=Math.max(n,parseInt(F.fim)||n);if(lt)lt.innerHTML=F.ordem?`Lote impresso: <b>${esc(F.ordem)}</b> · Sublotes: <b>${pad(n,2)}${fi>n?' a '+pad(fi,2):''}</b>`:'Informe o nº da ordem (é o lote impresso na etiqueta).';
  if(v)v.innerHTML=`Validade: <b>${fmt(validade(F.fab,Number(F.dias)||0))}</b>`;if(tt)tt.value=(Number(F.lastro)||0)*(Number(F.alt)||0)||''}
function set(k,v){F[k]=v;if(k==='fab')F.fabMan=true;if(k==='ini'||k==='fim')F.man=true;if(['desc','dias'].includes(k))guarda();previa()}
async function troca(id){F.prod=id;F.man=false;carrega(cur());const L=await rpcQ('pallet_estado_v2');if(L)S.PL=L;lote0();const g=x=>document.getElementById(x);g('li').value=F.ini;g('lf').value=F.fim;g('ds').value=F.desc;g('la').value=F.lastro;g('al').value=F.alt;g('me').value=F.dias;previa()}
function imprimir(){const p=cur(),ini=parseInt(F.ini),fim=parseInt(F.fim),er=document.getElementById('er');er.textContent='';
  if(!F.fabMan){F.fab=dataFab();const fa=document.getElementById('fa');if(fa)fa.value=F.fab}
  if(!p)return er.textContent='Escolha o produto.';
  if(!p.codigo)return er.textContent='Este produto ainda não tem código cadastrado (Administrador > Produtos e códigos).';
  if(!String(F.ordem).trim())return er.textContent='Informe o número da ordem.';
  if(!(Number(F.qtd)>0))return er.textContent='Informe a quantidade.';
  if(!F.fab)return er.textContent='Informe a data de fabricação.';
  if(!(ini>=1)||!(fim>=ini))return er.textContent='Informe o lote inicial e o lote final (o final não pode ser menor que o inicial).';
  if(fim-ini+1>500)return er.textContent='Máximo de 500 etiquetas por impressão.';
  if(!F.pal&&!F.fic)return er.textContent='Marque pelo menos uma opção: Identificação de pallet ou Ficha de testes.';
  const f=document.getElementById('folhas');f.innerHTML='';
  if(F.pal)for(let n=ini;n<=fim;n++)f.insertAdjacentHTML('beforeend','<div class=pg>'+etq(n)+'</div>');
  if(F.fic)f.insertAdjacentHTML('beforeend',fichas(ini,fim));
  barras(f);
  setTimeout(()=>window.print(),150)}
function draw(){const P=PR;
A.innerHTML=head()+`<nav><button onclick="location.href='/'">Menu</button><button onclick="sair()">Sair</button></nav><main class=imp><h2>Impressões</h2>
<h3 class=sec style="margin-top:6px">O que imprimir</h3>
<div class=opc><label><input type=checkbox ${F.pal?'checked':''} onchange="IMPRESSOES.opt('pal',this.checked)">Identificação de pallet</label>
<label><input type=checkbox ${F.fic?'checked':''} onchange="IMPRESSOES.opt('fic',this.checked)">Ficha de testes</label></div>
<h3 class=sec style="margin-top:6px">Identificação de pallet</h3>
<div class=f><label>Produto<select id=pr onchange="IMPRESSOES.troca(this.value)">${P.map(p=>`<option value="${p.id}" ${String(p.id)===String(F.prod)?'selected':''}>${esc((p.codigo?p.codigo+' - ':'')+p.nome)}</option>`).join('')}</select></label>
<label>Quantidade<input id=qt type=number min=1 inputmode=numeric value="${esc(F.qtd)}" oninput="IMPRESSOES.set('qtd',this.value)"></label>
<label>Data de fabricação<input id=fa type=date value="${F.fab}" oninput="IMPRESSOES.set('fab',this.value)"></label>
<label>Nº da ordem<input id=or inputmode=numeric value="${esc(F.ordem)}" oninput="IMPRESSOES.set('ordem',this.value.trim())"></label></div>
<div class=f><label>Lote inicial<input id=li type=number min=1 inputmode=numeric value="${esc(F.ini)}" oninput="IMPRESSOES.set('ini',this.value)"></label>
<label>Lote final<input id=lf type=number min=1 inputmode=numeric value="${esc(F.fim)}" oninput="IMPRESSOES.set('fim',this.value)"></label></div>
<p class=hint id=ul></p><p class=hint id=lt></p><p class=hint id=vl></p>
<h3 class=sec>Dados da etiqueta <small style="font-weight:400;color:var(--mut)">(descrição e validade ficam salvas por produto neste aparelho; o lastro volta sempre para 10 × 15 = 150)</small></h3>
<div class=f><label>Descrição<textarea id=ds oninput="IMPRESSOES.set('desc',this.value)">${esc(F.desc)}</textarea></label></div>
<div class=f><label>Qtd por lastro<input id=la type=number min=0 inputmode=numeric value="${esc(F.lastro)}" oninput="IMPRESSOES.set('lastro',this.value)"></label>
<label>Altura (lastros)<input id=al type=number min=0 inputmode=numeric value="${esc(F.alt)}" oninput="IMPRESSOES.set('alt',this.value)"></label>
<label>Total por pallet<input id=tt readonly tabindex=-1></label>
<label>Validade (dias)<input id=me type=number min=1 inputmode=numeric value="${esc(F.dias)}" oninput="IMPRESSOES.set('dias',this.value)"></label></div>
<div class=acoes><button class=big onclick="IMPRESSOES.imprimir()">Imprimir</button><span class=er id=er></span></div>
<h3 class=sec>Prévia <small style="font-weight:400;color:var(--mut)">(primeira etiqueta)</small></h3><div class=pw id=pw></div>
<h3 class=sec>Prévia da ficha de testes <small style="font-weight:400;color:var(--mut)">(primeira folha)</small></h3><div class=pw id=pf></div></main>`;
previa()}
// Atualiza sozinho (10 s): se o operador não mexeu no lote inicial/final, acompanha o próximo lote da transpaleteira
async function refresca(){if(document.hidden||!document.getElementById('pw'))return;const L=await rpcQ('pallet_estado_v2');if(!L)return;S.PL=L;
  if(!F.man&&cur()){lote0();const a=document.getElementById('li'),b=document.getElementById('lf');if(a&&document.activeElement!==a)a.value=F.ini;if(b&&document.activeElement!==b)b.value=F.fim}previa()}
setInterval(refresca,10000);
window.addEventListener('resize',()=>{if(document.getElementById('pw'))previa()});
function opt(k,v){F[k]=v}
window.IMPRESSOES={set,opt,troca,imprimir,async load(){const L=(await rpcQ('pallet_estado_v2'))||await rpc('pallet_estado');S.PL=L;PR=((L&&L.produtos)||[]).slice();if(!PR.length){A.innerHTML=head()+`<nav><button onclick="location.href='/'">Menu</button><button onclick="sair()">Sair</button></nav><main><h2>Impressões</h2><p>Nenhum produto cadastrado.</p></main>`;return}
  if(!cur()){F.prod=PR[0].id;carrega(PR[0])}lote0();F.fab=dataFab();draw()}};
})();
