(function(){
var INK="#1D2B64",LIL="#B8A4EE",PIS="#BFE0A4",PAP="#F7F9FC",PEA="#FFB9A3";
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var STEMS=[
 {id:"daisy",name:"Daisy",price:1.5,note:"white and bright"},
 {id:"tulip",name:"Tulip",price:2.2,note:"lilac cups"},
 {id:"ranunculus",name:"Ranunculus",price:3.5,note:"layered, peach"},
 {id:"lavender",name:"Lavender",price:2,note:"upright spikes"},
 {id:"eucalyptus",name:"Eucalyptus",price:1.8,note:"silver-green filler"}];
var WRAP=4,DELIVER=5,MIN=5,MAX=20;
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
// ---- bouquet builder
var counts={},order=[],list=document.getElementById("stem-list"),prev=document.getElementById("preview");
STEMS.forEach(function(s){counts[s.id]=0;var li=document.createElement("li");
 li.innerHTML='<span class="ic"></span><span class="nm">'+s.name+'<small>£'+s.price.toFixed(2)+' each, '+s.note+'</small></span><span class="step"><button type="button" aria-label="Remove one '+s.name+'">&minus;</button><output id="c-'+s.id+'" aria-label="'+s.name+' count">0</output><button type="button" aria-label="Add one '+s.name+'">+</button></span>';
 li.querySelector(".ic").appendChild(bloomSVG(s.id,"3rem"));
 var b=li.querySelectorAll("button");b[0].onclick=function(){change(s.id,-1)};b[1].onclick=function(){change(s.id,1)};list.appendChild(li)});
function total(){return order.reduce(function(t,id){return t+byId(id).price},0)}
function byId(id){return STEMS.filter(function(s){return s.id===id})[0]}
function change(id,d){if(d>0){if(order.length>=MAX){hint.textContent="That is the most we can tie in one bouquet ("+MAX+" stems).";return}order.push(id);counts[id]++}
 else{var i=order.lastIndexOf(id);if(i<0)return;order.splice(i,1);counts[id]--}
 render(d>0)}
var hint=document.getElementById("hint"),make=document.getElementById("make"),opt=function(){return{wrap:document.getElementById("wrap").checked,deliver:document.querySelector('input[name=how]:checked').value==="deliver"}};
function money(n){return "£"+n.toFixed(2)}
function grand(){var o=opt();return total()+(order.length&&o.wrap?WRAP:0)+(order.length&&o.deliver?DELIVER:0)}
function render(animateLast){
 STEMS.forEach(function(s){document.getElementById("c-"+s.id).textContent=counts[s.id]});
 var n=order.length;document.getElementById("count").textContent=n+(n===1?" stem":" stems");
 document.getElementById("total").textContent=money(grand());
 make.disabled=n<MIN;hint.textContent=n<MIN?"Add at least "+MIN+" stems to continue.":"Ready. Wrapping and delivery are included in the total.";
 prev.setAttribute("aria-label",n?"Your bouquet: "+STEMS.map(function(s){return counts[s.id]?counts[s.id]+" "+s.name:""}).filter(Boolean).join(", "):"Your bouquet is empty. Add stems to start.");
 var h='<g fill="none" stroke="'+INK+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
 order.forEach(function(id,i){var a=(((i+1)*.618)%1-.5)*1.7,L=170+((i*3)%5)*22,x=150+Math.sin(a)*L,y=340-Math.cos(a)*L,cx=150+Math.sin(a)*L*.25,cy=340-L*.5;
  h+='<g class="st" data-i="'+i+'"><path class="d" pathLength="1" d="M150 340 Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1)+'"/><g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(a*40).toFixed(1)+') scale('+(n>12?.9:1.1)+')">'+BLOOM[id]()+'</g></g>'});
 if(n){var w=opt().wrap;h+='<path d="M120 330 L180 330 L196 372 L104 372 Z" fill="'+(w?"#E8DCC3":PAP)+'"/><path d="M104 372 L196 372" />'+(w?'':'')+'<path d="M118 344 Q150 352 182 344" stroke="'+LIL+'" stroke-width="5"/>'}
 prev.innerHTML=h+"</g>";
 if(animateLast&&!reduce&&window.anime){var g=prev.querySelector('.st[data-i="'+(n-1)+'"]');if(g){var ps=g.querySelectorAll(".d");ps.forEach(function(p){p.style.strokeDasharray=1;p.style.strokeDashoffset=1});anime({targets:ps,strokeDashoffset:[1,0],duration:700,delay:anime.stagger(30),easing:"easeInOutSine"})}}
 document.getElementById("msgbox").hidden=true}
document.getElementById("form").addEventListener("change",function(e){if(e.target.matches("#wrap,[name=how]"))render(false)});
make.onclick=function(){
 var o=opt(),w=document.getElementById("when").value,who=document.getElementById("who").value.trim(),L=["Hello Petal & Pine,","","I would like to order a hand-tied bouquet:"];
 STEMS.forEach(function(s){if(counts[s.id])L.push("- "+counts[s.id]+" x "+s.name+" ("+money(s.price)+" each)")});
 L.push("Wrapping: "+(o.wrap?"kraft paper ("+money(WRAP)+")":"none"));
 L.push("Handover: "+(o.deliver?"local delivery ("+money(DELIVER)+")":"I will collect"));
 if(w)L.push("Date wanted: "+new Date(w+"T12:00:00").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}));
 L.push("Total: "+money(grand())+" ("+order.length+" stems)","","Please confirm availability and the final price."+(who?"\n\nThanks,\n"+who:""));
 var m=document.getElementById("msg");m.value=L.join("\n");var b=document.getElementById("msgbox");b.hidden=false;
 if(!reduce&&window.anime)anime({targets:b,opacity:[0,1],translateY:[12,0],duration:500,easing:"easeOutQuad"});
 m.focus({preventScroll:true});b.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"})};
document.getElementById("copy").onclick=function(){var m=document.getElementById("msg"),c=document.getElementById("copied");
 function ok(){c.textContent="Copied. Paste it into an email or text."}function no(){m.focus();m.select();m.setSelectionRange(0,99999);var d=false;try{d=document.execCommand("copy")}catch(e){}c.textContent=d?"Copied. Paste it into an email or text.":"Press and hold the selected text, then choose Copy."}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(m.value).then(ok,no);else no()};
render(false);
var dt=document.getElementById("when");dt.min=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
})();
