const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const {gsap,ScrollTrigger,SplitText}=window;
if(!reduce&&gsap&&ScrollTrigger&&SplitText){
  root.classList.add('js');
  const go=()=>{
  gsap.registerPlugin(ScrollTrigger,SplitText);
  // hero words slide apart as you leave the hero
  gsap.to('.w1',{xPercent:-12,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.w2',{xPercent:10,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.w3',{xPercent:-6,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  // each manifesto word is built letter by letter, scrubbed by scroll
  document.querySelectorAll('.big').forEach(el=>{
    const s=new SplitText(el,{type:'chars',charsClass:'ch'});
    gsap.from(s.chars,{yPercent:115,rotate:8,stagger:.06,ease:'power3.out',
      scrollTrigger:{trigger:el,start:'top 92%',end:'top 35%',scrub:.6}});
  });
  gsap.utils.toArray('h2').forEach(h=>gsap.from(h.children,{xPercent:-40,opacity:.15,stagger:.15,
    scrollTrigger:{trigger:h,start:'top 90%',end:'top 70%',scrub:true}}));
  ScrollTrigger.refresh();};
  let done=false;const once=()=>{if(!done){done=true;go()}};
  document.fonts.ready.then(once);setTimeout(once,1500);
}
// WebGL backdrop: smoke-like noise, pointer light, scroll shifts the colour
(async()=>{
  // cheap devices get the CSS smoke only; three.js is never fetched
  if(reduce||matchMedia('(pointer: coarse)').matches||(navigator.hardwareConcurrency||8)<4){root.classList.add('lite');return}
  const canvas=document.getElementById('gl');
  try{
    const c=document.createElement('canvas');
    if(!(c.getContext('webgl2')||c.getContext('webgl')))return;
    const T=await import('../vendor/three.module.min.js');
    const r=new T.WebGLRenderer({canvas,antialias:false,alpha:false});
    r.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer: coarse)').matches?1:1.25));
    const u={t:{value:0},res:{value:new T.Vector2()},m:{value:new T.Vector2(.7,.7)},s:{value:0}};
    const mat=new T.ShaderMaterial({uniforms:u,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`precision highp float;uniform float t,s;uniform vec2 res,m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/res;vec2 p=uv*vec2(res.x/res.y,1.)*2.2;
vec2 q=vec2(fbm(p+vec2(0.,t*.05)),fbm(p+vec2(5.2,1.3)-t*.04));
float f=fbm(p+3.*q+vec2(s*1.5,t*.03));
vec3 blood=vec3(.14,.03,.05),ox=vec3(.48,.1,.13),steel=vec3(.18,.29,.4);
vec3 col=mix(blood,ox,smoothstep(.2,.8,f));col=mix(col,steel,smoothstep(.35,.9,q.x)*(.35+.5*s));
float d=distance(uv*vec2(res.x/res.y,1.),m*vec2(res.x/res.y,1.));
col+=vec3(.85,.34,.25)*.22*exp(-d*d*9.)*(.5+f);
col*=.75+.25*smoothstep(1.2,.2,distance(uv,vec2(.5)));
gl_FragColor=vec4(col,1.);}`});
    const sc=new T.Scene(),cam=new T.Camera();
    sc.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
    const size=()=>{r.setSize(innerWidth,innerHeight,false);const b=new T.Vector2();r.getDrawingBufferSize(b);u.res.value.copy(b)};
    size();addEventListener('resize',size);
    const tgt=new T.Vector2(.7,.7);
    const coarse=matchMedia('(pointer: coarse)').matches;
    if(!coarse)addEventListener('pointermove',e=>tgt.set(e.clientX/innerWidth,1-e.clientY/innerHeight),{passive:true});
    let run=true,vis=true,on=false;const go2=()=>{const w=run&&vis;if(w&&!on){on=true;requestAnimationFrame(loop)}};
    document.addEventListener('visibilitychange',()=>{run=!document.hidden;go2()});
    addEventListener('orientationchange',()=>setTimeout(size,200));
    // canvas is fixed so watch the hero: stop drawing once it has scrolled away
    new IntersectionObserver(e=>{vis=e[0].isIntersecting;go2()}).observe(document.querySelector('.hero')||canvas);
    let last=0;
    const loop=(now=0)=>{if(!(run&&vis)){on=false;return}
      if(now-last<22){requestAnimationFrame(loop);return}last=now;u.t.value=now/1000;
      if(coarse)tgt.set(.5+.3*Math.cos(now/5000),.5+.25*Math.sin(now/7000));u.m.value.lerp(tgt,.06);
      const mx=document.body.scrollHeight-innerHeight;u.s.value=mx>0?scrollY/mx:0;
      r.render(sc,cam);requestAnimationFrame(loop)};
    root.classList.add('gl-on');on=true;requestAnimationFrame(loop);
  }catch(e){root.classList.remove('gl-on')}
})();
