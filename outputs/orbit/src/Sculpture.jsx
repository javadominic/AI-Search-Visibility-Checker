import React,{useEffect,useRef} from 'react'
import gsap from 'gsap'

export default function Sculpture({busy}){
 const canvas=useRef(), speed=useRef({rate:1})
 useEffect(()=>{gsap.to(speed.current,{rate:busy?3:1,duration:.8,overwrite:true})},[busy])
 useEffect(()=>{
  const el=canvas.current, reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let dispose,disposed=false
  async function init(){
   const T=await import('three')
   if(disposed)return
   let renderer
   try{renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'})}catch{return}
   const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.15,3.15,3.15,-3.15,.01,40)
   camera.position.z=12
   // A closed trefoil with a finely fluted surface and a warm, anisotropic studio reflection.
   class Knot extends T.Curve{
    getPoint(u){
     let a=u*Math.PI*2
     return new T.Vector3(Math.sin(a)+1.52*Math.sin(2*a),Math.cos(a)-1.52*Math.cos(2*a),-1.03*Math.sin(3*a)).multiplyScalar(.83)
    }
   }
   const curve=new Knot(), segments=1100,sides=68
   const tube=new T.TubeGeometry(curve,segments,.62,sides,true)
   const material=new T.ShaderMaterial({
   vertexShader:`
   varying vec3 p,n,t; varying vec2 coord;
   void main(){
    coord=uv;
    vec3 dir=normalize(cross(normal,vec3(0,0,1)));
    p=(modelViewMatrix*vec4(position,1.)).xyz;
    n=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*vec4(p,1.);
   }`,
   fragmentShader:`
   varying vec3 p,n; varying vec2 coord;
   float band(float d,float width){return exp(-d*d/width);}
   void main(){
     vec3 N=normalize(n);
     float u=coord.x*290.*6.283185;
     float shade=smoothstep(-1.45,.35,p.z+12.);
     float rib=sin(u)+.26*sin(2.*u);
     vec3 axis=normalize(dFdx(p)*dFdy(coord.y)-dFdy(p)*dFdx(coord.y));
     float power=1.-smoothstep(2.1,5.7,fwidth(u));
     N=normalize(N+axis*rib*.16*power);
     vec3 eye=vec3(0.,0.,1.);
     vec3 R=reflect(-eye,N);
     float wave=sin(coord.x*18.84956+1.3);
     float fres=pow(1.-abs(N.z),1.35);
     float a=dot(N,normalize(vec3(-.38,.85,.5)));
     float mixHue=smoothstep(-1.25,1.22,-.76*p.x+.79*p.y-.41*wave-.37);
     vec3 low=mix(vec3(.99,.212,.052),vec3(.38,.145,.76),mixHue);
     vec3 mid=mix(vec3(1.,.455,.135),vec3(.745,.59,1.),mixHue);
     vec3 light=mix(vec3(1.,.836,.655),vec3(.992,.842,.975),mixHue);
     vec3 color=mix(low,mid,smoothstep(-.32,.7,a));
     color=mix(color,light,smoothstep(.34,1.08,a+.2*R.x));
     color=mix(color,vec3(1.,.65,.763),.5*band(mixHue-.54,.056));
     color=mix(color,vec3(.55,.045,.105)+vec3(.03,.02,.32)*mixHue, .74*(1.-shade)*(.9-.34*N.y));
     float glare=band(R.y+.15*R.x-.3,.034)*.52+band(R.y+.15*R.x-.54,.003)*.41;
     glare+=band(R.x-.45,.037)*smoothstep(.1,.86,R.z)*.46;
     glare+=band(R.y+.69,.009)*.28;
     color=mix(color,vec3(1.,.96,.93),clamp(glare*(.40+.6*shade),0.,1.));
     color+=.086*cos(u)*power+.022*cos(u*2.)*power;
     color=mix(color,vec3(1.,.90,.87),fres*.69);
     color+=vec3(.04,.015,.0)*sin(u)*power;
     color+=.017*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5);
     gl_FragColor=vec4(color,1.);
   }`})
   const mesh=new T.Mesh(tube,material)
   scene.add(mesh)
   const mouse={x:0,y:0}
   function pointer(e){if(!reduced.matches)gsap.to(mouse,{x:(e.clientX/innerWidth-.5)*.32,y:(e.clientY/innerHeight-.5)*.32,duration:1.3,overwrite:true,ease:'power2.out'})}
   function resize(){
    let pixels=Math.min(1150,Math.floor(el.offsetWidth*Math.max(1.7,devicePixelRatio)))
    if(pixels)renderer.setSize(pixels,pixels,false)
   }
   let time=0,visible=true,last=0
   function draw(now=0){
    if(!visible||document.hidden)return
    time+=Math.min((now-last)*.001,.055)*speed.current.rate
    last=now
    mesh.rotation.set(.14+mouse.y+.105*Math.sin(time*.47),-.13+mouse.x+.15*Math.sin(time*.42),-.61+.10*Math.sin(time*.38))
    mesh.position.y=.07+.045*Math.sin(time*.8)
    renderer.render(scene,camera)
   }
   const ro=new ResizeObserver(()=>{resize();draw()})
   const io=new IntersectionObserver(([e])=>visible=e.isIntersecting)
   ro.observe(el);io.observe(el)
   resize();draw()
   el.style.opacity='1';el.parentElement.classList.add('rendered')
   const ticker=()=>{const now=performance.now();if(!reduced.matches&&now-last>31)draw(now)}
   gsap.ticker.add(ticker);window.addEventListener('pointermove',pointer)
   dispose=()=>{gsap.ticker.remove(ticker);gsap.killTweensOf(mouse);window.removeEventListener('pointermove',pointer);ro.disconnect();io.disconnect();tube.dispose();material.dispose();renderer.dispose()}
  }
  init().catch(()=>{})
  return ()=>{disposed=true;dispose?.()}
 },[])
 return <div className="art" aria-hidden="true">
  <svg className="orbits" viewBox="0 0 660 500" fill="none"><g stroke="currentColor" strokeWidth=".9">
   <ellipse cx="330" cy="248" rx="310" ry="117" transform="rotate(-24 330 248)"/>
   <ellipse cx="330" cy="248" rx="257" ry="176" strokeDasharray="3 6" transform="rotate(24 330 248)"/>
   </g><g fill="var(--accent)"><circle cx="53" cy="350" r="4"/><circle cx="571" cy="98" r="5"/></g>
   <path d="M117 75Q117 88 104 88Q117 88 117 101Q117 88 130 88Q117 88 117 75" fill="#ff8149"/>
   <path d="M542 343Q542 353 532 353Q542 353 542 363Q542 353 552 353Q542 353 542 343" fill="#9675d9"/>
  </svg>
  <div className="shadow"/><div className="object"><canvas ref={canvas}/></div>
 </div>
}
