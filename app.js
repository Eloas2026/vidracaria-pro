if("serviceWorker" in navigator){navigator.serviceWorker.register("./sw.js").catch(()=>{});}
let deferredPrompt;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;const b=document.getElementById("btn-instalar");b.style.display="block";b.onclick=()=>{deferredPrompt.prompt();b.style.display="none";};});

const num=v=>(v||"").replace(/\D/g,"");
const toFloat=v=>parseFloat((v||"0").replace(/\./g,"").replace(",","."))||0;
const toMoeda=n=>Number(n||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});

function mascaraMoeda(el){el.value=toMoeda((parseInt(num(el.value)||"0",10))/100);}
function mascaraMedida(el){el.value=((parseInt(num(el.value)||"0",10))/100).toFixed(2).replace(".",",");}
function mascaraTel(el){let d=num(el.value).slice(0,11);el.value=d.length>10?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:d.length>6?`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`:d.length>2?`(${d.slice(0,2)}) ${d.slice(2)}`:d;}
function mascaraDoc(el){let d=num(el.value).slice(0,14);el.value=d.length<=11?d.replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2"):d.replace(/^(\d{2})(\d)/,"$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/,"$1.$2.$3").replace(/\.(\d{3})(\d)/,".$1/$2").replace(/(\d{4})(\d)/,"$1-$2");}

let db=JSON.parse(localStorage.getItem("eloas_vidracaria_pwa")||"null")||{
  empresa:{nome:"Eloa's Vidracaria & Serralheria Pro",slogan:"Orcamentos Sob Medida (m2)",pix:""},
  clientes:[{id:1,nome:"Cliente Balcao / Rapido",doc:"",tel:"",end:""}],
  materiais:[
    {id:1,desc:"Vidro Temperado Incolor 8mm",un:"m2",preco:260},
    {id:2,desc:"Vidro Temperado Incolor 10mm",un:"m2",preco:320},
    {id:3,desc:"Espelho Cristal Prata 4mm",un:"m2",preco:240},
    {id:4,desc:"Kit Box Padrao Branco/Preto",un:"Kit",preco:165}
  ],
  orcamentos:[]
};
let itens=[];

function salvarDB(){localStorage.setItem("eloas_vidracaria_pwa",JSON.stringify(db));render();}
function trocarAba(id,btn){document.querySelectorAll(".aba").forEach(a=>a.classList.remove("ativa"));document.querySelectorAll(".nav-btn").forEach(b=>b.classList.remove("ativo"));document.getElementById("aba-"+id).classList.add("ativa");btn.classList.add("ativo");}

function render(){
  document.getElementById("hdr-empresa").innerText=db.empresa.nome;
  document.getElementById("hdr-slogan").innerText=db.empresa.slogan;
  document.getElementById("emp-nome").value=db.empresa.nome;
  document.getElementById("emp-slogan").value=db.empresa.slogan;
  document.getElementById("emp-pix").value=db.empresa.pix;
  document.getElementById("orc-cliente").innerHTML=db.clientes.map(c=>`<option value="${c.id}">${c.nome} ${c.tel?'('+c.tel+')':''}</option>`).join("");
  document.getElementById("calc-material").innerHTML=db.materiais.map(m=>`<option value="${m.id}">${m.desc} [${m.un}]</option>`).join("");
  aoSelecionarMaterial();
  document.getElementById("lista-clientes").innerHTML=db.clientes.map(c=>`<div class="item-lista"><div><strong>${c.nome}</strong><small>${c.tel||'Sem tel'} ${c.end}</small></div>${c.id>1?`<button class="btn-vermelho" style="padding:5px 9px;border:none;border-radius:6px;color:#fff;" onclick="db.clientes=db.clientes.filter(x=>x.id!==${c.id});salvarDB()">X</button>`:''}</div>`).join("");
  document.getElementById("lista-materiais").innerHTML=db.materiais.map(m=>`<div class="item-lista"><div><strong>${m.desc}</strong><small>${m.un} - R$ ${toMoeda(m.preco)}</small></div><button class="btn-vermelho" style="padding:5px 9px;border:none;border-radius:6px;color:#fff;" onclick="db.materiais=db.materiais.filter(x=>x.id!==${m.id});salvarDB()">X</button></div>`).join("");
  document.getElementById("lista-pedidos").innerHTML=db.orcamentos.length?db.orcamentos.map(o=>`<div class="item-lista"><div><strong>#${String(o.id).padStart(4,'0')} - ${o.cli} (${o.status})</strong><small>Prazo: ${o.prazo} | Total: R$ ${toMoeda(o.total)}</small></div><button class="btn-vermelho" style="padding:5px 9px;border:none;border-radius:6px;color:#fff;" onclick="db.orcamentos=db.orcamentos.filter(x=>x.id!==${o.id});salvarDB()">X</button></div>`).join(""):"Nenhum pedido salvo.";
  renderItens();
}

function aoSelecionarMaterial(){const m=db.materiais.find(x=>x.id===parseInt(document.getElementById("calc-material").value,10));if(m){document.getElementById("calc-unit").value=toMoeda(m.preco);atualizarPreview();}}

function calcAtual(){
  const m=db.materiais.find(x=>x.id===parseInt(document.getElementById("calc-material").value,10))||{desc:"Item",un:"m2"};
  const l=toFloat(document.getElementById("calc-larg").value),a=toFloat(document.getElementById("calc-alt").value),q=Math.max(1,parseInt(document.getElementById("calc-qtd").value||"1",10)),u=toFloat(document.getElementById("calc-unit").value);
  let area=0,sub=0;
  if(m.un==="m2"){area=l*a*q;sub=area*u;}else if(m.un==="Metro Linear"){area=l*q;sub=area*u;}else{sub=q*u;}
  return {desc:m.desc,un:m.un,l,a,q,area,u,sub};
}

function atualizarPreview(){const it=calcAtual();document.getElementById("calc-preview").innerText=it.un==="m2"?`${it.area.toFixed(2).replace('.',',')} m2 | R$ ${toMoeda(it.sub)}`:`Subtotal: R$ ${toMoeda(it.sub)}`;}
function adicionarItem(){const it=calcAtual();if(it.sub<=0){alert("Informe medidas e valor.");return;}itens.push(it);renderItens();}
function renderItens(){let tot=0;document.getElementById("lista-itens").innerHTML=itens.map((it,i)=>{tot+=it.sub;return `<div class="item-lista"><div><strong>${it.desc}</strong><small>${it.l>0?it.l.toFixed(2)+'x'+it.a.toFixed(2)+'m':it.q+'x'} - R$ ${toMoeda(it.sub)}</small></div><button class="btn-vermelho" style="padding:4px 8px;border:none;border-radius:6px;color:#fff;" onclick="itens.splice(${i},1);renderItens()">X</button></div>`;}).join("");document.getElementById("orc-total").innerText=`TOTAL: R$ ${toMoeda(tot)}`;return tot;}

function salvarOrcamento(){if(!itens.length){alert("Adicione itens.");return;}const c=db.clientes.find(x=>x.id===parseInt(document.getElementById("orc-cliente").value,10))||{nome:"Cliente"};const tot=itens.reduce((s,i)=>s+i.sub,0);db.orcamentos.unshift({id:db.orcamentos.length?Math.max(...db.orcamentos.map(x=>x.id))+1:1,cli:c.nome,prazo:document.getElementById("orc-prazo").value,status:document.getElementById("orc-status").value,total:tot});salvarDB();alert("Pedido salvo!");}

function enviarWhatsApp(){
  if(!itens.length){alert("Adicione itens primeiro.");return;}
  const c=db.clientes.find(x=>x.id===parseInt(document.getElementById("orc-cliente").value,10))||{nome:"Cliente",tel:""};
  let tot=0;const linhas=itens.map(it=>{tot+=it.sub;return `- ${it.desc}: R$ ${toMoeda(it.sub)}`;}).join("\n");
  const msg=`Ola *${c.nome}*! Orcamento *${db.empresa.nome}*:\n${linhas}\nPrazo: ${document.getElementById("orc-prazo").value}\n*TOTAL: R$ ${toMoeda(tot)}*`+(db.empresa.pix?`\nPIX: ${db.empresa.pix}`:"");
  let f=num(c.tel);if(f&&!f.startsWith("55"))f="55"+f;
  const base="https://api.whatsapp.com/send?";
  window.open(f.length>=12?`${base}phone=${f}&text=${encodeURIComponent(msg)}`:`${base}text=${encodeURIComponent(msg)}`,"_blank");
}

function limparOrcamento(){itens=[];renderItens();}
function salvarCliente(){const n=document.getElementById("cli-nome").value.trim();if(!n)return;db.clientes.push({id:Date.now(),nome:n,doc:document.getElementById("cli-doc").value,tel:document.getElementById("cli-tel").value,end:document.getElementById("cli-end").value});document.getElementById("cli-nome").value="";salvarDB();alert("Cliente salvo!");}
function salvarMaterial(){const d=document.getElementById("mat-desc").value.trim(),p=toFloat(document.getElementById("mat-preco").value);if(!d||p<=0)return;db.materiais.push({id:Date.now(),desc:d,un:document.getElementById("mat-un").value,preco:p});document.getElementById("mat-desc").value="";salvarDB();alert("Material salvo!");}
function salvarEmpresa(){db.empresa.nome=document.getElementById("emp-nome").value.trim()||db.empresa.nome;db.empresa.slogan=document.getElementById("emp-slogan").value;db.empresa.pix=document.getElementById("emp-pix").value;salvarDB();alert("Salvo!");}
render();