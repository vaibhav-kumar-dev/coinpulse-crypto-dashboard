import{A as e,C as t,D as n,E as r,M as i,N as a,O as o,S as ee,T as te,_ as s,a as ne,b as c,c as re,d as l,f as ie,g as ae,h as u,i as oe,j as se,k as ce,l as le,m as ue,n as de,o as fe,p as d,r as f,s as pe,t as me,u as p,v as he,w as m,x as h,y as ge}from"./coin-BhS5m3ip.js";var g=1.6,_={dark:{land:`#c8ff3d`,sea:`#2de2e6`,arcs:[`#c8ff3d`,`#2de2e6`],hud:`#c8ff3d`,hudOpacity:.2,glow:`#2de2e6`,glowOpacity:.55,pointOpacity:1,blending:2,env:.55,lightA:`#c8ff3d`,lightB:`#2de2e6`},light:{land:`#3d6a00`,sea:`#07788b`,arcs:[`#07788b`,`#4f8a00`],hud:`#12140f`,hudOpacity:.16,glow:`#b9f227`,glowOpacity:.32,pointOpacity:.9,blending:1,env:1,lightA:`#b9f227`,lightB:`#4fd6e0`}},_e=`
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aLand;
  attribute float aPhase;
  varying float vAlpha;
  varying float vLand;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    float facing = smoothstep(-0.3, 0.5, n.z);
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.7 + aPhase * 6.2831);
    vAlpha = mix(0.1, 1.0, facing) * mix(0.42, 1.0, aLand) * twinkle;
    vLand = aLand;
    gl_PointSize = uSize * mix(0.7, 1.3, aLand) * uPixelRatio * (10.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`,ve=`
  uniform vec3 uLand;
  uniform vec3 uSea;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vLand;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, d);
    gl_FragColor = vec4(mix(uSea, uLand, vLand), a * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`,ye=`
  varying float vX;
  void main() {
    vX = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,be=`
  uniform float uHead;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vX;
  void main() {
    float tail = 0.42;
    float trail = smoothstep(uHead - tail, uHead, vX) * step(vX, uHead);
    float hot = smoothstep(uHead - 0.05, uHead, vX) * step(vX, uHead);
    float a = 0.07 + trail * 0.9 + hot;
    gl_FragColor = vec4(uColor * (1.0 + hot * 0.8), clamp(a, 0.0, 1.0) * uOpacity);
    #include <colorspace_fragment>
  }
`;function xe(e){return Math.sin(e.x*3.1+1.3)*Math.sin(e.y*2.6+.4)*Math.sin(e.z*3.4+2.1)+.55*Math.sin(e.x*6.3+e.z*4.9+.7)*Math.sin(e.y*5.1-1.2)+.25*Math.sin(e.z*9.7+e.y*7.3)>.08}async function v(f){await de();let{canvas:v}=f,y=window.matchMedia(`(max-width: 767px)`).matches,Se=y||fe(),b=ne(v),x=new o,S=re(b);x.environment=S;let C=new t(32,1,.1,100);C.position.set(0,0,12);let Ce=new le(0xffffff,.35),w=new ue(0xffffff,1.6);w.position.set(3,4,6);let T=new m(0xc8ff3d,18,14);T.position.set(-3.5,2.2,3);let E=new m(3007206,16,14);E.position.set(3.5,-1.8,2.5),x.add(Ce,w,T,E);let D=new s,O=new s;O.rotation.z=.32,D.add(O),x.add(D);let k=[S],A=Se?1600:2600,j=new Float32Array(A*3),M=new Float32Array(A),N=new Float32Array(A),P=[],we=Math.PI*(3-Math.sqrt(5));for(let e=0;e<A;e++){let t=1-e/(A-1)*2,n=Math.sqrt(1-t*t),r=we*e,i=new a(Math.cos(r)*n,t,Math.sin(r)*n),o=xe(i);i.multiplyScalar(g),j.set([i.x,i.y,i.z],e*3),M[e]=+!!o,N[e]=Math.random(),o&&e%3==0&&P.push(i)}let F=new l;F.setAttribute(`position`,new p(j,3)),F.setAttribute(`aLand`,new p(M,1)),F.setAttribute(`aPhase`,new p(N,1));let I=new ce({vertexShader:_e,fragmentShader:ve,uniforms:{uTime:{value:0},uSize:{value:y?4.2:4.6},uPixelRatio:{value:b.getPixelRatio()},uLand:{value:new d},uSea:{value:new d},uOpacity:{value:1}},transparent:!0,depthWrite:!1});O.add(new te(F,I)),k.push(F,I);let L=new he({transparent:!0,depthWrite:!1}),R=(e,t=128)=>{let n=[];for(let r=0;r<t;r++){let i=r/t*Math.PI*2;n.push(Math.cos(i)*e,0,Math.sin(i)*e)}let r=new l;return r.setAttribute(`position`,new ae(n,3)),k.push(r),r},Te=new c(R(g*1.04),L),z=new c(R(g*1.04),L);z.rotation.x=Math.PI/2,O.add(Te,z),k.push(L);let B=new ie(oe(0,.62)),V=new se({map:B,transparent:!0,depthWrite:!1}),H=new e(V);H.scale.setScalar(g/.62*2*1.02),H.renderOrder=-2,D.add(H),k.push(B,V);let U=[],W=[],G=new n(.06,.08,32);k.push(G);let K=()=>P[Math.floor(Math.random()*P.length)]??new a(0,g,0);function Ee(){let e=K(),t=K();for(let n=0;n<12;n++){let n=e.angleTo(t);if(n>.6&&n<2.3)break;e=K(),t=K()}let n=e.angleTo(t),a=e.clone().add(t).normalize().multiplyScalar(g*(1.25+n*.3)),o=new r(e.clone().multiplyScalar(1.01),a,t.clone().multiplyScalar(1.01));return{geo:new i(o,48,y?.011:.009,5,!1),end:t.clone().multiplyScalar(1.01)}}let De=Se?9:12;for(let e=0;e<De;e++){let{geo:e,end:t}=Ee(),n=new ce({vertexShader:ye,fragmentShader:be,uniforms:{uHead:{value:0},uColor:{value:new d},uOpacity:{value:1}},transparent:!0,depthWrite:!1,side:2}),r=new h(e,n);O.add(r),U.push({mesh:r,head:.25+Math.random()*.9,speed:.35+Math.random()*.3,wait:0,end:t,pinged:!1})}function Oe(e,t,n){let r=new ee({color:t,transparent:!0,depthWrite:!1,side:2,blending:X.blending}),i=new h(G,r);i.position.copy(e),i.lookAt(e.clone().multiplyScalar(2)),O.add(i),W.push({mesh:i,born:n})}let ke=[{radius:2.45,tilt:new u(.42,0,.18),speed:.22,phase:.4,rock:0},{radius:2.75,tilt:new u(-.3,0,-.26),speed:.17,phase:2.2,rock:1.3},{radius:2.3,tilt:new u(.18,0,-.5),speed:.26,phase:3.9,rock:2.6},{radius:2.9,tilt:new u(-.12,0,.42),speed:.14,phase:5.3,rock:3.7}],q=new s;D.add(q);let J=new ge({dashSize:.06,gapSize:.07,transparent:!0,depthWrite:!1});k.push(J);let Y=f.coins.slice(0,ke.length).map((e,t)=>{let n=ke[t],r=me(e,y?.4:.36,y?.08:.07,f.dark);q.add(r.group);let i=new c(R(n.radius,160),J);return i.computeLineDistances(),i.rotation.copy(n.tilt),q.add(i),k.push(r),{coin:r,...n}}),X=_.dark,Z=[new d,new d];function Ae(e){X=e?_.dark:_.light;let t=I.uniforms;t.uLand.value.set(X.land),t.uSea.value.set(X.sea),t.uOpacity.value=X.pointOpacity,I.blending=X.blending,I.needsUpdate=!0,Z[0].set(X.arcs[0]),Z[1].set(X.arcs[1]),U.forEach((e,t)=>{e.mesh.material.uniforms.uColor.value.copy(Z[t%2]),e.mesh.material.blending=X.blending,e.mesh.material.needsUpdate=!0}),L.color.set(X.hud),L.opacity=X.hudOpacity,J.color.set(X.hud),J.opacity=X.hudOpacity*1.3,V.color.set(X.glow),V.opacity=X.glowOpacity,V.blending=X.blending,V.needsUpdate=!0,T.color.set(X.lightA),E.color.set(X.lightB),x.environmentIntensity=X.env,Y.forEach(t=>t.coin.setTheme(e))}Ae(f.dark);let je=()=>{let e=v.clientWidth||1,t=v.clientHeight||1;b.setSize(e,t,!1),C.aspect=e/t;let n=Math.tan(C.fov/2*Math.PI/180),r=2.25/n,i=3.35/(n*C.aspect);C.position.z=Math.max(r,i)*1.04,C.updateProjectionMatrix()};je();let Me=new ResizeObserver(()=>{je(),$.redraw()});Me.observe(v);let Q={x:0,y:0},Ne=e=>{e.pointerType===`mouse`&&(Q.x=e.clientX/window.innerWidth*2-1,Q.y=e.clientY/window.innerHeight*2-1)};f.reducedMotion||window.addEventListener(`pointermove`,Ne,{passive:!0});let Pe=!1,Fe=new a,$=pe({canvas:v,renderer:b,frame:(e,t)=>{let n=performance.now();I.uniforms.uTime.value=e,O.rotation.y=e*.09,D.rotation.x+=(Q.y*.16-D.rotation.x)*Math.min(1,t*3),D.rotation.y+=(Q.x*.3-D.rotation.y)*Math.min(1,t*3);for(let n of U)if(n.wait>0){if(n.wait-=t,n.wait<=0){n.mesh.geometry.dispose();let e=Ee();n.mesh.geometry=e.geo,n.end=e.end,n.head=0,n.pinged=!1}}else n.head+=t*n.speed,!n.pinged&&n.head>=1&&(n.pinged=!0,t>0&&Oe(n.end,n.mesh.material.uniforms.uColor.value,e)),n.head>1.45&&(n.wait=.2+Math.random()*1.4),n.mesh.material.uniforms.uHead.value=n.head;for(let t=W.length-1;t>=0;t--){let n=W[t],r=(e-n.born)/1.1;r>=1?(O.remove(n.mesh),n.mesh.material.dispose(),W.splice(t,1)):(n.mesh.scale.setScalar(1+r*3.5),n.mesh.material.opacity=1-r)}for(let t of Y){let r=t.phase+e*t.speed;Fe.set(Math.cos(r)*t.radius,0,Math.sin(r)*t.radius).applyEuler(t.tilt),t.coin.group.position.copy(Fe),t.coin.group.rotation.set(.12+Math.sin(e*.5+t.rock)*.1,Math.sin(e*.55+t.rock)*1.05,Math.sin(e*.4+t.rock)*.12),t.coin.update(n)}b.render(x,C),Pe||(Pe=!0,f.onReady?.())},stillAt:f.reducedMotion?7.5:void 0});return{pulse(e,t){f.reducedMotion||Y[e]?.coin.pulse(t)},setTheme(e){Ae(e),$.redraw()},dispose(){$.stop(),Me.disconnect(),window.removeEventListener(`pointermove`,Ne),U.forEach(e=>{e.mesh.geometry.dispose(),e.mesh.material.dispose()}),W.forEach(e=>e.mesh.material.dispose()),k.forEach(e=>e.dispose()),b.dispose()}}}export{f as artFor,v as createHoloScene};