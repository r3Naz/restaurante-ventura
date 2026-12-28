(function(){
"use strict";
var d=document,q=function(s,e){return (e||d).querySelector(s)},qa=function(s,e){return Array.prototype.slice.call((e||d).querySelectorAll(s))};
d.documentElement.classList.add("js");
var m=q(".menu"),t=q(".topo");
function fecha(){t.classList.remove("aberto");m.setAttribute("aria-expanded","false");m.textContent="Menu"}
m.addEventListener("click",function(){if(t.classList.contains("aberto"))return fecha();t.classList.add("aberto");m.setAttribute("aria-expanded","true");m.textContent="Fechar"});
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&t.classList.contains("aberto")){fecha();m.focus()}});

/* horário: [abre, fecha] em minutos. Domingo = 0 */
var H=[[[360,900],[1095,1350]],[[360,1350]],[[360,1350]],[[360,900]],[[360,1350]],[[360,1350]],[[360,1350]]];
var ESP={"2026-12-31":[[360,900]],"2027-01-01":[]};
function horas(iso){return ESP[iso]||H[new Date(iso+"T12:00:00Z").getUTCDay()]}
function hm(x){var h=Math.floor(x/60),n=x%60;return h+"h"+(n?("0"+n).slice(-2):"")}
function lisboa(){var p={};new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Lisbon",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});return {iso:p.year+"-"+p.month+"-"+p.day,min:+p.hour*60+ +p.minute}}
function soma(iso,n){var x=new Date(iso+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
var ag=lisboa(),dow=new Date(ag.iso+"T12:00:00Z").getUTCDay();
qa(".hor tr").forEach(function(r){if(+r.dataset.d===dow)r.className="hoje"});
if(ag.iso>="2026-12-20"&&ag.iso<="2027-01-01")qa(".festas").forEach(function(x){x.hidden=false});
var es=q(".estado");
if(es){
 var h=horas(ag.iso),on=h.filter(function(x){return ag.min>=x[0]&&ag.min<x[1]})[0],dep=h.filter(function(x){return ag.min<x[0]})[0];
 if(on){es.textContent="Aberto agora, até às "+hm(on[1])+".";es.classList.add("sim")}
 else{var n=0,a=dep;while(!a&&n<8){n++;a=horas(soma(ag.iso,n))[0]}
  var nomes=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
  es.textContent="Fechado agora. Abre "+(n===0?"hoje":n===1?"amanhã":nomes[(dow+n)%7])+" às "+hm(a[0])+".";es.classList.add("nao")}
}

/* prato */
var pr=q(".prato");
if(pr){var g=0,bs=qa(".lista button"),is=qa(".com img");
 bs.forEach(function(b){b.addEventListener("click",function(){
  if(b.getAttribute("aria-pressed")==="true")return;
  var topo=b.getBoundingClientRect().top;
  bs.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
  is.forEach(function(x){var s=x.dataset.i===b.dataset.i;x.classList.toggle("on",s);if(s)x.loading="eager"});oculta();
  g+=36;pr.style.setProperty("--g",g+"deg");
  if(matchMedia("(max-width:56rem)").matches){var r=pr.getBoundingClientRect();if(r.bottom<r.height*.6)pr.scrollIntoView({block:"start"})}
  else scrollBy({top:b.getBoundingClientRect().top-topo,behavior:"instant"});
 })});
 var oculta=function(){is.forEach(function(x){if(x.classList.contains("on"))x.removeAttribute("aria-hidden");else x.setAttribute("aria-hidden","true")})};oculta();
}

/* reserva */
var f=q("#pedido");
if(f){
 f.dia.min=ag.iso;
 var levar=function(){return f.tipo.value==="levar"};
 var tipo=function(){var l=levar();q("#c-pessoas").hidden=l;q("#l-msg").textContent=l?"O que quer levar?":"Quer dizer-nos mais alguma coisa?";q("#o-msg").hidden=l;f.msg.placeholder=l?"Ex.: 1 frango de churrasco e 2 doses de batata":"Ex.: uma cadeira de bebé, uma alergia";q("#e-msg").textContent="";f.msg.removeAttribute("aria-invalid")};
 if(new URLSearchParams(location.search).get("tipo")==="levar")f.tipo.value="levar";
 tipo();qa("[name=tipo]",f).forEach(function(r){r.addEventListener("change",tipo)});
 var erro=function(k,x){q("#e-"+k).textContent=x;if(x)f[k].setAttribute("aria-invalid","true");else f[k].removeAttribute("aria-invalid");return !x};
 var ver={
  nome:function(){return erro("nome",f.nome.value.trim()?"":"Escreva o seu nome.")},
  pessoas:function(){var n=+f.pessoas.value;return levar()||erro("pessoas",n>=1&&n<=60&&n%1===0?"":"Escreva um número de 1 a 60.")},
  dia:function(){var v=f.dia.value;return erro("dia",!v?"Escolha o dia.":v<ag.iso?"Esse dia já passou.":!horas(v).length?"Nesse dia estamos fechados.":"")},
  hora:function(){var v=f.hora.value,D=f.dia.value;if(!v)return erro("hora","Escolha a hora.");var x=+v.slice(0,2)*60+ +v.slice(3);if(!D||!horas(D).length)return erro("hora","");
   var hh=horas(D);if(!hh.some(function(p){return x>=p[0]&&x<p[1]}))return erro("hora","Nesse dia abrimos das "+hh.map(function(p){return hm(p[0])+" às "+hm(p[1])}).join(" e das ")+".");
   return erro("hora",D===ag.iso&&x<=lisboa().min?"Essa hora já passou.":"")},
  msg:function(){return erro("msg",levar()&&!f.msg.value.trim()?"Escreva o que quer levar.":"")}};
 Object.keys(ver).forEach(function(k){f[k].addEventListener("change",function(){ver[k]();if(k==="dia"&&f.hora.value)ver.hora()})});
 f.addEventListener("submit",function(e){e.preventDefault();
  var mau=Object.keys(ver).filter(function(k){return !ver[k]()});if(mau.length){f[mau[0]].focus();return}
  var l=levar(),D=f.dia.value.split("-").reverse().join("/"),ls=["Olá! Chamo-me "+f.nome.value.trim()+".",l?"Queria encomendar para levar, no dia "+D+" às "+f.hora.value+":":"Queria reservar mesa para "+f.pessoas.value+(+f.pessoas.value===1?" pessoa":" pessoas")+", no dia "+D+" às "+f.hora.value+"."];
  if(f.msg.value.trim())ls.push(f.msg.value.trim());ls.push("Podem confirmar, por favor?");
  var x=encodeURIComponent(ls.join("\n")),sms=e.submitter&&e.submitter.value==="sms";
  q(".ok",f).textContent="Se não abriu nada, ligue para o 926\u00a0598\u00a0226.";
  if(sms){location.href="sms:+351926598226?&body="+x;return}
  var u="https://wa.me/351926598226?text="+x,w=window.open(u,"_blank");if(w)w.opener=null;else location.href=u;
 });
}
var vm=q("#vermapa");
if(vm)vm.addEventListener("click",function(){var i=d.createElement("iframe");i.title="Mapa: Restaurante Ventura, Galegos";i.src="https://www.google.com/maps?q=Restaurante+Ventura+Penafiel,+Avenida+Egas+Moniz+322,+4560-125&hl=pt-PT&z=16&output=embed";var p=q(".mapa");p.textContent="";p.appendChild(i)});
})();
