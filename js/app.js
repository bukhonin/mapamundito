(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function fmt(n,d){if(n==null)return "sin dato";var neg=n<0;n=Math.abs(n);var s=n.toFixed(d||0).split(".");s[0]=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,".");return (neg?"−":"")+s.join(",")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function J(id){var e=document.getElementById(id);return e?JSON.parse(e.textContent):null}
var IND=[["pop","Población","hab.",0],["area","Superficie terrestre","km²",0],["dens","Densidad (calculada)","hab./km²",1],["gdppc","PIB per cápita (USD corrientes)","USD",0],["gdppc_ppp","PIB per cápita, PPA","USD int.",0],["life","Esperanza de vida","años",1],["urban","Población urbana","%",1]];
function val(c,k){if(!c)return null;if(k==="dens"){if(c.pop&&c.area&&c.pop.value&&c.area.value)return{value:c.pop.value/c.area.value,year:c.pop.year+"/"+c.area.year,source:"cálculo propio: población ÷ superficie"};return null}return c[k]&&c[k].value!=null?c[k]:null}
/* ---- embed YouTube por clic ---- */
$$(".embed button").forEach(function(b){b.addEventListener("click",function(){var w=b.parentNode,id=b.getAttribute("data-id");w.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" title="'+esc(b.getAttribute("data-title"))+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';var f=$("iframe",w);if(f)f.focus()})});
/* ---- catálogo ---- */
var cat=$("#catalog");
if(cat){var items=$$("li[data-c]",cat),fc=$("#f-country"),ft=$("#f-topic"),fq=$("#f-q"),cnt=$("#f-count");
function run(){var c=fc.value,t=ft.value,q=fq.value.toLowerCase().trim(),n=0;items.forEach(function(li){var ok=(!c||li.dataset.c.split(" ").indexOf(c)>-1)&&(!t||li.dataset.t.split(" ").indexOf(t)>-1)&&(!q||li.dataset.q.indexOf(q)>-1);li.hidden=!ok;if(ok)n++});cnt.textContent=n+" de "+items.length+" películas"}
[fc,ft].forEach(function(e){e.addEventListener("change",run)});fq.addEventListener("input",run);
var p=new URLSearchParams(location.search);if(p.get("pais"))fc.value=p.get("pais");if(p.get("tema"))ft.value=p.get("tema");run()}
/* ---- mapa ---- */
var mp=$("#atlas-map");
if(mp){var D=J("d-ind"),F=J("d-films"),M=J("d-meta"),links=$$("a[data-iso]",mp),panel=$("#panel"),sel=$("#pick"),mode=$("#mode"),leg=$("#legend");
function show(iso){var m=M[iso];if(!m)return;links.forEach(function(a){$(".ctry",a).classList.toggle("sel",a.dataset.iso===iso)});sel.value=iso;
 var c=D.countries[m.wb],h='<span class="kicker">'+esc(m.region)+'</span><h2>'+esc(m.name)+'</h2>';
 var fl=F[iso]||[];h+='<h3>Películas ('+fl.length+')</h3>';
 if(fl.length){h+='<ul>'+fl.map(function(f){return '<li><a href="'+f.u+'">'+esc(f.t)+'</a></li>'}).join("")+'</ul>'}else h+='<p>Mapamundito todavía no tiene una película centrada en este país.</p>';
 if(c){h+='<h3>Indicadores</h3><div class="tablewrap"><table><tbody>';IND.forEach(function(i){var v=val(c,i[0]);h+='<tr><th scope="row">'+i[1]+'</th><td class="n">'+(v?fmt(v.value,i[3])+" "+i[2]:"sin dato en la fuente")+'</td><td class="src">'+(v?"("+v.year+")":"")+'</td></tr>'});
 h+='</tbody></table></div><p class="src">Fuente: Banco Mundial, World Development Indicators (API, consultada '+D.retrieved+'). El año de cada dato aparece entre paréntesis.</p>'}
 else h+='<p class="note">'+esc(m.nodata||"Esta ficha no incluye indicadores.")+'</p>';
 h+='<p><a class="btn" href="'+m.page+'">Ficha completa</a> '+(c?'<a class="btn alt" href="../comparador/?a='+m.wb+'">Comparar</a>':'')+'</p>';panel.innerHTML=h}
links.forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();show(a.dataset.iso);if(window.innerWidth<760)panel.scrollIntoView({behavior:"smooth",block:"start"})})});
sel.addEventListener("change",function(){if(sel.value)show(sel.value)});
var PAL=["#e3f2f0","#b4dcd7","#76bdb6","#2f918f","#0b5c5e"],RG={};
function paint(){var k=mode.value;leg.innerHTML="";
 if(k==="region"){links.forEach(function(a){var m=M[a.dataset.iso],p=$(".ctry",a);p.style.fill=m.color;p.classList.remove("off")});
  var seen={};Object.keys(M).forEach(function(i){seen[M[i].region]=M[i].color});Object.keys(seen).forEach(function(r){leg.innerHTML+='<li><i style="background:'+seen[r]+'"></i>'+esc(r)+'</li>'});return}
 var arr=[];links.forEach(function(a){var m=M[a.dataset.iso],v=val(D.countries[m.wb],k);if(v)arr.push(v.value)});arr.sort(function(a,b){return a-b});
 var cuts=[1,2,3,4].map(function(i){return arr[Math.floor(arr.length*i/5)]}),lab=IND.filter(function(i){return i[0]===k})[0];
 links.forEach(function(a){var m=M[a.dataset.iso],v=val(D.countries[m.wb],k),p=$(".ctry",a);if(!v){p.style.fill="#e4e1d8";return}var b=0;cuts.forEach(function(c){if(v.value>=c)b++});p.style.fill=PAL[b]});
 var lo=[arr[0]].concat(cuts),hi=cuts.concat([arr[arr.length-1]]);PAL.forEach(function(c,i){leg.innerHTML+='<li><i style="background:'+c+'"></i>'+fmt(lo[i],lab[3])+" – "+fmt(hi[i],lab[3])+'</li>'});leg.innerHTML+='<li><i style="background:#e4e1d8"></i>sin dato / sin ficha</li>'}
mode.addEventListener("change",paint);paint();
var h0=location.hash.replace("#","");if(M[h0])show(h0)}
/* ---- comparador ---- */
var cp=$("#compare");
if(cp){var D2=J("d-ind"),N=J("d-names"),A=$("#ca"),B=$("#cb"),out=$("#cout");
function opt(s,v){s.innerHTML=Object.keys(N).map(function(k){return '<option value="'+k+'">'+esc(N[k])+'</option>'}).join("");s.value=v}
var q=new URLSearchParams(location.search);opt(A,q.get("a")&&N[q.get("a")]?q.get("a"):"COL");opt(B,q.get("b")&&N[q.get("b")]?q.get("b"):"ARG");
function render(){var a=D2.countries[A.value],b=D2.countries[B.value],h="";
 IND.forEach(function(i){var va=val(a,i[0]),vb=val(b,i[0]);var mx=Math.max(va?va.value:0,vb?vb.value:0)||1;
  function side(n,v,cls){return '<div class="v"><div><span class="t">'+esc(n)+'</span>: '+(v?fmt(v.value,i[3])+" "+i[2]+' <span class="src">('+v.year+')</span>':'sin dato en la fuente')+'</div><div class="bar '+cls+'" style="width:'+(v?Math.max(2,v.value/mx*100):0)+'%"></div></div>'}
  var r="";if(va&&vb&&va.value>0&&vb.value>0){var x=va.value/vb.value;r='<p class="src">'+(x>=1?esc(N[A.value])+" tiene "+fmt(x,1)+" veces el valor de "+esc(N[B.value]):esc(N[B.value])+" tiene "+fmt(1/x,1)+" veces el valor de "+esc(N[A.value]))+'.</p>'}
  h+='<div class="row"><h3>'+i[1]+'</h3><div class="vals">'+side(N[A.value],va,"")+side(N[B.value],vb,"b2")+'</div>'+r+'</div>'});
 out.innerHTML=h;var u=new URL(location.href);u.searchParams.set("a",A.value);u.searchParams.set("b",B.value);history.replaceState(null,"",u)}
A.addEventListener("change",render);B.addEventListener("change",render);$("#swap").addEventListener("click",function(){var t=A.value;A.value=B.value;B.value=t;render()});render()}
/* ---- quiz ---- */
var qz=$("#quiz");
if(qz){var qs=$$(".q",qz),done=0,good=0,sc=$("#score");
function upd(){sc.textContent="Respondidas: "+done+" de "+qs.length+" · Correctas: "+good}
qs.forEach(function(q){var ans=q.dataset.ok,locked=false;$$("input",q).forEach(function(r){r.addEventListener("change",function(){if(locked)return;locked=true;done++;if(r.value===ans)good++;$$("label",q).forEach(function(l){var v=$("input",l).value;if(v===ans)l.classList.add("ok");else if(v===r.value)l.classList.add("bad");$("input",l).disabled=true});$("details",q).open=true;upd()})})});
upd();var rs=$("#reset");if(rs)rs.addEventListener("click",function(){location.reload()})}
})();
