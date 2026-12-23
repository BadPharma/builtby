(function(){
var P=PetalProducts,C=PetalCart,$=function(i){return document.getElementById(i)};
var SK="petal-shop-stock",CK="petal-shop-cart";
function initial(){var s={};P.forEach(function(p){p.variants.forEach(function(v){s[C.key(p.id,v.id)]=v.stock})});return s}
function read(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v&&typeof v==="object"?v:d}catch(e){return d}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var stock=read(SK,initial()),cart=read(CK,{}),filter="all",sort="feat";
// keep only items that still exist and fit the shelf (storage can be stale or edited)
(function(){var s=initial();for(var k in s)if(typeof stock[k]!=="number")stock[k]=s[k];var c={};for(var k2 in cart)if(k2 in s&&cart[k2]>0&&cart[k2]<=stock[k2])c[k2]=cart[k2];cart=c})();
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function live(m){$("live").textContent=m}
function save(){write(SK,stock);write(CK,cart)}

// drawings: hand-made SVG, one per product
function art(a,c){
var s='stroke="#1D2B64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"',g='<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><g fill="none" '+s+'>';
if(a==="bouquet")g+='<path d="M100 120 L70 185 L130 185 Z" fill="#E6D3B0"/><path d="M100 120 C 90 90 70 70 60 55 M100 120 C 100 85 100 60 100 40 M100 120 C 112 90 130 70 142 56"/><circle cx="60" cy="50" r="16" fill="'+c+'"/><circle cx="100" cy="36" r="18" fill="#F7F9FC"/><circle cx="142" cy="52" r="16" fill="#FFB9A3"/><path d="M100 120 C 80 105 62 100 48 104 M100 120 C 120 104 138 100 152 104" stroke="#2f6b3a"/>';
else if(a==="bundle")g+='<path d="M100 190 L100 90 M92 190 L84 96 M108 190 L116 96 M84 190 L70 108 M116 190 L130 108" /><g fill="'+c+'"><ellipse cx="100" cy="74" rx="7" ry="24"/><ellipse cx="82" cy="82" rx="6" ry="20"/><ellipse cx="118" cy="82" rx="6" ry="20"/><ellipse cx="68" cy="94" rx="6" ry="17"/><ellipse cx="132" cy="94" rx="6" ry="17"/></g><path d="M80 150 H120 M82 158 H118" stroke="#FFB9A3" stroke-width="7"/>';
else if(a==="vase")g+='<path d="M80 40 H120 C 118 60 150 80 150 130 C 150 165 128 180 100 180 C 72 180 50 165 50 130 C 50 80 82 60 80 40 Z" fill="'+c+'"/><path d="M92 40 C 90 20 80 14 70 10 M108 40 C 110 20 124 14 136 12" stroke="#2f6b3a"/><circle cx="68" cy="10" r="6" fill="#B8A4EE"/><circle cx="138" cy="12" r="6" fill="#FFB9A3"/><path d="M70 120 C 80 140 120 140 130 120" />';
else if(a==="wreath")g+='<circle cx="100" cy="100" r="62" /><g fill="'+c+'"><ellipse cx="100" cy="38" rx="9" ry="20"/><ellipse cx="144" cy="56" rx="9" ry="20" transform="rotate(45 144 56)"/><ellipse cx="162" cy="100" rx="9" ry="20" transform="rotate(90 162 100)"/><ellipse cx="144" cy="144" rx="9" ry="20" transform="rotate(135 144 144)"/><ellipse cx="100" cy="162" rx="9" ry="20"/><ellipse cx="56" cy="144" rx="9" ry="20" transform="rotate(45 56 144)"/><ellipse cx="38" cy="100" rx="9" ry="20" transform="rotate(90 38 100)"/><ellipse cx="56" cy="56" rx="9" ry="20" transform="rotate(135 56 56)"/></g><path d="M84 168 L100 150 L116 168 L100 180 Z" fill="#FFB9A3"/>';
else if(a==="packet")g+='<rect x="52" y="30" width="96" height="140" rx="6" fill="'+c+'"/><path d="M52 30 L100 48 L148 30"/><circle cx="100" cy="100" r="22" fill="#F7F9FC"/><path d="M100 78 V122 M78 100 H122 M84 84 L116 116 M116 84 L84 116" stroke="#B8A4EE"/><path d="M68 150 H132" />';
else g+='<rect x="64" y="46" width="72" height="116" rx="4" fill="'+c+'"/><path d="M64 66 H136 M64 56 L72 46 M136 56 L128 46"/><path d="M82 112 C 90 90 110 90 118 112 C 110 134 90 134 82 112 Z" fill="#F7F9FC"/><path d="M100 96 V128"/>';
return g+'</g></svg>'}

function fromPence(p){var m=1e9;p.variants.forEach(function(v){if(v.pence<m)m=v.pence});return m}
function totalLeft(p){var n=0;p.variants.forEach(function(v){n+=C.left(stock,C.key(p.id,v.id),cart)});return n}
function badge(n){return n<=0?'<span class="badge out">Sold out</span>':n<=3?'<span class="badge">Only '+n+' left</span>':'<span class="badge ok">In stock</span>'}

function render(){
var list=P.filter(function(p){return filter==="all"||p.type===filter});
if(sort==="lo")list=list.slice().sort(function(a,b){return fromPence(a)-fromPence(b)});if(sort==="hi")list=list.slice().sort(function(a,b){return fromPence(b)-fromPence(a)});
$("grid").innerHTML=list.map(function(p){var n=totalLeft(p),multi=p.variants.length>1;
return '<li><div class="card"><button type="button" class="art" data-open="'+p.id+'" tabindex="-1" aria-hidden="true" style="background:'+p.c+'33">'+art(p.art,p.c)+'</button><div class="body"><button type="button" class="open" data-open="'+p.id+'">'+esc(p.name)+'</button><p class="price">'+(multi?"From ":"")+C.fmt(fromPence(p))+'</p>'+badge(n)+'<button type="button" class="btn go" data-open="'+p.id+'"'+(n<=0?' aria-disabled="true"':'')+'>'+(n<=0?'View':'Choose options')+'</button></div></div></li>'}).join("")||'<li>Nothing in this section.</li>';
$("cartcount").textContent=C.items(cart);
}

var cur=null;
function openPdp(id){cur=P.filter(function(p){return p.id===id})[0];if(!cur)return;
var first=null;cur.variants.forEach(function(v){if(!first&&C.left(stock,C.key(cur.id,v.id),cart)>0)first=v.id});
var html='<div class="pdp"><div class="art" style="background:'+cur.c+'33">'+art(cur.art,cur.c)+'</div><div><h2 id="pdp-h">'+esc(cur.name)+'</h2><p>'+esc(cur.blurb)+'</p><p class="price" id="pdpprice"></p><form id="pf"><fieldset><legend>'+(cur.variants.length>1?'Option':'Size')+'</legend>'+
cur.variants.map(function(v){var l=C.left(stock,C.key(cur.id,v.id),cart);return '<label class="opt'+(l<=0?' gone':'')+'"><input type="radio" name="v" value="'+v.id+'"'+(l<=0?' disabled':'')+(v.id===first?' checked':'')+'> '+esc(v.label)+' ('+C.fmt(v.pence)+')'+(l<=0?' sold out':l<=3?', '+l+' left':'')+'</label>'}).join("")+
'</fieldset><p class="err" id="pdperr" role="alert"></p><button type="submit" class="btn"'+(first?'':' disabled')+'>'+(first?'Add to cart':'Sold out')+'</button></form></div></div>';
$("pdpbody").innerHTML=html;$("pdp").setAttribute("aria-labelledby","pdp-h");
$("pf").onsubmit=function(e){e.preventDefault();var v=$("pf").elements.v.value,k=C.key(cur.id,v),n=C.add(cart,stock,k,1);
if(n===cart){$("pdperr").textContent="That is all we have of this one.";return}cart=n;save();render();live(cur.name+" added to the cart.");$("pdp").close();drawCart();$("cart").showModal()};
$("pdp").showModal()}

function drawCart(){var rows=Object.keys(cart);
$("lines").innerHTML=rows.length?rows.map(function(k){var a=k.split(":"),p=P.filter(function(x){return x.id===a[0]})[0],v=p.variants.filter(function(x){return x.id===a[1]})[0];
return '<li><div><div class="nm">'+esc(p.name)+'</div><div class="vr">'+esc(v.label)+' &middot; '+C.fmt(v.pence)+'</div></div><div class="qty"><button type="button" data-q="'+k+'" data-d="-1" aria-label="One fewer '+esc(p.name)+'">&minus;</button><span aria-live="polite">'+cart[k]+'</span><button type="button" data-q="'+k+'" data-d="1" aria-label="One more '+esc(p.name)+'"'+(C.left(stock,k,cart)<=0?' disabled':'')+'>+</button></div></li>'}).join(""):'<li class="empty">Your cart is empty.</li>';
$("subtotal").textContent=C.fmt(C.subtotal(P,cart));$("tocheckout").disabled=!rows.length;$("cartcount").textContent=C.items(cart)}

function openCheckout(){
function summary(m){var sub=C.subtotal(P,cart),d=C.delivery(m,sub);return '<ul>'+Object.keys(cart).map(function(k){var a=k.split(":"),p=P.filter(function(x){return x.id===a[0]})[0],v=p.variants.filter(function(x){return x.id===a[1]})[0];return '<li><span>'+cart[k]+' &times; '+esc(p.name)+' ('+esc(v.label)+')</span><span>'+C.fmt(v.pence*cart[k])+'</span></li>'}).join("")+'</ul><div class="tot"><span>Subtotal</span><span>'+C.fmt(sub)+'</span></div><div class="tot" style="border:0;margin:0;padding:0;font-size:1rem"><span>Delivery</span><span>'+(m==="deliver"?(d?C.fmt(d):"Free"):"Collection")+'</span></div><div class="tot"><span>Total</span><span id="grand">'+C.fmt(sub+d)+'</span></div>'}
$("cobody").innerHTML='<h2 id="co-h">Checkout</h2><div class="note">Demo checkout. It asks for no card details, sends nothing and stores nothing outside this browser.</div><div class="co"><form id="cf" novalidate><fieldset><legend>Contact</legend><label class="fld">Your name<input id="nm" autocomplete="name"></label><label class="fld">Email<input id="em" type="email" autocomplete="email"></label></fieldset><fieldset><legend>How you get it</legend><label class="opt"><input type="radio" name="m" value="collect" checked> Collect from the shop (free)</label><label class="opt"><input type="radio" name="m" value="deliver"> Local delivery (&pound;5.00, free over &pound;40)</label></fieldset><label class="fld">Date wanted<input id="dt" type="date"></label><p class="err" id="cerr" role="alert"></p><button type="submit" class="btn">Place demo order</button></form><div class="sum" id="sum">'+summary("collect")+'</div></div>';
var d=new Date();d.setDate(d.getDate()+1);$("dt").min=d.toISOString().slice(0,10);$("dt").value=$("dt").min;
$("cf").onchange=function(){$("sum").innerHTML=summary($("cf").elements.m.value)};
$("cf").onsubmit=function(e){e.preventDefault();var nm=$("nm").value.trim(),em=$("em").value.trim(),dt=$("dt").value,m=$("cf").elements.m.value,err=[];
if(!nm)err.push("Add your name.");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))err.push("Add a valid email address.");if(!dt||dt<$("dt").min)err.push("Pick a date from tomorrow.");
if(err.length){$("cerr").textContent=err.join(" ");return}
var sub=C.subtotal(P,cart),tot=sub+C.delivery(m,sub),n=C.items(cart);stock=C.commit(cart,stock);cart={};save();render();drawCart();
$("cobody").innerHTML='<div class="done"><h2 id="co-h">Demo order placed</h2><p>Thank you, '+esc(nm)+'. In a real shop, a confirmation for '+n+' item'+(n===1?'':'s')+' (total '+C.fmt(tot)+') would be emailed to '+esc(em)+'.</p><p class="note">This was a demo. Nothing was sent or charged. The stock counts on the shop page went down, which is what a real order would do.</p><button type="button" class="btn" id="back">Back to the shop</button></div>';
$("back").onclick=function(){$("checkout").close()};$("back").focus()};
$("checkout").showModal()}

document.addEventListener("click",function(e){var t=e.target.closest("[data-open],[data-q]");if(!t)return;
if(t.dataset.open){openPdp(t.dataset.open);return}
var n=C.add(cart,stock,t.dataset.q,+t.dataset.d);if(n!==cart){cart=n;save();drawCart();render()}});
$("filters").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;filter=b.dataset.f;[].forEach.call($("filters").children,function(x){x.setAttribute("aria-pressed",x===b)});render();live("Showing "+b.textContent+".")});
$("sort").onchange=function(){sort=this.value;render()};
$("cartbtn").onclick=function(){drawCart();$("cart").showModal()};
$("tocheckout").onclick=function(){$("cart").close();openCheckout()};
$("reset").onclick=function(){stock=initial();cart={};save();render();drawCart();live("Shelves put back to the starting stock.")};
render();drawCart();
})();
