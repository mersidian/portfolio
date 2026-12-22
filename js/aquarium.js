/* @ds-bundle: {"format":4,"namespace":"Aquarium","components":[{"name":"LandingPage"},{"name":"Tank"},{"name":"SaveShelf"},{"name":"Button"},{"name":"Dock"},{"name":"GlassPanel"},{"name":"SettingsList"}]} */
(function(){
'use strict';
var T=window.THREE, mq=window.matchMedia('(prefers-reduced-motion: reduce)');
if(T)T.ColorManagement.legacyMode=false;
function tok(n,d){return getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim()||d}
// A renderer that draws only while visible, and holds one still frame under Reduce Motion.
function stage(box,fov){
  if(!T)return null;
  var r;try{r=new T.WebGLRenderer({alpha:true,antialias:true})}catch(e){return null}
  r.outputEncoding=T.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio||1,2));
  r.domElement.setAttribute('aria-hidden','true');box.appendChild(r.domElement);
  var s=new T.Scene(),c=new T.PerspectiveCamera(fov,1,.1,80),st={r:r,scene:s,cam:c,tick:null,size:null,t:4};
  // Studio light: pale sky, blue floor, two soft boxes.
  var e=new T.Scene();
  e.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.02,.12,.35),vec3(.75,.93,1.),smoothstep(-.5,.7,h)),1.);}'})));
  [[-7,9,6,7,4],[9,5,5,2.5,7]].forEach(function(b){var m=new T.Mesh(new T.PlaneGeometry(b[3],b[4]),new T.MeshBasicMaterial({color:new T.Color(9,9,9),side:T.DoubleSide}));m.position.set(b[0],b[1],b[2]);m.lookAt(0,0,0);e.add(m)});
  var pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(e,.02).texture;pm.dispose();
  var sun=new T.DirectionalLight('#ffffff',1.3);sun.position.set(-3,6,5);s.add(sun);
  var seen=true,raf=0,last=0;
  st.draw=function(){if(st.tick)st.tick(st.t);r.render(s,c)};
  function loop(n){raf=0;if(!seen||mq.matches)return;st.t+=Math.min((n-last)/1000,.05);last=n;st.draw();raf=requestAnimationFrame(loop)}
  function go(){if(!raf&&seen&&!mq.matches){last=performance.now();raf=requestAnimationFrame(loop)}}
  function fit(){var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix();if(st.size)st.size(w,h);st.draw()}
  st.start=function(){var ro=new ResizeObserver(fit);ro.observe(box);
    var io=new IntersectionObserver(function(x){seen=x[x.length-1].isIntersecting;go()});io.observe(box);
    mq.addEventListener('change',function(){st.draw();go()});fit();go()};
  return st;
}
function rounded(w,h,d,rad,s){
  s=s||5;var n=2*s+1,g=new T.BoxGeometry(1,1,1,n,n,n).toNonIndexed(),p=g.attributes.position,q=g.attributes.normal,b=new T.Vector3(w/2-rad,h/2-rad,d/2-rad),v=new T.Vector3(),k=.5/n;
  for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);var a=Math.sign(v.x),c=Math.sign(v.y),e=Math.sign(v.z);v.set(v.x-a*k,v.y-c*k,v.z-e*k).normalize();q.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,b.x*a+v.x*rad,b.y*c+v.y*rad,b.z*e+v.z*rad)}
  return g;
}
var VERT='varying vec3 N,V,P;void main(){P=position;N=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}';
// Glass: bright rim, soft-box glint, and the curved sheen over the upper half.
function glass(o){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:o.back?T.BackSide:T.FrontSide,uniforms:{s:{value:o.size||1},g:{value:o.sheen==null?1:o.sheen},a:{value:o.alpha||1},c:{value:new T.Color(o.tint||'#2fa8dd').convertLinearToSRGB()}},vertexShader:VERT,
  fragmentShader:'uniform float s,g,a;uniform vec3 c;varying vec3 N,V,P;void main(){vec3 n=normalize(N),v=normalize(V);if(!gl_FrontFacing)n=-n;float f=pow(1.-abs(dot(n,v)),2.6);vec3 r=reflect(-v,n);float w=smoothstep(.93,.98,dot(r,normalize(vec3(-.45,.75,.5))));vec3 q=P/s;float e=q.y-.02-.16*sin((q.x-q.z)*2.4+.6);float h=g*smoothstep(0.,.012,e)*(.05+.2*smoothstep(0.,.5,e));vec3 k=mix(c,vec3(1.),clamp(.25+.75*smoothstep(-.3,.8,r.y)+w+h*2.,0.,1.));gl_FragColor=vec4(k,clamp((.05+f*.8+w*.9+h)*a,0.,1.));}'})}
function gloss(color,o){return new T.MeshPhysicalMaterial(Object.assign({color:color,roughness:.28,metalness:0,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.75},o||{}))}
function fish(color){
  var g=new T.Group(),nx=26,na=16,pos=[],col=[],ix=[],C=new T.Color(color),W=new T.Color('#fff6e8');
  for(var i=0;i<=nx;i++){var t=i/nx,rad=.27*Math.pow(Math.sin(Math.PI*Math.pow(t,.62)),.75)*(1-.25*t)+.035*t;if(i===0)rad=0;
    for(var j=0;j<=na;j++){var a=j/na*6.2832,y=Math.cos(a)*rad*1.12;pos.push(.55-t*1.02,y,Math.sin(a)*rad*.58);
      var c=C.clone().lerp(W,Math.max(0,Math.min(1,(-y/.3)*1.5-.1)));if(Math.abs(t-.36)<.055)c.copy(W);col.push(c.r,c.g,c.b);
      if(i<nx&&j<na){var k=i*(na+1)+j;ix.push(k,k+na+1,k+1,k+1,k+na+1,k+na+2)}}}
  var b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('color',new T.Float32BufferAttribute(col,3));b.setIndex(ix);b.computeVertexNormals();
  var parts=[new T.Mesh(b,gloss('#ffffff',{vertexColors:true,side:T.DoubleSide}))],fin=gloss(color,{side:T.DoubleSide,roughness:.4});
  function shape(f){var s=new T.Shape();f(s);return new T.ShapeGeometry(s,10)}
  parts.push(new T.Mesh(shape(function(s){s.moveTo(-.42,0);s.bezierCurveTo(-.55,.06,-.68,.3,-.86,.3);s.bezierCurveTo(-.8,.12,-.76,.06,-.75,0);s.bezierCurveTo(-.76,-.06,-.8,-.12,-.86,-.3);s.bezierCurveTo(-.68,-.3,-.55,-.06,-.42,0)}),fin));
  parts.push(new T.Mesh(shape(function(s){s.moveTo(.22,.24);s.bezierCurveTo(.1,.48,-.12,.46,-.26,.36);s.bezierCurveTo(-.22,.26,-.22,.2,-.25,.12);s.lineTo(.22,.2)}),fin));
  parts.push(new T.Mesh(shape(function(s){s.moveTo(.02,-.22);s.bezierCurveTo(-.06,-.4,-.18,-.4,-.26,-.34);s.lineTo(-.2,-.12)}),fin));
  parts.forEach(function(m){m.userData.o=m.geometry.attributes.position.array.slice();g.add(m)});
  [1,-1].forEach(function(z){var w=new T.Mesh(new T.SphereGeometry(.055,14,10),gloss('#ffffff'));w.position.set(.35,.065,.115*z);var p=new T.Mesh(new T.SphereGeometry(.036,12,10),gloss('#04121f'));p.position.set(.365,.068,.142*z);
    var f=new T.Mesh(shape(function(s){s.moveTo(0,0);s.bezierCurveTo(-.06,.08,-.2,.08,-.24,0);s.bezierCurveTo(-.2,-.1,-.06,-.1,0,0)}),fin);f.position.set(.12,-.07,.15*z);f.rotation.y=.6*z;g.add(w,p,f)});
  g.swim=function(t){parts.forEach(function(m){var a=m.geometry.attributes.position,o=m.userData.o;for(var i=0;i<a.count;i++){var x=o[i*3],k=Math.max(0,.3-x);a.array[i*3+2]=o[i*3+2]+Math.sin(x*4+t*7)*.11*k*k*1.6}a.needsUpdate=true})};
  g.swim(0);return g;
}

function mountTank(box,opt){
  opt=opt||{};box.classList.add('aq-tank');box.setAttribute('role','img');box.setAttribute('aria-label',opt.label||'A glass cube aquarium with three orange fish');
  if(opt.poster&&!box.querySelector('img')){var im=new Image();im.alt='';im.src=opt.poster;box.appendChild(im)}
  var st=stage(box,26);if(!st)return;box.classList.add('live');
  var s=st.scene,root=new T.Group(),S=3,H=S/2;st.cam.position.set(0,1.75,12.4);st.cam.lookAt(0,-.05,0);s.add(root);
  function add(m,o){m.renderOrder=o||0;root.add(m);return m}
  var top=.86,bot=-H+.09,I=S-.2;
  // Water
  function water(back){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:back?T.BackSide:T.FrontSide,vertexShader:VERT,fragmentShader:'varying vec3 N,V,P;void main(){float y=clamp(P.y/2.36+.5,0.,1.);vec3 k=mix(vec3(.015,.27,.62),vec3(.35,.84,.97),pow(y,.8));float f=pow(1.-abs(dot(normalize(N),normalize(V))),3.);gl_FragColor=vec4(k+f*.15,'+(back?'.86':'.1+f*.3')+');}'})}
  var wg=new T.BoxGeometry(I,top-bot,I);[1,0].forEach(function(b){var m=add(new T.Mesh(wg,water(b)),b?1:6);m.position.y=(top+bot)/2});
  var surf=add(new T.Mesh(new T.PlaneGeometry(I,I,36,36).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:'uniform float t;varying vec3 N,V;varying float h;float w(vec2 p){return .022*sin(p.x*4.+t*1.3)+.018*sin(p.y*5.-t*1.1+p.x*2.)+.01*sin((p.x+p.y)*9.+t*2.);}void main(){vec3 p=position;h=w(p.xz);p.y+=h;float e=.02;N=normalize(normalMatrix*normalize(vec3(h-w(p.xz+vec2(e,0.)),e,h-w(p.xz+vec2(0.,e)))));vec4 m=modelViewMatrix*vec4(p,1.);V=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 N,V;varying float h;void main(){vec3 v=normalize(V),n=normalize(N);vec3 r=reflect(-v,n);float w=smoothstep(.86,.97,dot(r,normalize(vec3(-.3,.8,-.5))));gl_FragColor=vec4(mix(vec3(.45,.88,.98),vec3(1.),clamp(.2+h*8.+w,0.,1.)),.62+.3*w);}'})),4);surf.position.y=top;
  // Sand, with moving caustics
  var sg=new T.BoxGeometry(I-.02,.5,I-.02,40,1,40),sp=sg.attributes.position;function dune(x,z){return .1*Math.sin(x*1.7+1)+.09*Math.cos(z*1.9-x*.8)}
  for(var i=0;i<sp.count;i++)if(sp.getY(i)>0)sp.setY(i,.18+dune(sp.getX(i),sp.getZ(i)));sg.computeVertexNormals();
  var sand=add(new T.Mesh(sg,new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:VERT,fragmentShader:'uniform float t;varying vec3 N,V,P;void main(){vec2 p=P.xz*2.6+40.,i=p;float c=1.;for(int n=0;n<4;n++){float k=t*.5*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c=pow(abs(1.17-pow(c/4.,1.4)),8.);float d=clamp(dot(normalize(N),normalize(vec3(-.3,.85,.4))),0.,1.);float up=smoothstep(.5,.8,normalize(N).y);if(P.y<.24-.24*step(.3,up)&&up<.3)d=.35+.9*P.y;vec3 k=mix(vec3(.74,.66,.48),vec3(.98,.92,.76),d);gl_FragColor=vec4(k+clamp(c,0.,1.)*vec3(.5,.55,.5)*up,1.);}'})));sand.position.y=bot+.25;
  var floor=bot+.43;
  // Plants
  var blades=[],kelp=[tok('kelp','#5fb52e'),'#8fd63f','#2f8f3a'];
  [[-.95,-.75,7,1.7],[.98,-.9,5,1.25],[-1.05,.5,3,.75]].forEach(function(c,n){for(var i=0;i<c[2];i++){var h=c[3]*(.6+.4*Math.abs(Math.sin(i*2.3+n))),g=new T.PlaneGeometry(.13,h,2,14).translate(0,h/2,0),p=g.attributes.position;
    for(var k=0;k<p.count;k++){var u=p.getY(k)/h;p.setX(k,p.getX(k)*Math.sin(Math.PI*(.12+.88*u))*(1.1-.3*u)*1.2);p.setZ(k,Math.abs(p.getX(k))*.5)}
    var m=new T.Mesh(g,gloss(kelp[(i+n)%3],{side:T.DoubleSide,roughness:.4,clearcoat:.5}));m.position.set(c[0]+Math.cos(i*2.4)*.2,floor-.08,c[1]+Math.sin(i*2.4)*.2);m.rotation.y=i*1.1;m.userData={o:p.array.slice(),h:h,k:i+n*3};blades.push(m);add(m)}});
  // Stones
  [[.62,.35,.3,'#eef6f8'],[.95,.62,.19,'#2c5f86'],[.35,.72,.14,'#cfe3ea'],[-.55,-.35,.2,'#35698f']].forEach(function(p){var m=add(new T.Mesh(new T.SphereGeometry(p[2],28,20),gloss(p[3])));m.scale.set(1.2,.72,1);m.position.set(p[0],floor+dune(p[0],p[1])+p[2]*.3-.02,p[1]);m.rotation.y=p[0]*4});
  // Fish
  var school=[[.8,.02,.12,.86,-.78,1],[.95,.42,-.1,.6,.55,1],[.85,-.38,.15,.46,5.75,-1]].map(function(d){var f=fish(tok('coral','#ff6a2b'));f.scale.setScalar(d[3]);f.d=d;return add(f)});
  // Bubbles
  var bm=glass({sheen:0,tint:'#9be6fb'}),bg=new T.SphereGeometry(1,18,14),bub=[];for(i=0;i<11;i++){var b=add(new T.Mesh(bg,bm),3);b.r=.028+.05*Math.abs(Math.sin(i*3.7));b.k=i;bub.push(b)}
  // The glass itself
  var shell=rounded(S,S,S,.13);add(new T.Mesh(shell,glass({back:1,size:S,sheen:0,alpha:.7})),2);add(new T.Mesh(shell,glass({size:S})),8);
  // Drifting cubes and orbs
  var loose=[[-2.2,1.75,-1,.42],[2.25,1.55,-.6,.3],[2.35,-1.45,.6,.46],[-2.25,-1.2,.9,.27],[-1.7,-2.05,.2,.17],[1.5,2.25,-1.5,.2]].map(function(c,n){var g=new T.Group(),geo=n===3||n===5?new T.SphereGeometry(c[3]*.62,32,24):rounded(c[3],c[3],c[3],c[3]*.12,4);
    var core=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{s:{value:c[3]}},vertexShader:VERT,fragmentShader:'uniform float s;varying vec3 N,V,P;void main(){gl_FragColor=vec4(mix(vec3(.03,.36,.72),vec3(.4,.86,.98),P.y/s+.5),.62);}'}));core.renderOrder=9;var sh=new T.Mesh(geo,glass({size:c[3]}));sh.renderOrder=10;g.add(core,sh);g.d=c;g.n=n;s.add(g);return g});
  st.tick=function(t){
    root.rotation.y=-.62+Math.sin(t*.16)*.3;root.position.y=Math.sin(t*.6)*.05;surf.material.uniforms.t.value=sand.material.uniforms.t.value=t;
    school.forEach(function(f){var d=f.d,w=d[5]*.42,a=d[4]+t*w,z=.62*d[0];f.position.set(Math.cos(a)*d[0],d[1]+Math.sin(a*2+d[4])*.12,Math.sin(a)*z+d[2]);f.rotation.y=Math.atan2(-Math.cos(a)*z*w,-Math.sin(a)*d[0]*w);f.swim(t+d[4])});
    blades.forEach(function(m){var p=m.geometry.attributes.position,o=m.userData.o,h=m.userData.h;for(var i=0;i<p.count;i++){var y=o[i*3+1],u=y/h;p.array[i*3]=o[i*3]+Math.sin(t*.9+u*2.4+m.userData.k)*.14*u*u}p.needsUpdate=true;m.geometry.computeVertexNormals()});
    bub.forEach(function(b){var u=(t*(.1+.03*Math.sin(b.k*5))+b.k*.137)%1,x=b.k%3?.62:-.55,z=b.k%3?.3:-.35;b.position.set(x+Math.sin(t*2+b.k)*.05,floor+.2+u*(top-floor-.25),z+Math.cos(t*1.7+b.k)*.05);b.scale.setScalar(b.r*(.6+.4*u))});
    loose.forEach(function(g){var d=g.d,n=g.n;g.position.set(d[0],d[1]+Math.sin(t*.5+n*1.7)*.12,d[2]);g.rotation.set(.45+t*.12+n,.6+t*.17+n*2,0)});
  };
  st.start();return {draw:st.draw};
}

// Six project objects
var SHAPES={
  drop:function(){var p=[];for(var i=0;i<=40;i++){var a=i/40*Math.PI;p.push(new T.Vector2(Math.max(0,.62*Math.sin(a)*Math.pow(Math.sin(a/2),1.6)),.85*Math.cos(a)-.08))}return new T.Mesh(new T.LatheGeometry(p.reverse(),48),gloss('#23a9e6',{roughness:.1}))},
  leaf:function(){var s=new T.Shape();s.moveTo(0,-.7);s.bezierCurveTo(.75,-.4,.6,.45,0,.85);s.bezierCurveTo(-.6,.45,-.75,-.4,0,-.7);var g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelThickness:.09,bevelSize:.07,bevelSegments:8,curveSegments:32}).center(),p=g.attributes.position;for(var i=0;i<p.count;i++){var x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)+Math.abs(x)*.35-y*y*.22)}g.computeVertexNormals();return new T.Mesh(g,gloss('#62bd2c'))},
  fish:function(){var g=new T.Group(),f=fish(tok('coral','#ff6a2b'));f.scale.setScalar(1.15);f.position.x=.16;g.add(f);g.swim=f.swim;return g},
  jelly:function(){var g=new T.Group(),m=gloss('#e9f6ff',{roughness:.12}),p=[];for(var i=0;i<=24;i++){var a=i/24*1.75;p.push(new T.Vector2(.62*Math.sin(a),.62*Math.cos(a)))}p.push(new T.Vector2(.5,-.05),new T.Vector2(0,.12));var d=new T.Mesh(new T.LatheGeometry(p.reverse(),48),m);d.position.y=.12;g.add(d);
    for(i=0;i<7;i++){var c=[],b=i/7*6.283;for(var k=0;k<8;k++)c.push(new T.Vector3(Math.cos(b)*(.36-.02*k)+Math.sin(k*1.3+i)*.05,.08-k*.12,Math.sin(b)*(.36-.02*k)+Math.cos(k*1.3+i)*.05));g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),28,.035,8),gloss('#8fdcf7')))}g.position.y=.1;var o=new T.Group();o.add(g);return o},
  ring:function(){var g=new T.Group();for(var i=0;i<8;i++)g.add(new T.Mesh(new T.TorusGeometry(.56,.21,28,20,Math.PI/4).rotateZ(i*Math.PI/4),gloss(i%2?'#ffffff':'#0b78bd')));return g},
  shell:function(){var n=260,m=24,p=[],c=[],ix=[],A=new T.Color('#fff4e2'),B=new T.Color('#e0874f');for(var i=0;i<=n;i++){var u=i/n,a=u*Math.PI*5.1,k=.62*Math.exp((u-1)*2.9),R=k*.72,r=k*.52;for(var j=0;j<=m;j++){var b=j/m*6.283,q=R+r*Math.cos(b);p.push(Math.cos(a)*q,Math.sin(a)*q,r*.85*Math.sin(b));var w=Math.max(0,Math.sin(a*7+Math.abs(Math.sin(b))*.8))*(u>.88?Math.max(0,1-(u-.88)*20):1);var C=A.clone().lerp(B,Math.min(1,w*1.6)*.9);c.push(C.r,C.g,C.b);if(i<n&&j<m){var o=i*(m+1)+j;ix.push(o,o+m+1,o+1,o+1,o+m+1,o+m+2)}}}
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();var h=new T.Mesh(g,gloss('#ffffff',{vertexColors:true,side:T.DoubleSide}));h.rotation.z=.5;var z=new T.Group();z.add(h);return z},
  // Added for this site: the leaf seen close up, a folded paper boat, and a bottle with a note in it.
  frond:function(){var n=110,m=36,p=[],c=[],ix=[],A=new T.Color('#4fa524'),B=new T.Color('#b9ea74'),C=new T.Color();
    [1,-1].forEach(function(side){var o=p.length/3;for(var i=0;i<=n;i++){var u=i/n,w=.6*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.74))),.82),y=-.74+u*1.62;for(var j=0;j<=m;j++){var v=j/m*2-1,x=v*w,rib=Math.exp(-Math.pow(x/.03,2)),d=((u*8.5-Math.abs(x)*4.4)%1+1)%1,vein=Math.exp(-Math.pow((d-.5)/.085,2))*(1-Math.pow(v,6))*(u<.95?1:0);
      p.push(x,y,Math.abs(x)*.34-y*y*.2+side*(.085*Math.sqrt(Math.max(0,1-v*v))*Math.min(1,w*4)+(side>0?rib*.022+vein*.007:0)));C.copy(A).lerp(B,Math.min(1,rib*.9+vein*.42+(1-Math.abs(v))*.1));c.push(C.r,C.g,C.b);
      if(i<n&&j<m){var k=o+i*(m+1)+j;if(side>0)ix.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);else ix.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2)}}}});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
    var z=new T.Group(),stem=new T.Mesh(new T.CylinderGeometry(.026,.04,.34,14),gloss('#7cc544'));stem.position.set(0,-.87,-.13);stem.rotation.x=-.2;z.add(new T.Mesh(g,gloss('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.34})),stem);return z},
  boat:function(){var P={b:[-1.3,.42,0],s:[1.3,.42,0],k:[-.62,-.38,0],l:[.62,-.38,0],f:[0,.1,.46],r:[0,.1,-.46],t:[0,1.02,0],c:[-.6,.04,.1],d:[.6,.04,.1],m:[-.6,.04,-.1],n:[.6,.04,-.1]},p=[];
    ['bkf','fkl','fls','brk','rlk','rsl','cdt','nmt'].join('').split('').forEach(function(q){p.push.apply(p,P[q])});
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return new T.Mesh(g,gloss('#ffffff',{side:T.DoubleSide,roughness:.75,clearcoat:0}))},
  bottle:function(){var g=new T.Group(),p=new T.SplineCurve([[.02,-1],[.3,-1],[.41,-.93],[.43,-.8],[.43,.1],[.41,.28],[.31,.46],[.18,.6],[.145,.74],[.145,.94],[.19,.97],[.19,1.06],[.15,1.09]].map(function(v){return new T.Vector2(v[0],v[1])})).getPoints(70),l=new T.LatheGeometry(p,56);
    [[{back:1,size:1.7,sheen:0,tint:'#1787c2'},1],[{size:1.7,tint:'#1787c2',alpha:1.25},3]].forEach(function(o){var m=new T.Mesh(l,glass(o[0]));m.renderOrder=o[1];g.add(m)});
    var note=new T.Group(),paper=new T.Mesh(new T.CylinderGeometry(.2,.2,1.05,36),gloss('#fff6e3',{roughness:.8,clearcoat:0})),band=new T.Mesh(new T.TorusGeometry(.203,.028,12,40).rotateX(Math.PI/2),gloss('#0b78bd'));note.add(paper,band);note.position.set(.08,-.36,0);note.rotation.z=.1;g.add(note);
    var cork=new T.Mesh(new T.CylinderGeometry(.14,.12,.34,28),gloss('#cda26a',{roughness:.85,clearcoat:0}));cork.position.y=1.1;g.add(cork);g.position.y=-.05;var o=new T.Group();o.add(g);return o}
};
function mountShelf(box,opt){
  var items=opt.items,sel=opt.selected||0;box.classList.add('aq-shelf');box.textContent='';
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
  var grid=el('div','aq-shelf-grid'),info=el('div','aq-shelf-info aq-glass');grid.setAttribute('role','group');grid.setAttribute('aria-label',opt.label||'Projects');info.setAttribute('aria-live','polite');box.append(grid,info);
  var st=stage(grid,24),obs=[];
  var btn=items.map(function(it,i){var b=el('button','control',it.name);b.type='button';b.onclick=function(){pick(i)};grid.appendChild(b);return b});
  grid.onkeydown=function(e){var cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];if(!d)return;e.preventDefault();var n=sel+d;if(n>=0&&n<items.length){pick(n);btn[n].focus()}};
  function pick(i){sel=i;var it=items[i];btn.forEach(function(b,k){b.setAttribute('aria-pressed',k===i)});info.textContent='';info.append(el('h3','object',it.name),el('p','label',it.role+', '+it.year),el('p','body',it.text));
    if(it.href){var a=el('a','control',it.link||'Open the project');a.href=it.href;info.append(a)}if(st){if(mq.matches)obs.forEach(function(o,k){o.z=k===sel?1:0});st.draw()}if(opt.onSelect)opt.onSelect(it,i)}
  if(st){
    st.cam.position.z=20;obs=items.map(function(it){var g=new T.Group();g.add((SHAPES[it.shape]||SHAPES.drop)());g.z=0;st.scene.add(g);return g});
    st.size=function(w,h){var ph=2*20*Math.tan(Math.PI*12/180),k=ph/h;obs.forEach(function(g,i){var b=btn[i];g.position.x=(b.offsetLeft+b.offsetWidth/2-w/2)*k;g.y0=-(b.offsetTop+b.offsetHeight*.44-h/2)*k;g.s=Math.min(b.offsetWidth,b.offsetHeight)*.36*k})};
    st.tick=function(t){obs.forEach(function(g,i){g.z+=((i===sel?1:0)-g.z)*.12;g.scale.setScalar((g.s||1)*(.82+.3*g.z));g.position.y=(g.y0||0)+Math.sin(t*.9+i*1.3)*.05;if(g.a==null)g.a=.35;if(!mq.matches)g.a+=i===sel?.016:(Math.round(g.a/6.2832)*6.2832+.35+Math.sin(t*.5+i)*.3-g.a)*.05;g.rotation.set(.18,g.a,.08);var c=g.children[0];if(c.swim)c.swim(t)})};
    obs[sel].z=1;pick(sel);st.start();
  }else pick(sel);
  return {select:pick};
}

// Added for this site: things that float in the water at the top of a page.
// shapes: one or more names from SHAPES. align: one element for each shape, to stand above.
// lift: how much higher each one sits, as a part of the height.
var POSE={ring:[-.92,.25,.12,1],fish:[.06,2.7,.08,1],frond:[-.62,.3,.62,1],boat:[.17,-.5,0,.74],bottle:[.25,.35,-.95,.86],jelly:[.12,.2,.06,.95]};
function mountFloat(box,opt){
  var st=stage(box,24);if(!st)return;box.classList.add('live');st.cam.position.z=20;
  var n=opt.shapes.length,aim=[0,0],now=[0,0],obs=opt.shapes.map(function(k){var g=new T.Group(),o=SHAPES[k]();g.add(o);g.o=o;g.p=POSE[k]||[0,0,0,1];st.scene.add(g);return g});
  st.size=function(w,h){var k=2*20*Math.tan(Math.PI*12/180)/h,left=box.getBoundingClientRect().left,at=[].map.call(opt.align||[],function(e){return e.getBoundingClientRect().left-left}),d=Math.min(w/n,h);
    if(at.length!==n||at[0]===at[1])at=null; // the columns are stacked, so spread the shapes evenly
    obs.forEach(function(g,i){g.s=d*(n>1?.46:.4)*g.p[3]*k;g.position.x=((at?at[i]+d*.38:w*(i+.5)/n)-w/2)*k;g.up=h*k*.012;g.y0=((opt.lift||[])[i]||0)*h*k})};
  st.tick=function(t){now[0]+=(aim[0]-now[0])*.05;now[1]+=(aim[1]-now[1])*.05;obs.forEach(function(g,i){var a=t*.9+i*1.9,p=g.p;g.scale.setScalar(g.s);g.position.y=g.y0+Math.sin(a)*g.up;
    g.rotation.set(p[0]+Math.sin(a*.8+1)*.09+now[1]*.3,p[1]+Math.sin(a*.5)*.2+now[0]*.5,p[2]+Math.sin(a*.9+.6)*.09);if(g.o.swim)g.o.swim(t)})};
  window.addEventListener('pointermove',function(e){aim=[e.clientX/innerWidth-.5,e.clientY/innerHeight-.5]},{passive:true});
  st.start();return {draw:st.draw};
}
// Added for this site: one lane for each savings goal, with one fish in each. A size is 0 to 1.
function mountPond(box,opt){
  var st=stage(box,24);if(!st)return;box.classList.add('live');st.cam.position.z=20;
  var W=1,H=1,food=[],crumb=new T.SphereGeometry(.09,12,10),bread=gloss('#f0dcae',{roughness:.6}),lanes=opt.sizes.map(function(v){var f=fish(tok('coral','#ff6a2b'));f.now=f.to=v;f.hop=0;st.scene.add(f);return f});
  st.size=function(w,h){H=2*20*Math.tan(Math.PI*12/180);W=H*w/h};
  st.tick=function(t){var L=H/lanes.length,big=Math.min(L*.98,W*.4);
    lanes.forEach(function(f,i){f.now+=(f.to-f.now)*(mq.matches?1:.045);f.hop*=.94;var way=i%2?1:-1,a=way*t*(.55-.2*f.now)+i*2.2,s=big*(.3+.7*f.now),R=W/2-s*.86,dx=-Math.sin(a)*R*way,dz=Math.cos(a)*way;
      f.scale.setScalar(s*(1+f.hop*.16));f.position.set(Math.cos(a)*R,H/2-L*(i+.5)+Math.sin(t*1.1+i*2)*L*.04+f.hop*L*.07,Math.sin(a));f.rotation.set(0,Math.atan2(-dz,dx),0);f.swim(t*(1.3-.4*f.now)+i*2)});
    food=food.filter(function(c){c.t+=.02;var f=lanes[c.i];if(c.t>=1){st.scene.remove(c.m);f.hop=1;return false}c.m.visible=c.t>0;c.m.position.lerpVectors(c.from,f.position,Math.max(0,c.t*c.t));c.m.scale.setScalar(L*.32*(1-c.t*.4));return true})};
  st.start();
  return {feed:function(i,size,none){var f=lanes[i],L=H/lanes.length;f.to=size;if(mq.matches){st.draw();return}if(none)return;
    for(var k=0;k<5;k++){var m=new T.Mesh(crumb,bread);m.visible=false;st.scene.add(m);food.push({m:m,i:i,t:-k*.13,from:new T.Vector3(f.position.x+(k-2)*L*.16,f.position.y+L*.75,.4)})}},draw:st.draw};
}
window.Aquarium={mountTank:mountTank,mountShelf:mountShelf,mountFloat:mountFloat,mountPond:mountPond};
})();
