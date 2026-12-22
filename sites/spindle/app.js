(function(){
  var root=document.documentElement;
  var cards=document.querySelectorAll('.card');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach(function(c){c.addEventListener('click',function(){
    if(c.dataset.dragged){return;}
    var on=c.getAttribute('aria-pressed')==='true';
    c.setAttribute('aria-pressed',String(!on));
  });});
  if(!window.gsap||!window.Draggable||!window.InertiaPlugin){return;}
  root.classList.add('js');
  cards.forEach(function(c){c.setAttribute('role','button');c.tabIndex=0;c.setAttribute('aria-pressed','false');
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click();}});});
  gsap.registerPlugin(Draggable,InertiaPlugin);
  var view=document.getElementById('crateView'),strip=document.getElementById('sleeves');
  var min=function(){return Math.min(0,view.clientWidth-32-strip.scrollWidth);};
  var d=Draggable.create(strip,{
    type:'x',inertia:!reduce,edgeResistance:.85,dragClickables:true,allowContextMenu:true,
    bounds:{minX:min(),maxX:0},
    onDragStart:function(){cards.forEach(function(c){c.dataset.dragged='1';});},
    onDragEnd:function(){setTimeout(function(){cards.forEach(function(c){delete c.dataset.dragged;});},60);},
    onThrowComplete:function(){}
  })[0];
  // tilt sleeves with velocity for a thrown feel
  if(!reduce){
    var q=gsap.quickTo(strip,'skewX',{duration:.4,ease:'power3.out'});
    gsap.ticker.add(function(){
      var v=InertiaPlugin.getVelocity(strip,'x')||0;
      q(Math.max(-6,Math.min(6,v/-400)));
    });
  }
  function step(dir){var w=strip.firstElementChild.offsetWidth+18;var x=Math.max(min(),Math.min(0,gsap.getProperty(strip,'x')-dir*w));gsap.to(strip,{x:x,duration:reduce?0:.5,ease:'power3.out',onUpdate:function(){d.update();}});}
  document.getElementById('prev').addEventListener('click',function(){step(-1);});
  document.getElementById('next').addEventListener('click',function(){step(1);});
  addEventListener('resize',function(){d.applyBounds({minX:min(),maxX:0});});
  // keyboard: bring focused sleeve into view
  strip.addEventListener('focusin',function(e){
    var li=e.target.closest('.sleeve');if(!li){return;}
    var x=gsap.getProperty(strip,'x'),l=li.offsetLeft+x,r=l+li.offsetWidth,w=view.clientWidth-32,nx=x;
    if(l<0){nx=x-l;}else if(r>w){nx=x-(r-w);}
    nx=Math.max(min(),Math.min(0,nx));
    gsap.to(strip,{x:nx,duration:reduce?0:.4,onComplete:function(){d.update();}});
  });
  if(!reduce){gsap.from('.hero h1 span',{y:60,rotate:-2,opacity:0,duration:.7,stagger:.12,ease:'back.out(1.6)',clearProps:'all'});}
})();
