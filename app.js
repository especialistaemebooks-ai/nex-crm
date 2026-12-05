{
const C=window.CRM_CONFIG||{},APP=C.APP_NAME||"Nex CRM";
const DEMO=!(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase);
const KEYS=["novo","conversa","agendado","proposta","fechou","perdido"];
const COR=["#7c8a84","#2f6fdb","#d98a00","#8a4fd1","#00a862","#c62828"];
const OR_BASE=["Facebook / Instagram","Google","Indicação","WhatsApp direto","Site","Outro"];
/* ---------- Tipos de negócio: cada um traz etapas, campos e mensagens do seu jeito ---------- */
const m=(t,x)=>({t,x});
const RAMOS={
  imobiliaria:{n:"Imobiliária / corretor",g:"Imóveis e obras",
    etapas:["Novo contato","Em conversa","Visita marcada","Proposta","Vendeu / alugou","Perdido"],
    int:"Imóvel que procura",intPh:"Ex.: casa de 2 quartos até R$ 350 mil",val:"Valor do imóvel (R$)",tags:"Ex.: quente, financiamento, FGTS",
    mot:["Achou caro","Parou de responder","Comprou com outro","Não conseguiu crédito","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo imóvel do anúncio. Quer que eu te mande fotos e o valor?"),
      m("Confirmar visita","Oi {nome}! Passando para confirmar a nossa visita ao imóvel. Está tudo certo?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Ainda procura imóvel? Separei umas opções que combinam com o que você me falou."),
      m("Agradecer","Muito obrigado pela confiança, {nome}! Qualquer coisa, é só chamar aqui.")]},
  construtora:{n:"Construtora / reformas",g:"Imóveis e obras",
    etapas:["Novo contato","Em conversa","Visita técnica","Orçamento enviado","Contrato fechado","Perdido"],
    int:"Obra que quer fazer",intPh:"Ex.: construir casa de 120 m² no terreno dele",val:"Valor da obra (R$)",tags:"Ex.: tem terreno, reforma, urgente",
    mot:["Achou caro","Parou de responder","Fechou com outro","Sem dinheiro agora","Adiou a obra","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você quer fazer uma obra. Me conta um pouco: é construção ou reforma?"),
      m("Marcar visita técnica","Oi {nome}! Podemos marcar uma visita para eu ver o local e te passar um orçamento certinho. Qual dia fica bom?"),
      m("Cobrar orçamento","Oi {nome}, tudo bem? Conseguiu olhar o orçamento que mandei? Se quiser, ajusto alguma coisa."),
      m("Agradecer","Muito obrigado pela confiança, {nome}! Vamos fazer uma obra caprichada.")]},
  dentista:{n:"Dentista / clínica odontológica",g:"Saúde e beleza",
    etapas:["Novo contato","Em conversa","Avaliação marcada","Plano de tratamento","Fechou tratamento","Perdido"],
    int:"Tratamento que procura",intPh:"Ex.: implante, clareamento, aparelho",val:"Valor do tratamento (R$)",tags:"Ex.: dor, convênio, parcelar",
    mot:["Achou caro","Parou de responder","Fechou com outro dentista","Medo do tratamento","Convênio não cobre","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo nosso anúncio. Quer marcar uma avaliação?"),
      m("Confirmar consulta","Oi {nome}! Passando para confirmar a sua avaliação aqui na clínica. Está tudo certo?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Ainda quer fazer o tratamento? Temos horários livres essa semana."),
      m("Agradecer","Obrigado pela confiança, {nome}! Qualquer dúvida sobre o tratamento, é só chamar aqui.")]},
  saude:{n:"Clínica / estética / salão",g:"Saúde e beleza",
    etapas:["Novo contato","Em conversa","Horário marcado","Pacote / orçamento","Fechou","Perdido"],
    int:"Serviço que procura",intPh:"Ex.: limpeza de pele, botox, corte e escova",val:"Valor (R$)",tags:"Ex.: primeira vez, pacote, retorno",
    mot:["Achou caro","Parou de responder","Foi em outro lugar","Não tinha horário","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo nosso anúncio. Quer agendar um horário?"),
      m("Confirmar horário","Oi {nome}! Passando para confirmar o seu horário com a gente. Está tudo certo?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Abriram uns horários essa semana. Quer que eu reserve um para você?"),
      m("Agradecer","Obrigado pela visita, {nome}! Esperamos você de novo.")]},
  restaurante:{n:"Restaurante / pizzaria / delivery",g:"Comércio",
    etapas:["Novo contato","Em conversa","Cardápio enviado","Reserva / encomenda","Pediu / fechou","Perdido"],
    int:"O que quer pedir",intPh:"Ex.: 2 pizzas grandes, festa para 30 pessoas",val:"Valor do pedido (R$)",tags:"Ex.: cliente fiel, festa, delivery",
    mot:["Achou caro","Parou de responder","Pediu em outro lugar","Demora na entrega","Fora da área de entrega","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}! Quer que eu te mande o cardápio?"),
      m("Confirmar pedido","Oi {nome}! Seu pedido está confirmado. Já já sai daqui!"),
      m("Chamar de volta","Oi {nome}, tudo bem? Hoje tem promoção aqui na {empresa}. Bora pedir?"),
      m("Agradecer","Obrigado pelo pedido, {nome}! Esperamos que tenha gostado. Volte sempre!")],ext:["iFood / app de entrega"]},
  loja:{n:"Loja / comércio",g:"Comércio",
    etapas:["Novo contato","Em conversa","Orçamento enviado","Foi na loja / reservou","Comprou","Perdido"],
    int:"Produto que procura",intPh:"Ex.: sofá de 3 lugares, tênis tamanho 40",val:"Valor da compra (R$)",tags:"Ex.: quente, parcelar, entrega",
    mot:["Achou caro","Parou de responder","Comprou em outro lugar","Não tinha o produto","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo nosso anúncio. O que você está procurando?"),
      m("Mandar orçamento","Oi {nome}! Segue o valor que te falei. Posso separar para você?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Ainda tem interesse? Chegaram novidades aqui na loja."),
      m("Agradecer","Obrigado pela compra, {nome}! Qualquer coisa, é só chamar aqui.")],ext:["Passou na loja"]},
  veiculos:{n:"Loja de carros / concessionária",g:"Comércio",
    etapas:["Novo contato","Em conversa","Test-drive / visita","Proposta / financiamento","Vendeu","Perdido"],
    int:"Carro que procura",intPh:"Ex.: SUV automático até R$ 90 mil",val:"Valor do carro (R$)",tags:"Ex.: troca, financiamento, à vista",
    mot:["Achou caro","Parou de responder","Comprou em outra loja","Financiamento negado","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo carro do anúncio. Quer fotos e o valor?"),
      m("Confirmar visita","Oi {nome}! Passando para confirmar sua visita para ver o carro. Está tudo certo?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Ainda procura carro? Chegaram umas opções que combinam com você."),
      m("Agradecer","Parabéns pelo carro novo, {nome}! Qualquer coisa, é só chamar aqui.")]},
  servicos:{n:"Prestador de serviço",g:"Serviços",
    etapas:["Novo contato","Em conversa","Reunião / visita","Orçamento enviado","Fechou","Perdido"],
    int:"Serviço que precisa",intPh:"Ex.: contabilidade da empresa, conserto do carro",val:"Valor do serviço (R$)",tags:"Ex.: urgente, empresa, recorrente",
    mot:["Achou caro","Parou de responder","Fechou com outro","Não era o que precisava","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo nosso anúncio. Como posso te ajudar?"),
      m("Confirmar horário","Oi {nome}! Passando para confirmar o nosso horário. Está tudo certo?"),
      m("Cobrar orçamento","Oi {nome}, tudo bem? Conseguiu olhar o orçamento? Se tiver dúvida, é só falar."),
      m("Agradecer","Muito obrigado pela confiança, {nome}! Qualquer coisa, é só chamar aqui.")]},
  educacao:{n:"Academia / escola / curso",g:"Serviços",
    etapas:["Novo contato","Em conversa","Aula experimental","Plano / proposta","Matriculou","Perdido"],
    int:"O que quer fazer",intPh:"Ex.: musculação de manhã, curso de inglês",val:"Valor do plano (R$)",tags:"Ex.: plano anual, horário noite, criança",
    mot:["Achou caro","Parou de responder","Foi para outro lugar","Horário não deu","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Quer marcar uma aula experimental de graça?"),
      m("Confirmar aula","Oi {nome}! Passando para confirmar sua aula experimental. Está tudo certo?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Ainda pensa em começar? Essa semana tem condição especial para matrícula."),
      m("Agradecer","Seja bem-vindo(a), {nome}! Qualquer dúvida, é só chamar aqui.")]},
  outro:{n:"Outro tipo de negócio",g:"Outro",
    etapas:["Novo contato","Em conversa","Visita / agendado","Proposta","Fechou","Perdido"],
    int:"O que procura",intPh:"Ex.: o que o cliente quer comprar",val:"Valor (R$)",tags:"Ex.: quente, parcelar, urgente",
    mot:["Achou caro","Parou de responder","Comprou com outro","Não conseguiu pagar","Desistiu","Outro"],
    modelos:[m("Primeiro contato","Oi {nome}, tudo bem? Aqui é da {empresa}. Vi que você se interessou pelo nosso anúncio. Como posso te ajudar?"),
      m("Confirmar horário","Oi {nome}! Passando para confirmar o nosso horário. Está tudo certo?"),
      m("Retomar conversa","Oi {nome}, tudo bem? Ainda tem interesse? Separei umas opções que combinam com o que você procura."),
      m("Agradecer","Muito obrigado pela confiança, {nome}! Qualquer coisa, é só chamar aqui.")]}
};
const R=()=>RAMOS[cfg.ramo]||RAMOS.outro;
let OR=OR_BASE.slice(),MOT=RAMOS.outro.mot;
const ramoOpts=sel=>{const gs=[...new Set(Object.values(RAMOS).map(r=>r.g))];
  return gs.map(g=>`<optgroup label="${esc(g)}">`+Object.entries(RAMOS).filter(([,r])=>r.g===g).map(([k,r])=>`<option value="${k}"${k===sel?" selected":""}>${esc(r.n)}</option>`).join("")+`</optgroup>`).join("")};
const cfgDoRamo=k=>{const r=RAMOS[k]||RAMOS.outro;return{ramo:RAMOS[k]?k:"outro",etapas:r.etapas.slice(),equipe:[],meta:0,modelos:r.modelos.map(x=>({...x}))}};
const DEF=cfgDoRamo("outro");
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const brl=n=>"R$ "+Math.round(n||0).toLocaleString("pt-BR");
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const hoje=()=>ymd(new Date());
const fmtD=s=>s?s.split("-").reverse().slice(0,2).join("/"):"";
const fmtT=ms=>{const d=new Date(ms);return d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
const aberto=l=>l.etapa!=="fechou"&&l.etapa!=="perdido";
const uid=()=>crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)});
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
document.title=APP;document.querySelectorAll(".appNome").forEach(e=>e.textContent=APP);

/* ---------- Camada de dados: Supabase ou demonstração ---------- */
const store=DEMO?(()=>{
  let mem=ls.get("crmdemo")||{user:null,empresas:[],contatos:{}};const save=()=>ls.set("crmdemo",mem);let ouv=null;
  return{
    async user(){return mem.user},
    async entrar(email){mem.user={id:"demo",email,nome:mem.user?.nome||email.split("@")[0]};save();return{}},
    async criarConta(email,_,nome){mem.user={id:"demo",email,nome:nome||email.split("@")[0]};save();return{}},
    async esqueci(){return{msg:"No modo demonstração não há senha de verdade."}},
    async sair(){mem.user=null;save()},
    async ehAdmin(){return true},
    async empresas(){return mem.empresas.map(e=>({ativo:true,...e}))},
    async setAtiva(id,v){const e=mem.empresas.find(x=>x.id===id);if(e){e.ativo=v;save()}},
    async criarEmpresa(nome){const e={id:uid(),nome,codigo:Math.random().toString(36).slice(2,8).toUpperCase(),config:{}};mem.empresas.push(e);save();return e.id},
    async entrarEmpresa(){throw new Error("No modo demonstração não existe código de convite.")},
    async salvarEmpresa(id,nome,config){const e=mem.empresas.find(x=>x.id===id);if(e){e.nome=nome;e.config=config;save()}},
    async contatos(eid){return (mem.contatos[eid]||[]).map(x=>({...x}))},
    async salvarContato(eid,l){const a=mem.contatos[eid]=mem.contatos[eid]||[];const i=a.findIndex(x=>x.id===l.id);if(i>=0)a[i]=l;else a.push(l);save()},
    async apagarContato(eid,id){mem.contatos[eid]=(mem.contatos[eid]||[]).filter(x=>x.id!==id);save()},
    ouvir(){return()=>{}}
  }})():(()=>{
  const sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
  const err=e=>{if(e)throw new Error(traduz(e.message))};
  function traduz(m){m=String(m||"");if(/Invalid login/i.test(m))return"E-mail ou senha errados.";if(/Email not confirmed/i.test(m))return"Confirme seu e-mail antes de entrar (veja a caixa de entrada).";
    if(/already registered/i.test(m))return"Esse e-mail já tem conta. Use Entrar.";if(/Password should be/i.test(m))return"A senha precisa ter pelo menos 6 letras ou números.";
    if(/Código não encontrado/.test(m))return"Código não encontrado. Confira com quem te convidou.";if(/fetch/i.test(m))return"Sem internet. Tente de novo.";return m}
  return{
    sb,
    async user(){const {data}=await sb.auth.getUser();const u=data&&data.user;return u?{id:u.id,email:u.email,nome:u.user_metadata?.nome||u.email.split("@")[0]}:null},
    async entrar(email,senha){const {error}=await sb.auth.signInWithPassword({email,password:senha});err(error);return{}},
    async criarConta(email,senha,nome){const {data,error}=await sb.auth.signUp({email,password:senha,options:{data:{nome}}});err(error);
      return data.session?{}:{msg:"Conta criada! Enviamos um e-mail de confirmação. Clique no link e depois entre aqui."}},
    async esqueci(email){const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});err(error);return{msg:"Se esse e-mail tiver conta, chega um link para criar senha nova."}},
    async sair(){await sb.auth.signOut()},
    async ehAdmin(){const u=await this.user();if(!u)return false;const {data}=await sb.from("admins").select("user_id").eq("user_id",u.id).maybeSingle();return!!data},
    async empresas(){const {data,error}=await sb.from("empresas").select("id,nome,codigo,config,ativo,criado_em").order("nome");err(error);return data||[]},
    async setAtiva(id,v){const {error}=await sb.rpc("liberar_empresa",{p_id:id,p_ativo:v});err(error)},
    async criarEmpresa(nome,meu){const {data,error}=await sb.rpc("criar_empresa",{p_nome:nome,p_meu_nome:meu});err(error);return data},
    async entrarEmpresa(cod,meu){const {data,error}=await sb.rpc("entrar_empresa",{p_codigo:cod,p_meu_nome:meu});err(error);return data},
    async salvarEmpresa(id,nome,config){const {error}=await sb.from("empresas").update({nome,config}).eq("id",id);err(error)},
    async contatos(eid){const {data,error}=await sb.from("contatos").select("id,dados").eq("empresa_id",eid);err(error);return (data||[]).map(r=>({...r.dados,id:r.id}))},
    async salvarContato(eid,l){const {id,...d}=l;const {error}=await sb.from("contatos").upsert({id,empresa_id:eid,dados:d,atualizado:new Date().toISOString()});err(error)},
    async apagarContato(eid,id){const {error}=await sb.from("contatos").delete().eq("id",id);err(error)},
    ouvir(eid,cb){const ch=sb.channel("c-"+eid).on("postgres_changes",{event:"*",schema:"public",table:"contatos",filter:"empresa_id=eq."+eid},cb).subscribe();return()=>sb.removeChannel(ch)}
  }})();

/* ---------- Estado ---------- */
let eu=null,admin=false,empresas=[],emp=null,cfg=JSON.parse(JSON.stringify(DEF)),leads=[],parar=()=>{};
let editId=null,delId=null,motId=null,dragId=null,modoCriar=false;
const etN=k=>cfg.etapas[KEYS.indexOf(k)]||k;
const tela=n=>["telaLogin","telaEmpresa","telaApp","telaBloq"].forEach(t=>$(t).hidden=t!==n);
function aviso(t){const a=$("aviso");a.textContent=t||"";a.style.display=t?"block":"none"}
function msg(id,t,erro){const m=$(id);m.hidden=!t;m.textContent=t||"";m.classList.toggle("err",!!erro)}
function waNum(t){let d=String(t||"").replace(/\D/g,"");if(d.length<10)return"";if(d.length<=11)d="55"+d;return d}
function waLink(t,m){const n=waNum(t);return n?"https://wa.me/"+n+(m?"?text="+encodeURIComponent(m):""):""}
const opts=(arr,sel)=>arr.map(o=>`<option${o===sel?" selected":""}>${esc(o)}</option>`).join("");
function lerCfg(c){c=c||{};const base=cfgDoRamo(c.ramo);return{ramo:base.ramo,etapas:Array.isArray(c.etapas)&&c.etapas.length===6?c.etapas.map(String):base.etapas,equipe:Array.isArray(c.equipe)?c.equipe.map(String):[],meta:+c.meta||0,
  modelos:Array.isArray(c.modelos)&&c.modelos.length?c.modelos.map(m=>({t:String(m.t||""),x:String(m.x||"")})):base.modelos}}
/* aplica o tipo de negócio na tela: campos, exemplos, origens e motivos */
function aplicarRamo(){const r=R();OR=OR_BASE.slice(0,-1).concat(r.ext||[],["Outro"]);MOT=r.mot;
  $("cIntL").firstChild.textContent=r.int;$("cInt").placeholder=r.intPh;$("cValL").firstChild.textContent=r.val;$("cTags").placeholder=r.tags;
  $("ramoTxt").textContent=r.n}

/* ---------- Login ---------- */
function modoLogin(criar){modoCriar=criar;$("lTit").textContent=criar?"Criar conta":"Entrar";$("lBtn").textContent=criar?"Criar conta":"Entrar";
  $("lNomeL").hidden=!criar;$("lTroca").textContent=criar?"Já tem conta? Entrar":"Não tem conta? Criar conta";$("lSenha").autocomplete=criar?"new-password":"current-password";msg("lMsg","")}
$("lTroca").onclick=()=>modoLogin(!modoCriar);
$("lEsq").onclick=async()=>{const e=$("lEmail").value.trim();if(!e)return msg("lMsg","Digite seu e-mail acima e toque de novo em Esqueci a senha.",true);
  try{const r=await store.esqueci(e);msg("lMsg",r.msg)}catch(x){msg("lMsg",x.message,true)}};
$("fLogin").addEventListener("submit",async e=>{e.preventDefault();const em=$("lEmail").value.trim(),pw=$("lSenha").value;
  if(!DEMO&&pw.length<6)return msg("lMsg","A senha precisa ter pelo menos 6 caracteres.",true);
  $("lBtn").disabled=true;msg("lMsg",modoCriar?"Criando conta...":"Entrando...");
  try{const r=modoCriar?await store.criarConta(em,pw,$("lNome").value.trim()):await store.entrar(em,pw);if(r.msg){msg("lMsg",r.msg);modoLogin(false)}else await iniciar()}
  catch(x){msg("lMsg",x.message,true)}finally{$("lBtn").disabled=false}});

/* ---------- Empresa ---------- */
$("eCriar").onclick=async()=>{const n=$("eNome").value.trim();if(!n)return msg("eMsg","Digite o nome da empresa.",true);
  const rk=$("eRamo").value;if(!rk)return msg("eMsg","Escolha o tipo de negócio.",true);
  try{const id=await store.criarEmpresa(n,eu.nome);
    try{await store.salvarEmpresa(id,n,cfgDoRamo(rk))}catch(_){}
    ls.set("crmEmp",id);await iniciar()}catch(x){msg("eMsg",x.message,true)}};
$("eRamo").innerHTML=`<option value="">Escolha...</option>`+ramoOpts("");
$("eEntrar").onclick=async()=>{const c=$("eCod").value.trim();if(!c)return msg("eMsg","Digite o código de convite.",true);
  try{const id=await store.entrarEmpresa(c,eu.nome);ls.set("crmEmp",id);await iniciar()}catch(x){msg("eMsg",x.message,true)}};
const sair=async()=>{parar();await store.sair();eu=null;leads=[];modoLogin(false);tela("telaLogin")};
$("eSair").onclick=sair;$("sairBtn").onclick=sair;

async function iniciar(){
  try{eu=await store.user()}catch(_){eu=null}
  if(!eu){modoLogin(false);$("lDemo").hidden=!DEMO;tela("telaLogin");return}
  try{admin=await store.ehAdmin();empresas=await store.empresas()}catch(x){tela("telaApp");aviso("Não consegui carregar: "+x.message);return}
  if(!empresas.length){tela("telaEmpresa");return}
  const last=ls.get("crmEmp");abrirEmpresa(empresas.find(e=>e.id===last)||empresas[0]);
}
async function abrirEmpresa(e){
  parar();emp=e;ls.set("crmEmp",e.id);cfg=lerCfg(e.config);leads=[];
  $("admBtn").hidden=!admin;
  if(e.ativo===false&&!admin){
    $("bNome").textContent=e.nome;
    $("bWa").href="https://wa.me/"+(C.WHATS_AGENCIA||"5511995675872")+"?text="+encodeURIComponent("Oi! Quero liberar o Nex CRM da empresa "+e.nome+".");
    $("bSel").hidden=empresas.length<2;$("bSel").innerHTML=empresas.map(x=>`<option value="${esc(x.id)}"${x.id===e.id?" selected":""}>${esc(x.nome)}</option>`).join("");
    tela("telaBloq");return}
  $("selEmp").hidden=empresas.length<2;$("selEmp").innerHTML=empresas.map(x=>`<option value="${esc(x.id)}"${x.id===e.id?" selected":""}>${esc(x.nome)}</option>`).join("");
  $("quem").textContent=eu.nome+(admin?" (agência)":"");$("modoTxt").textContent=DEMO?"Modo demonstração: os dados ficam só neste aparelho.":"Conectado como "+eu.email;
  tela("telaApp");aplicarRamo();fillSelects();render();await recarregar();
  parar=store.ouvir(e.id,()=>{clearTimeout(window.__rt);window.__rt=setTimeout(recarregar,300)});
}
async function recarregar(){if(!emp)return;try{leads=await store.contatos(emp.id);aviso("")}catch(x){aviso("Não consegui ler os contatos: "+x.message)}render()}
$("bSel").addEventListener("change",()=>{const e=empresas.find(x=>x.id===$("bSel").value);if(e)abrirEmpresa(e)});
$("bSair").onclick=()=>sair();
/* ---------- Painel da agência ---------- */
function listaAdm(){
  $("admLista").innerHTML=empresas.map(x=>{const on=x.ativo!==false;return `<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card)">
    <div style="min-width:0"><b>${esc(x.nome)}</b><div class="small">${esc((RAMOS[x.config?.ramo]||RAMOS.outro).n)} · Código ${esc(x.codigo)} ·<span style="color:${on?"var(--green)":"var(--red)"};font-weight:600">${on?"Liberada":"Bloqueada"}</span></div></div>
    <button type="button" data-id="${esc(x.id)}" data-v="${on?"0":"1"}"${on?"":' class="pri"'}>${on?"Bloquear":"Liberar"}</button></div>`}).join("")||'<p class="small">Nenhuma empresa ainda.</p>'}
$("admBtn").onclick=async()=>{try{empresas=await store.empresas()}catch(_){}listaAdm();$("dlgAdm").showModal()};
$("admX").onclick=()=>$("dlgAdm").close();
$("admLista").addEventListener("click",async ev=>{const b=ev.target.closest("button[data-id]");if(!b)return;b.disabled=true;
  try{await store.setAtiva(b.dataset.id,b.dataset.v==="1");empresas=await store.empresas();const e=empresas.find(x=>x.id===emp?.id);if(e)emp.ativo=e.ativo;listaAdm()}
  catch(x){b.disabled=false;alertaAdm(x.message)}});
function alertaAdm(t){const d=document.createElement("p");d.className="small";d.style.color="var(--red)";d.textContent="Não consegui mudar: "+t;$("admLista").prepend(d)}
$("selEmp").addEventListener("change",()=>{const e=empresas.find(x=>x.id===$("selEmp").value);if(e)abrirEmpresa(e)});
window.addEventListener("focus",()=>{if(emp&&!DEMO)recarregar()});

/* ---------- Quadro ---------- */
function fillSelects(){
  $("cOrig").innerHTML=opts(OR);$("mMot").innerHTML=opts(MOT);$("cMot").innerHTML=opts(MOT);
  $("cEt").innerHTML=KEYS.map(k=>`<option value="${k}">${esc(etN(k))}</option>`).join("");
  $("cResp").innerHTML=`<option value="">Ninguém</option>`+opts(cfg.equipe);
  const fo=$("fOrig").value,fr=$("fResp").value;
  $("fOrig").innerHTML=`<option value="">Todas as origens</option>`+opts(OR,fo);
  $("fResp").innerHTML=`<option value="">Toda a equipe</option>`+opts(cfg.equipe,fr);
  $("nome").textContent=emp?emp.nome:"";
}
function render(){
  const q=$("busca").value.trim().toLowerCase(),fo=$("fOrig").value,fr=$("fResp").value,h=hoje(),mes=h.slice(0,7),now=Date.now();
  const vis=leads.filter(l=>(!fo||l.origem===fo)&&(!fr||l.resp===fr)&&(!q||[l.nome,l.tel,l.interesse,l.obs,(l.tags||[]).join(" ")].join(" ").toLowerCase().includes(q)));
  $("board").innerHTML=KEYS.map((k,ki)=>{
    const its=vis.filter(l=>l.etapa===k).sort((a,b)=>(a.proximo||"9")<(b.proximo||"9")?-1:(a.proximo||"9")>(b.proximo||"9")?1:(b.atualizado||0)-(a.atualizado||0));
    const soma=its.reduce((s,l)=>s+(+l.valor||0),0);
    return `<div class="colu" data-col="${k}" style="--c:${COR[ki]}"><header><b>${esc(etN(k))}</b><span>${its.length}${soma?" · "+brl(soma):""}</span></header>`+
    (its.length?its.map(l=>{const ab=aberto(l),late=ab&&l.proximo&&l.proximo<h,dias=Math.floor((now-(l.etapaDesde||l.atualizado||now))/864e5),w=waLink(l.tel);
      return `<article class="card" tabindex="0" draggable="true" data-id="${esc(l.id)}"><div class="t"><b>${esc(l.nome)}</b>${+l.valor?`<span class="v">${brl(l.valor)}</span>`:""}</div>`+
      (l.interesse?`<div class="i">${esc(l.interesse)}</div>`:"")+
      `<div class="m"><span class="tag">${esc(l.origem||"Outro")}</span>`+(l.resp?`<span class="tag">${esc(l.resp)}</span>`:"")+
      (l.tags||[]).map(t=>`<span class="tag lbl">${esc(t)}</span>`).join("")+
      (ab&&l.proximo?`<span class="tag${late?" late":""}">${late?"Atrasado ":"Chamar "}${esc(fmtD(l.proximo))}</span>`:"")+
      (ab&&dias>=3?`<span class="tag stuck">Parado ${dias} dias</span>`:"")+(k==="perdido"&&l.motivo?`<span class="tag">${esc(l.motivo)}</span>`:"")+`</div>`+
      `<div class="a">${w?`<a href="${w}" target="_blank" rel="noopener">WhatsApp</a>`:""}<select data-mv="${esc(l.id)}" aria-label="Mudar etapa de ${esc(l.nome)}">${KEYS.map(e=>`<option value="${e}"${e===k?" selected":""}>${esc(etN(e))}</option>`).join("")}</select></div></article>`}).join("")
    :`<div class="vazio">${k==="novo"&&!leads.length?"Nenhum contato ainda. Toque em + Novo contato.":"Arraste um cartão para cá."}</div>`)+`</div>`}).join("");
  const fechMes=leads.filter(l=>l.etapa==="fechou"&&(l.fechadoEm||"").slice(0,7)===mes),vend=fechMes.reduce((s,l)=>s+(+l.valor||0),0);
  $("kVend").textContent=brl(vend);
  $("kVendLab").textContent=cfg.meta>0?`Vendido este mês · ${Math.round(vend/cfg.meta*100)}% da meta de ${brl(cfg.meta)}`:"Vendido este mês";
  $("kNovos").textContent=leads.filter(l=>(l.criado||"").slice(0,7)===mes).length;
  $("kPrev").textContent=brl(leads.filter(aberto).reduce((s,l)=>s+(+l.valor||0),0));
  $("kFech").textContent=fechMes.length;
  const tot=leads.length,fch=leads.filter(l=>l.etapa==="fechou").length;$("kTaxa").textContent=tot?Math.round(fch/tot*100)+"%":"0%";
  const hj=leads.filter(l=>aberto(l)&&l.proximo&&l.proximo<=h).sort((a,b)=>a.proximo<b.proximo?-1:1);
  $("hojeInfo").textContent=hj.length?hj.length+(hj.length>1?" pessoas esperando":" pessoa esperando"):"Ninguém para chamar hoje.";
  $("hojeLista").innerHTML=hj.map(l=>`<span class="chip${l.proximo<h?" late":""}"><b>${esc(l.nome)}</b><span class="small">${l.proximo<h?"desde "+esc(fmtD(l.proximo)):"hoje"}</span><button type="button" data-ed="${esc(l.id)}">Abrir</button></span>`).join("");
  const reach=KEYS.slice(0,5).map((k,i)=>leads.filter(l=>(l.maxEt??KEYS.indexOf(l.etapa))>=i).length),m0=Math.max(1,reach[0]);
  $("rFunil").innerHTML=reach.map((n,i)=>`<div class="row"><span>${esc(cfg.etapas[i])}</span><span class="bar"><i style="width:${n/m0*100}%;${i===4?"background:var(--green)":""}"></i></span><span class="n">${n}${i?" · "+Math.round(n/m0*100)+"%":""}</span></div>`).join("");
  const ORS=[...new Set(OR.concat(leads.map(l=>l.origem).filter(Boolean)))],mx=Math.max(1,...ORS.map(o=>leads.filter(l=>l.origem===o).length));
  $("rOrig").innerHTML=ORS.map(o=>{const n=leads.filter(l=>l.origem===o).length,f=leads.filter(l=>l.origem===o&&l.etapa==="fechou").length;
    return `<div class="row"><span>${esc(o)}</span><span class="bar"><i style="width:${n/mx*100}%"></i><i style="width:${f/mx*100}%"></i></span><span class="n">${n} · ${f}</span></div>`}).join("");
  const per=leads.filter(l=>l.etapa==="perdido"),MOTS=[...new Set(MOT.concat(per.map(l=>l.motivo).filter(Boolean)))],mp=Math.max(1,...MOTS.map(m=>per.filter(l=>l.motivo===m).length));
  $("rPerda").innerHTML=per.length?MOTS.map(m=>{const n=per.filter(l=>l.motivo===m).length;return n?`<div class="row"><span>${esc(m)}</span><span class="bar"><i style="width:${n/mp*100}%;background:var(--red);opacity:.6"></i></span><span class="n">${n}</span></div>`:""}).join(""):`<p class="small">Nenhum contato perdido ainda.</p>`;
  $("rResp").innerHTML=cfg.equipe.length?cfg.equipe.map(p=>{const v=leads.filter(l=>l.resp===p&&l.etapa==="fechou"&&(l.fechadoEm||"").slice(0,7)===mes);return `<div class="row"><span>${esc(p)}</span><span class="small">${v.length} venda${v.length===1?"":"s"}</span><span class="n v">${brl(v.reduce((s,l)=>s+(+l.valor||0),0))}</span></div>`}).join(""):`<p class="small">Cadastre a equipe em Ajustes para ver quem vende mais.</p>`;
}

/* ---------- Contatos ---------- */
function novoHist(l,x){const h=(l.hist||[]).slice(-79);h.push({t:Date.now(),x:(eu&&!DEMO?eu.nome+": ":"")+x});return h}
async function gravar(l){const i=leads.findIndex(x=>x.id===l.id);if(i>=0)leads[i]=l;else leads.push(l);render();
  try{await store.salvarContato(emp.id,l)}catch(x){aviso("Não consegui salvar: "+x.message)}}
function mover(id,et,motivo){const o=leads.find(x=>x.id===id);if(!o||o.etapa===et)return;
  if(et==="perdido"&&motivo===undefined){motId=id;$("dlgMot").showModal();return}
  gravar({...o,etapa:et,etapaDesde:Date.now(),atualizado:Date.now(),maxEt:et==="perdido"?(o.maxEt??0):Math.max(o.maxEt??0,KEYS.indexOf(et)),
    fechadoEm:et==="fechou"?(o.fechadoEm||hoje()):"",motivo:et==="perdido"?motivo:"",hist:novoHist(o,`Etapa: ${etN(o.etapa)} → ${etN(et)}${motivo?" ("+motivo+")":""}`)})}
const histHTML=l=>(l.hist||[]).slice().reverse().map(e=>`<li><time>${esc(fmtT(e.t))}</time><span>${esc(e.x)}</span></li>`).join("")||`<li><span class="small">Sem histórico ainda.</span></li>`;
function abrir(id){
  editId=id||null;const l=leads.find(x=>x.id===id)||{etapa:"novo",origem:OR[0]};
  $("dTit").textContent=id?l.nome:"Novo contato";
  $("cOrig").innerHTML=opts(l.origem&&!OR.includes(l.origem)?OR.concat(l.origem):OR);$("cMot").innerHTML=opts(l.motivo&&!MOT.includes(l.motivo)?MOT.concat(l.motivo):MOT);
  $("cNome").value=l.nome||"";$("cTel").value=l.tel||"";$("cOrig").value=l.origem||OR[0];$("cInt").value=l.interesse||"";
  $("cEt").value=l.etapa||"novo";$("cVal").value=l.valor?String(l.valor).replace(".",","):"";$("cProx").value=l.proximo||"";
  $("cResp").value=l.resp||"";$("cTags").value=(l.tags||[]).join(", ");$("cObs").value=l.obs||"";$("cMot").value=l.motivo||MOT[0];
  $("lMot").hidden=l.etapa!=="perdido";$("bDel").hidden=!id;$("extra").hidden=!id;$("nota").value="";
  if(id){const pn=(l.nome||"").split(" ")[0];
    $("msgs").innerHTML=waNum(l.tel)?cfg.modelos.filter(m=>m.x).map(m=>`<a href="${waLink(l.tel,m.x.replaceAll("{nome}",pn).replaceAll("{empresa}",emp.nome))}" target="_blank" rel="noopener">${esc(m.t)}</a>`).join(""):`<span class="small">Coloque o telefone para mandar mensagem.</span>`;
    $("hist").innerHTML=histHTML(l)}
  $("dlg").showModal();
}
$("cEt").addEventListener("change",()=>{$("lMot").hidden=$("cEt").value!=="perdido"});
$("bNota").onclick=()=>{const t=$("nota").value.trim(),o=leads.find(x=>x.id===editId);if(!t||!o)return;const l={...o,hist:novoHist(o,t),atualizado:Date.now()};gravar(l);$("nota").value="";$("hist").innerHTML=histHTML(l)};
$("nota").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("bNota").click()}});
$("frm").addEventListener("submit",e=>{e.preventDefault();
  const o=leads.find(x=>x.id===editId)||{},et=$("cEt").value,nome=$("cNome").value.trim();if(!nome)return;
  const mudou=o.etapa&&o.etapa!==et,mot=et==="perdido"?$("cMot").value:"";
  let hist=o.hist||[];if(!o.id)hist=novoHist({},"Contato criado");else if(mudou)hist=novoHist(o,`Etapa: ${etN(o.etapa)} → ${etN(et)}${mot?" ("+mot+")":""}`);
  const num=v=>parseFloat(String(v||"0").replace(/\./g,"").replace(",","."))||0;
  $("dlg").close();
  gravar({id:o.id||uid(),nome,tel:$("cTel").value.trim(),origem:$("cOrig").value,interesse:$("cInt").value.trim(),etapa:et,valor:num($("cVal").value),
    proximo:$("cProx").value||"",resp:$("cResp").value,tags:$("cTags").value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,8),obs:$("cObs").value.trim(),motivo:mot,
    criado:o.criado||hoje(),fechadoEm:et==="fechou"?(o.fechadoEm||hoje()):"",etapaDesde:mudou||!o.id?Date.now():(o.etapaDesde||Date.now()),
    maxEt:et==="perdido"?(o.maxEt??0):Math.max(o.maxEt??0,KEYS.indexOf(et)),hist,atualizado:Date.now()});
});
$("bCanc").onclick=()=>$("dlg").close();
$("bDel").onclick=()=>{delId=editId;$("dlg").close();$("dlgDel").showModal()};
$("xCanc").onclick=()=>$("dlgDel").close();
$("frmDel").addEventListener("submit",async e=>{e.preventDefault();$("dlgDel").close();const id=delId;leads=leads.filter(x=>x.id!==id);render();
  try{await store.apagarContato(emp.id,id)}catch(x){aviso("Não consegui apagar: "+x.message)}});
$("mCanc").onclick=()=>{$("dlgMot").close();render()};
$("frmMot").addEventListener("submit",e=>{e.preventDefault();$("dlgMot").close();mover(motId,"perdido",$("mMot").value)});
$("novoBtn").onclick=()=>abrir();

/* ---------- Ajustes ---------- */
$("cfgBtn").onclick=()=>{
  $("gCodBox").hidden=DEMO;$("gCod").textContent=emp.codigo||"";
  $("gNome").value=emp.nome;$("gEq").value=cfg.equipe.join(", ");$("gMeta").value=cfg.meta||"";
  $("gRamo").innerHTML=ramoOpts(cfg.ramo);$("gRamoAv").hidden=true;
  pintarCfg(cfg.etapas,cfg.modelos);$("dlgCfg").showModal()};
function pintarCfg(etapas,modelos){
  $("gEt").innerHTML=etapas.map((n,i)=>`<label>Etapa ${i+1}<input data-et="${i}" value="${esc(n)}" required></label>`).join("");
  $("gMsg").innerHTML=[0,1,2,3,4].map(i=>{const m=modelos[i]||{t:"",x:""};return `<div class="two"><label>Nome do botão<input data-mt="${i}" value="${esc(m.t)}"></label><label>Mensagem<textarea data-mx="${i}" rows="2">${esc(m.x)}</textarea></label></div>`}).join("")}
$("gRamo").addEventListener("change",()=>{const b=cfgDoRamo($("gRamo").value);pintarCfg(b.etapas,b.modelos);$("gRamoAv").hidden=false});
$("gCanc").onclick=()=>$("dlgCfg").close();
$("frmCfg").addEventListener("submit",async e=>{e.preventDefault();
  const num=v=>parseFloat(String(v||"0").replace(/\./g,"").replace(",","."))||0;
  const rk=RAMOS[$("gRamo").value]?$("gRamo").value:"outro";
  cfg={ramo:rk,etapas:[...document.querySelectorAll("[data-et]")].map((x,i)=>x.value.trim()||RAMOS[rk].etapas[i]),equipe:$("gEq").value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,20),meta:num($("gMeta").value),
    modelos:[0,1,2,3,4].map(i=>({t:document.querySelector(`[data-mt="${i}"]`).value.trim(),x:document.querySelector(`[data-mx="${i}"]`).value.trim()})).filter(m=>m.t&&m.x)};
  emp.nome=$("gNome").value.trim()||emp.nome;emp.config=cfg;$("dlgCfg").close();aplicarRamo();fillSelects();render();
  $("selEmp").innerHTML=empresas.map(x=>`<option value="${esc(x.id)}"${x.id===emp.id?" selected":""}>${esc(x.nome)}</option>`).join("");
  try{await store.salvarEmpresa(emp.id,emp.nome,cfg)}catch(x){aviso("Não consegui salvar os ajustes: "+x.message)}});

/* ---------- Cliques, arrastar ---------- */
document.addEventListener("click",e=>{if($("telaApp").hidden||e.target.closest("dialog"))return;if(e.target.closest("a,select,button:not([data-ed])"))return;
  const b=e.target.closest("[data-ed]");if(b)return abrir(b.dataset.ed);const c=e.target.closest(".card");if(c)abrir(c.dataset.id)});
document.addEventListener("keydown",e=>{const c=e.target.closest&&e.target.closest(".card");if(c&&e.target===c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();abrir(c.dataset.id)}});
document.addEventListener("change",e=>{const s=e.target.closest("[data-mv]");if(s)mover(s.dataset.mv,s.value)});
const bd=$("board");
bd.addEventListener("dragstart",e=>{const c=e.target.closest(".card");if(!c)return;dragId=c.dataset.id;c.classList.add("drag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",dragId)}catch(_){}});
bd.addEventListener("dragend",e=>{const c=e.target.closest(".card");if(c)c.classList.remove("drag");bd.querySelectorAll(".over").forEach(x=>x.classList.remove("over"))});
bd.addEventListener("dragover",e=>{const c=e.target.closest(".colu");if(!c||!dragId)return;e.preventDefault();bd.querySelectorAll(".over").forEach(x=>x!==c&&x.classList.remove("over"));c.classList.add("over")});
bd.addEventListener("drop",e=>{const c=e.target.closest(".colu");if(!c||!dragId)return;e.preventDefault();c.classList.remove("over");const id=dragId;dragId=null;mover(id,c.dataset.col)});
$("busca").addEventListener("input",render);$("fOrig").addEventListener("change",render);$("fResp").addEventListener("change",render);

/* ---------- Instalar no celular ---------- */
let pedido=null;const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent);
function mostrarInstalar(){if(standalone||ls.get("crmInstX"))return;
  if(pedido){$("instTxt").textContent="Instale o app no celular para abrir com um toque.";$("instBtn").hidden=false;$("instalar").hidden=false}
  else if(iOS){$("instTxt").textContent="Para instalar no iPhone: toque em Compartilhar (quadrado com seta) e depois em \"Adicionar à Tela de Início\".";$("instBtn").hidden=true;$("instalar").hidden=false}}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();pedido=e;mostrarInstalar()});
$("instBtn").onclick=async()=>{if(!pedido)return;pedido.prompt();try{await pedido.userChoice}catch(_){}pedido=null;$("instalar").hidden=true};
$("instX").onclick=()=>{ls.set("crmInstX",1);$("instalar").hidden=true};
mostrarInstalar();
if("serviceWorker"in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("sw.js").catch(()=>{})}

if(!DEMO){
  store.sb.auth.onAuthStateChange(ev=>{if(ev==="PASSWORD_RECOVERY")setTimeout(()=>$("dlgSenha").showModal(),300)});
  $("frmSenha").addEventListener("submit",async e=>{e.preventDefault();const p=$("sNova").value;if(p.length<6)return msg("sMsg","A senha precisa ter pelo menos 6 caracteres.",true);
    const {error}=await store.sb.auth.updateUser({password:p});if(error)return msg("sMsg",error.message,true);$("dlgSenha").close();iniciar()});
}
iniciar();
}
