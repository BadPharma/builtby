(function(){
var INK="#1D2B64",LIL="#B8A4EE",PIS="#BFE0A4",PAP="#F7F9FC",PEA="#FFB9A3";
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var STEMS=[
 {id:"daisy",name:"Daisy",price:1.5,note:"white and bright"},
 {id:"tulip",name:"Tulip",price:2.2,note:"lilac cups"},
 {id:"ranunculus",name:"Ranunculus",price:3.5,note:"layered, peach"},
 {id:"lavender",name:"Lavender",price:2,note:"upright spikes"},
 {id:"eucalyptus",name:"Eucalyptus",price:1.8,note:"silver-green filler"}];
var MIN=5;
function el(t,a,h){var e=document.createElementNS("http://www.w3.org/2000/svg",t);for(var k in a)e.setAttribute(k,a[k]);if(h)e.innerHTML=h;return e}
function P(d,f){return '<path class="d" pathLength="1" d="'+d+'" fill="'+(f||"none")+'"/>'}
function E(cx,cy,rx,ry,rot,f){return '<ellipse class="d" pathLength="1" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" transform="rotate('+rot+' 0 0)"/>'}
// each bloom is drawn around 0,0 (head at the stem tip, ~28 units across)
var BLOOM={
 daisy:function(){var s="";for(var i=0;i<10;i++)s+=E(0,-15,6,14,i*36,PAP);return s+'<circle class="d" pathLength="1" r="6" fill="'+PIS+'"/>'},
 tulip:function(){return P("M-14 -6 C-16 -26 -6 -34 0 -34 C6 -34 16 -26 14 -6 C8 6 -8 6 -14 -6 Z",LIL)+P("M-4 4 C-8 -14 -2 -30 0 -34 C2 -30 8 -14 4 4",PAP)},
 ranunculus:function(){var s="";for(var i=0;i<7;i++)s+=E(0,-13,9,13,i*51.4,PEA);for(i=0;i<5;i++)s+=E(0,-7,6,8,i*72+20,"#FFD9CC");return s+'<circle class="d" pathLength="1" r="3" fill="'+PIS+'"/>'},
 lavender:function(){var s="";for(var i=0;i<6;i++){s+=E(-4,-6-i*7,3.5,5,-25,LIL)+E(4,-9-i*7,3.5,5,25,LIL)}return s},
 eucalyptus:function(){var s="";for(var i=0;i<4;i++){s+=E(-9,-8-i*10,8,5.5,-35,PIS)+E(9,-13-i*10,8,5.5,35,PIS)}return s+E(0,-52,6,4.5,90,PIS)}
};
var BL_COLORS={};
function bloomSVG(id,size){var s=el("svg",{viewBox:"-36 -62 72 90","aria-hidden":"true"});s.setAttribute("style","width:"+size);s.setAttribute("fill","none");s.innerHTML='<g stroke="'+INK+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+P("M0 28 L0 0")+BLOOM[id]()+'</g>';return s}
// ---- plate drawings (static, drawn on scroll)
var plates=document.querySelectorAll(".plate");
STEMS.forEach(function(s,i){if(!plates[i])return;var v=el("svg",{viewBox:"-50 -66 100 96","aria-hidden":"true",class:"pd","data-scrub":""});
 v.innerHTML='<g fill="none" stroke="'+INK+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(0 6)">'+P("M0 24 L0 0")+'<g transform="scale(1.35)">'+BLOOM[s.id]()+'</g></g></g>';
 plates[i].insertBefore(v,plates[i].children[1])});
document.querySelectorAll("svg .d").forEach(function(e){e.classList.add("draw");var f=e.getAttribute("fill");if(f&&f!=="none"){e.setAttribute("data-fill",f);e.setAttribute("fill","none")}});
// ---- scroll-scrubbed line drawing: progress follows the element through the viewport
var scr=[].slice.call(document.querySelectorAll("[data-scrub]"));
function clamp(x){return x<0?0:x>1?1:x}
function setP(svg,p){var ds=svg.querySelectorAll(".draw"),n=ds.length;
 for(var i=0;i<n;i++){var l=reduce?1:clamp((p-i/n*.55)/.45),d=ds[i];d.style.strokeDashoffset=1-l;var f=d.getAttribute("data-fill");if(f){d.style.fill=f;d.style.fillOpacity=l*l}}}
function scrub(){var vh=innerHeight;scr.forEach(function(s){var r=s.getBoundingClientRect();setP(s,clamp((vh*.92-r.top)/(r.height*.85+vh*.1)))});
 var sp=document.querySelector("[data-spine]");if(sp){var h=document.documentElement;setP(sp,clamp(scrollY/(h.scrollHeight-vh)*1.05))}}
// plate fills for non-scrub-fill elements: use own fill attr, so only data-fill toggles opacity; others just draw
if(document.documentElement.classList.contains("js")){
 
 var tick=false;addEventListener("scroll",function(){if(tick)return;tick=true;requestAnimationFrame(function(){tick=false;scrub()})},{passive:true});addEventListener("resize",scrub);scrub();
 // intro: the hero bloom draws itself once, scroll then keeps it in step
 if(!reduce&&window.anime){var hb=document.querySelector(".hero .bloom"),o={t:0};anime({targets:o,t:1,duration:2600,easing:"easeInOutSine",delay:300,update:function(){var vh=innerHeight;setP(hb,Math.max(o.t,clamp((vh*.92-hb.getBoundingClientRect().top)/(hb.getBoundingClientRect().height*.85+vh*.1))))}})}
 if(window.VanillaTilt&&!reduce&&!matchMedia("(pointer: coarse)").matches)VanillaTilt.init(document.querySelectorAll(".plate"),{max:6,speed:400,glare:true,"max-glare":.25,scale:1.02});
}
// ---- bouquet builder (counts in ones or tens, up to 100; prices in whole pence via price.js)
var PR=window.PetalPrice,CAP=PR.CAP,WRAP=PR.WRAP,DELIVER=PR.DELIVER,DENSE_FROM=20;
var counts={},order=[],list=document.getElementById("stem-list"),prev=document.getElementById("preview");
var STEPS=[-10,-1,1,10];
function lbl(s,d){var a=Math.abs(d);return(d>0?"Add ":"Remove ")+(a===1?"one":a)+" "+s.name+" stem"+(a===1?"":"s")}
STEMS.forEach(function(s){counts[s.id]=0;var li=document.createElement("li");
 var bt=function(d){return '<button type="button" data-id="'+s.id+'" data-d="'+d+'" aria-label="'+lbl(s,d)+'">'+(d>0?"+":"&minus;")+Math.abs(d)+'</button>'};
 li.innerHTML='<span class="ic"></span><span class="nm">'+s.name+'<small>£'+s.price.toFixed(2)+' each, '+s.note+'</small></span><span class="step" role="group" aria-label="'+s.name+' quantity">'+bt(-10)+bt(-1)+'<output id="c-'+s.id+'" tabindex="-1" aria-label="'+s.name+' count">0</output>'+bt(1)+bt(10)+'</span>';
 li.querySelector(".ic").appendChild(bloomSVG(s.id,"3rem"));list.appendChild(li)});
function byId(id){return STEMS.filter(function(s){return s.id===id})[0]}
var hint=document.getElementById("hint"),make=document.getElementById("make"),live=document.getElementById("live"),opt=function(){return{wrap:document.getElementById("wrap").checked,deliver:document.querySelector('input[name=how]:checked').value==="deliver"}};
function money(p){return PR.fmt(p)}
function grand(){var o=opt(),n=order.length;return PR.stemsPence(counts)+(n&&o.wrap?WRAP:0)+(n&&o.deliver?DELIVER:0)}
function change(id,d){var c=PR.apply(counts,id,d);if(c===counts[id])return;
 if(d>0)for(var i=0;i<d;i++)order.push(id);else{var k=-d;for(i=order.length-1;i>=0&&k;i--)if(order[i]===id){order.splice(i,1);k--}}
 counts[id]=c;render(d>0?d:0);
 var n=order.length;live.textContent=c+" "+byId(id).name+", "+n+" stems in total, "+money(grand())+(n>=CAP?". Bouquet is full.":"")}
list.addEventListener("click",function(e){var b=e.target.closest("button[data-id]");if(!b)return;change(b.dataset.id,+b.dataset.d);
 if(b.disabled)document.getElementById("c-"+b.dataset.id).focus()});
document.getElementById("clear").onclick=function(){STEMS.forEach(function(s){counts[s.id]=0});order.length=0;render(0);live.textContent="Bouquet cleared, 0 stems"};
// dense bouquet: one shared bloom per type in <defs>, <use> per head, drawn far-to-near so heads overlap without hiding each other
function drawDense(n,k){
 var used={};order.forEach(function(id){used[id]=1});
 var h='<defs>'+STEMS.filter(function(s){return used[s.id]}).map(function(s){return'<g id="pb-'+s.id+'">'+BLOOM[s.id]()+'</g>'}).join("")+'</defs><g fill="none" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">';
 var spread=1.7+Math.min(.5,(n-DENSE_FROM)/160),sc=Math.max(.42,1-(n-DENSE_FROM)*.0065),hs=[];
 order.forEach(function(id,i){var a=(((i+1)*.618)%1-.5)*spread,L=120+((i*7)%11)*11,x=Math.max(24,Math.min(276,150+Math.sin(a)*L)),y=340-Math.cos(a)*L;hs.push({id:id,i:i,a:a,L:L,x:x,y:y})});
 hs.sort(function(p,q){return q.L-p.L});
 hs.forEach(function(p){h+='<g'+(p.i>=n-k?' class="nw"':'')+'><path d="M150 340 Q'+(150+Math.sin(p.a)*p.L*.25).toFixed(1)+' '+(340-p.L*.5).toFixed(1)+' '+p.x.toFixed(1)+' '+p.y.toFixed(1)+'"/><use href="#pb-'+p.id+'" transform="translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+') rotate('+(p.a*40).toFixed(1)+') scale('+sc.toFixed(2)+')"/></g>'});
 return h}
function drawSparse(n){var h='<g fill="none" stroke="'+INK+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
 order.forEach(function(id,i){var a=(((i+1)*.618)%1-.5)*1.7,L=170+((i*3)%5)*22,x=150+Math.sin(a)*L,y=340-Math.cos(a)*L,cx=150+Math.sin(a)*L*.25,cy=340-L*.5;
  h+='<g class="st" data-i="'+i+'"><path class="d" pathLength="1" d="M150 340 Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1)+'"/><g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(a*40).toFixed(1)+') scale('+(n>12?.9:1.1)+')">'+BLOOM[id]()+'</g></g>'});
 return h}
function render(k){
 STEMS.forEach(function(s){document.getElementById("c-"+s.id).textContent=counts[s.id]});
 var n=order.length;
 document.getElementById("count").textContent=n+" of "+CAP+" stems";
 var bar=document.getElementById("bar");bar.setAttribute("aria-valuenow",n);bar.setAttribute("aria-valuetext",n+" of "+CAP+" stems");document.getElementById("barfill").style.width=n+"%";
 document.getElementById("full").hidden=n<CAP;
 list.querySelectorAll("button[data-id]").forEach(function(b){var d=+b.dataset.d;b.disabled=d>0?n+d>CAP:counts[b.dataset.id]<-d});
 document.getElementById("clear").disabled=!n;
 document.getElementById("total").textContent=money(grand());
 document.getElementById("caption").textContent=n?"Showing all "+n+" stem"+(n===1?"":"s"):"Your bouquet is empty.";
 make.disabled=n<MIN;hint.textContent=n<MIN?"Add at least "+MIN+" stems to continue.":"Ready. Wrapping and delivery are included in the total. Prices are illustrative.";
 prev.setAttribute("aria-label",n?"Your bouquet: "+STEMS.map(function(s){return counts[s.id]?counts[s.id]+" "+s.name:""}).filter(Boolean).join(", "):"Your bouquet is empty. Add stems to start.");
 var h=n>DENSE_FROM?drawDense(n,k):drawSparse(n);
 if(n){var w=opt().wrap;h+='<path d="M120 330 L180 330 L196 372 L104 372 Z" fill="'+(w?"#E8DCC3":PAP)+'"/><path d="M104 372 L196 372" /><path d="M118 344 Q150 352 182 344" stroke="'+LIL+'" stroke-width="5"/>'}
 prev.innerHTML=h+"</g>";
 if(k&&!reduce&&window.anime){
  if(n>DENSE_FROM){var g=prev.querySelectorAll(".nw");if(g.length)anime({targets:g,opacity:[0,1],duration:450,easing:"easeOutQuad"})}
  else{var ps=[].slice.call(prev.querySelectorAll(".st")).filter(function(x){return +x.dataset.i>=n-k}).reduce(function(a,x){return a.concat([].slice.call(x.querySelectorAll(".d")))},[]);
   ps.forEach(function(p){p.style.strokeDasharray=1;p.style.strokeDashoffset=1});if(ps.length)anime({targets:ps,strokeDashoffset:[1,0],duration:700,delay:anime.stagger(30),easing:"easeInOutSine"})}}
 document.getElementById("msgbox").hidden=true}
document.getElementById("form").addEventListener("change",function(e){if(e.target.matches("#wrap,[name=how]"))render(0)});
make.onclick=function(){
 var o=opt(),w=document.getElementById("when").value,who=document.getElementById("who").value.trim(),L=["Hello Petal & Pine,","","I would like to order a hand-tied bouquet:"];
 L.push(STEMS.filter(function(s){return counts[s.id]}).map(function(s){return counts[s.id]+" x "+s.name}).join(", ")+"; "+order.length+" stems");
 L.push("Wrapping: "+(o.wrap?"kraft paper ("+money(WRAP)+")":"none"));
 L.push("Handover: "+(o.deliver?"local delivery ("+money(DELIVER)+")":"I will collect"));
 if(w)L.push("Date wanted: "+new Date(w+"T12:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}));
 L.push("Total: "+money(grand())+" (illustrative price)","","Please confirm availability and the final price."+(who?"\n\nThanks,\n"+who:""));
 var m=document.getElementById("msg");m.value=L.join("\n");var b=document.getElementById("msgbox");b.hidden=false;
 if(!reduce&&window.anime)anime({targets:b,opacity:[0,1],translateY:[12,0],duration:500,easing:"easeOutQuad"});
 m.focus({preventScroll:true});b.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"})};
document.getElementById("copy").onclick=function(){var m=document.getElementById("msg"),c=document.getElementById("copied");
 function ok(){c.textContent="Copied. Paste it into an email or text."}function no(){m.focus();m.select();m.setSelectionRange(0,99999);var d=false;try{d=document.execCommand("copy")}catch(e){}c.textContent=d?"Copied. Paste it into an email or text.":"Press and hold the selected text, then choose Copy."}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(m.value).then(ok,no);else no()};
render(0);
var dt=document.getElementById("when");dt.min=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
})();
