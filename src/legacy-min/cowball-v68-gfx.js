(function(){"use strict";function et(p,r,t){return p<r?r:p>t?t:p}function _t(p){return p-Math.floor(p)}function St(p,r,t){const m=et((t-p)/(r-p),0,1);return m*m*(3-2*m)}function ct(p,r){let t=_t(p*127.1),m=_t(r*311.7);const $=t*(t+34.12)+m*(m+34.12);return t+=$,m+=$,_t(t*m)}function dt(p,r){const t=Math.floor(p),m=Math.floor(r),$=p-t,a=r-m,e=$*$*(3-2*$),E=a*a*(3-2*a),w=ct(t,m),C=ct(t+1,m),x=ct(t,m+1),y=ct(t+1,m+1);return w+(C-w)*e+(x+(y-x)*e-(w+(C-w)*e))*E}function re(p,r,t){if(!t||t<=.16)return 0;const m=dt(p*.24,r*.24)*.65+dt(p*.64+7.2,r*.64+7.2)*.35;return St(.55,.72,m)*St(.16,.9,t)*.78}function zt(p,r,t,m,$,a,e){const E=new Float32Array(p*r);for(let P=0;P<r;P++){const b=P/r;for(let s=0;s<p;s++)E[P*p+s]=t(s/p,b,s,P)}const w=document.createElement("canvas");w.width=p,w.height=r;const C=w.getContext("2d"),x=C.createImageData(p,r),y=x.data;for(let P=0;P<r;P++){const b=(P-1+r)%r*p,s=(P+1)%r*p,i=P*p;for(let u=0;u<p;u++){const H=(u-1+p)%p,T=(u+1)%p,h=(E[i+H]-E[i+T])*m,W=(E[b+u]-E[s+u])*m,U=1/Math.hypot(h,W,1),A=(i+u)*4;y[A]=Math.round((h*U*.5+.5)*255),y[A+1]=Math.round((W*U*.5+.5)*255),y[A+2]=Math.round((U*.5+.5)*255),y[A+3]=255}}C.putImageData(x,0,0);const z=new THREE.CanvasTexture(w);return z.wrapS=z.wrapT=THREE.RepeatWrapping,z.repeat.set($||1,a||1),z.encoding=THREE.LinearEncoding,z.generateMipmaps=!0,z.minFilter=THREE.LinearMipmapLinearFilter,z.magFilter=THREE.LinearFilter,e&&(z.anisotropy=e),z.needsUpdate=!0,z}function Lt(p,r,t,m,$,a){const e=document.createElement("canvas");e.width=p,e.height=r;const E=e.getContext("2d"),w=E.createImageData(p,r),C=w.data;for(let y=0;y<r;y++){const z=y/r;for(let P=0;P<p;P++){const b=et(Math.round(t(P/p,z,P,y)*255),0,255),s=(y*p+P)*4;C[s]=C[s+1]=C[s+2]=b,C[s+3]=255}}E.putImageData(w,0,0);const x=new THREE.CanvasTexture(e);return x.wrapS=x.wrapT=THREE.RepeatWrapping,x.repeat.set(m||1,$||1),x.encoding=THREE.LinearEncoding,x.generateMipmaps=!0,x.minFilter=THREE.LinearMipmapLinearFilter,x.magFilter=THREE.LinearFilter,a&&(x.anisotropy=a),x.needsUpdate=!0,x}function Dt(p,r){const t=(p-.5)*2,m=(r-.5)*2,$=Math.hypot(t,m),a=Math.atan2(m,t),e=1-St(.76,.96,$),E=St(.84,.985,$),w=St(.71,.8,$)*(1-St(.82,.9,$)),C=Math.pow(Math.max(0,Math.sin(a*24)),6)*w;return{r:$,ang:a,bevel:e,seamGroove:E,stitch:C,stitchBand:w}}let It=null;function se(p,r){if(It)return It;const t=r||!p?1:Math.min(4,p.capabilities.getMaxAnisotropy()),m=r?128:256,$=zt(m,m,(s,i)=>{const u=Math.sin((s*64+i*64)*Math.PI*2)*.2+Math.cos((s*64-i*64)*Math.PI*2)*.18,H=Math.sin(s*Math.PI*48)*Math.sin(i*Math.PI*48)*.12,T=(dt(s*112,i*112)-.5)*.15,h=Math.sin((s*2+i*3)*Math.PI*2)*.34,W=Math.sin((s*5-i*2+.4)*Math.PI*2)*.14,U=Math.exp(-Math.pow(Math.sin(s*Math.PI*2)*8.5,2))*-.34,A=Math.exp(-Math.pow(Math.sin(s*Math.PI*2)*14,2))*Math.pow(Math.max(0,Math.sin(i*Math.PI*42)),4)*.18;return u+H+T+h+W+U+A},2.85,2,2,t),a=Lt(r?128:256,r?128:256,(s,i)=>{const u=.72+.08*Math.sin((s*48+i*48)*Math.PI*2),H=.05*Math.sin((s*2+i*3)*Math.PI*2),T=Math.exp(-Math.pow(Math.sin(s*Math.PI*2)*8.5,2))*.16;return et(u+H+T,.25,.96)},2,2,t),e=r?128:256,E=zt(e,e,(s,i)=>{const u=(dt(s*6,i*6)-.5)*.45,H=dt(s*48+u*4,i*16)*.5+dt(s*96+4.1,i*28+2.3)*.32,T=Math.sin((s+u*.25)*Math.PI*22+dt(s*10,i*10)*3.1)*.18;return H+T},3.05,3,2,t),w=Lt(128,128,(s,i)=>{const u=dt(s*16,i*16)*.09+dt(s*42,i*18)*.06;return et(.74+u,.62,.93)},2,2,t),C=zt(128,128,(s,i)=>{const u=i<.72?Math.sin(s*Math.PI*28)*Math.sin(i*Math.PI*28)*.14+(dt(s*48,i*48)-.5)*.18:0,H=Math.exp(-Math.pow((i-.72)*26,2))*-.45,T=i>=.72?Math.sin(i*Math.PI*36)*.12:0;return u+H+T},2.55,1,1,t),x=Lt(128,128,(s,i)=>i>.74?.2:i<.2?.68:.34+(dt(s*32,i*32)-.5)*.08,1,1,t),y=r?128:256,z=zt(y,y,(s,i)=>{const u=Dt(s,i),H=(dt(s*96,i*96)-.5)*.34+(dt(s*192,i*192)-.5)*.2,T=Math.sin(s*Math.PI*34)*Math.sin(i*Math.PI*34)*.09*u.bevel;return u.bevel*.48+(H+T)*u.bevel-u.seamGroove*1.18-u.stitch*.34},4.1,1,1,t),P=Lt(r?128:256,r?128:256,(s,i)=>{const u=Dt(s,i),H=(dt(s*68,i*68)-.5)*.09;return et(.18+H+u.seamGroove*.6+u.stitch*.26,.13,.92)},1,1,t),b=(()=>{const s=r?128:256,i=document.createElement("canvas");i.width=s,i.height=s;const u=i.getContext("2d"),H=u.createImageData(s,s),T=H.data;for(let W=0;W<s;W++){const U=W/s;for(let A=0;A<s;A++){const Y=A/s,n=Dt(Y,U),o=(dt(Y*96,U*96)-.5)*.045,f=Math.exp(-Math.pow((n.r-.46)*20,2))*.065*(.5+.5*Math.cos(n.ang*3)),M=et(.985+o-n.seamGroove*.22-n.stitch*.11-f,.62,1),F=Math.round(M*255),g=(W*s+A)*4;T[g]=F,T[g+1]=F,T[g+2]=Math.min(255,Math.round(F*1.005)),T[g+3]=255}}u.putImageData(H,0,0);const h=new THREE.CanvasTexture(i);return h.wrapS=h.wrapT=THREE.ClampToEdgeWrapping,h.encoding=THREE.sRGBEncoding,h.generateMipmaps=!0,h.minFilter=THREE.LinearMipmapLinearFilter,h.magFilter=THREE.LinearFilter,t&&(h.anisotropy=t),h.needsUpdate=!0,h})();return It={kitNormal:$,kitRough:a,furNormal:E,furRough:w,hoofNormal:C,hoofRough:x,ballNormal:z,ballRough:P,ballAlbedo:b},It}function ie(p,r){const t=Math.max(.05,Number(p)||.25),m=(1+Math.sqrt(5))/2,a=[[0,1,m],[0,-1,m],[0,1,-m],[0,-1,-m],[1,m,0],[-1,m,0],[1,-m,0],[-1,-m,0],[m,0,1],[-m,0,1],[m,0,-1],[-m,0,-1]].map(n=>{const o=Math.hypot(n[0],n[1],n[2])||1;return[n[0]/o,n[1]/o,n[2]/o]}),e=(n,o)=>n[0]*o[0]+n[1]*o[1]+n[2]*o[2],E=(n,o)=>[n[1]*o[2]-n[2]*o[1],n[2]*o[0]-n[0]*o[2],n[0]*o[1]-n[1]*o[0]],w=n=>{const o=Math.hypot(n[0],n[1],n[2])||1;return[n[0]/o,n[1]/o,n[2]/o]},C=(n,o,f)=>w([n[0]*(1-f)+o[0]*f,n[1]*(1-f)+o[1]*f,n[2]*(1-f)+o[2]*f]),x=(n,o)=>w([n[0]*2/3+o[0]/3,n[1]*2/3+o[1]/3,n[2]*2/3+o[2]/3]),y=a.map(()=>[]);for(let n=0;n<a.length;n++)for(let o=n+1;o<a.length;o++)e(a[n],a[o])>.35&&(y[n].push(o),y[o].push(n));const z=n=>{const o=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],f=w(E(o,n)),M=w(E(n,f));return{u:f,v:M}},P=[];for(let n=0;n<a.length;n++){const o=a[n],{u:f,v:M}=z(o),F=y[n].slice().sort((g,k)=>{const v=a[g],X=a[k];return Math.atan2(e(v,M),e(v,f))-Math.atan2(e(X,M),e(X,f))});P.push({center:o,corners:F.map(g=>x(o,a[g]))})}const b=[];for(let n=0;n<a.length;n++)for(let o=n+1;o<a.length;o++)if(!(e(a[n],a[o])<=.35))for(let f=o+1;f<a.length;f++){if(e(a[n],a[f])<=.35||e(a[o],a[f])<=.35)continue;const M=w([a[n][0]+a[o][0]+a[f][0],a[n][1]+a[o][1]+a[f][1],a[n][2]+a[o][2]+a[f][2]]),F=[a[o][0]-a[n][0],a[o][1]-a[n][1],a[o][2]-a[n][2]],g=[a[f][0]-a[n][0],a[f][1]-a[n][1],a[f][2]-a[n][2]],k=e(E(F,g),M)>=0?[n,o,f]:[n,f,o],[v,X,S]=k;b.push({center:M,corners:[x(a[v],a[X]),x(a[X],a[v]),x(a[X],a[S]),x(a[S],a[X]),x(a[S],a[v]),x(a[v],a[S])]})}const s=r?1:2,i=[{inset:.48,radMul:1.005,bevelMix:0},{inset:.84,radMul:1.001,bevelMix:.08},{inset:.955,radMul:.985,bevelMix:.55},{inset:.968,radMul:.972,bevelMix:.72}];function u(n){const o=[],f=[],M=[],F=(v,X,S,d,R,Z,_)=>{const ft=v[0]*t*X,at=v[1]*t*X,it=v[2]*t*X;o.push(ft,at,it);const I=w([v[0]*(1-_)+(v[0]-S[0])*_*2.2,v[1]*(1-_)+(v[1]-S[1])*_*2.2,v[2]*(1-_)+(v[2]-S[2])*_*2.2]);f.push(I[0],I[1],I[2]);const nt=e(v,d)/Z,G=e(v,R)/Z;M.push(et(.5+nt*.47,.01,.99),et(.5+G*.47,.01,.99))},g=(v,X,S)=>{F(v.dir,v.radMul,v.center,v.u,v.v,v.maxR,v.bevelMix),F(X.dir,X.radMul,X.center,X.u,X.v,X.maxR,X.bevelMix),F(S.dir,S.radMul,S.center,S.u,S.v,S.maxR,S.bevelMix)};for(let v=0;v<n.length;v++){const X=n[v],S=X.center,d=X.corners,{u:R,v:Z}=z(S);let _=.001;for(let G=0;G<d.length;G++){const q=Math.hypot(e(d[G],R),e(d[G],Z));q>_&&(_=q)}const ft=[],at=d.length;for(let G=0;G<at;G++){const q=d[G],rt=d[(G+1)%at];for(let st=0;st<s;st++)ft.push(C(q,rt,st/s))}const it=ft.length,I=i.map(G=>ft.map(q=>C(S,q,G.inset))),nt={dir:S,radMul:1.007,center:S,u:R,v:Z,maxR:_,bevelMix:0};for(let G=0;G<it;G++){const q=(G+1)%it,rt={dir:I[0][G],radMul:i[0].radMul,center:S,u:R,v:Z,maxR:_,bevelMix:i[0].bevelMix},st={dir:I[0][q],radMul:i[0].radMul,center:S,u:R,v:Z,maxR:_,bevelMix:i[0].bevelMix};g(nt,rt,st)}for(let G=0;G<i.length-1;G++){const q=i[G],rt=i[G+1];for(let st=0;st<it;st++){const Mt=(st+1)%it,gt={dir:I[G][st],radMul:q.radMul,center:S,u:R,v:Z,maxR:_,bevelMix:q.bevelMix},ut={dir:I[G][Mt],radMul:q.radMul,center:S,u:R,v:Z,maxR:_,bevelMix:q.bevelMix},lt={dir:I[G+1][st],radMul:rt.radMul,center:S,u:R,v:Z,maxR:_,bevelMix:rt.bevelMix},Rt={dir:I[G+1][Mt],radMul:rt.radMul,center:S,u:R,v:Z,maxR:_,bevelMix:rt.bevelMix};g(gt,lt,Rt),g(gt,Rt,ut)}}}const k=new THREE.BufferGeometry;return k.setAttribute("position",new THREE.BufferAttribute(new Float32Array(o),3)),k.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(f),3)),k.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(M),2)),k.computeBoundingSphere(),k}const H=new THREE.SphereGeometry(t*.976,r?20:32,r?14:24),T=u(b),h=u(P),W=C(P[0].center,P[0].corners[0],.36),U=new THREE.TorusGeometry(t*.048,t*.015,6,12),A=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(W[0],W[1],W[2])),Y=new THREE.Matrix4().compose(new THREE.Vector3(W[0]*t*1.005,W[1]*t*1.005,W[2]*t*1.005),A,new THREE.Vector3(1,1,1));return U.applyMatrix4(Y),{seamGeo:H,hexGeo:T,pentGeo:h,valveGeo:U,pentCount:P.length,hexCount:b.length}}function le(p,r,t){const a=document.createElement("canvas");a.width=1024,a.height=512;const e=a.getContext("2d"),E=new THREE.CanvasTexture(a);E.wrapS=E.wrapT=THREE.ClampToEdgeWrapping,E.encoding=THREE.LinearEncoding,E.generateMipmaps=!t,E.minFilter=t?THREE.LinearFilter:THREE.LinearMipmapLinearFilter,E.magFilter=THREE.LinearFilter,E.anisotropy=t?1:4;let w=!1,C=0,x=1;function y(u){x=Math.max(.65,Math.min(2.5,Number(u)||1))}function z(u,H){const T=p*x,h=r*x;return[et((u/T+.5)*1024,0,1024),et((H/h+.5)*512,0,512)]}function P(u){e.globalCompositeOperation="source-over",e.fillStyle="#000000",e.fillRect(0,0,1024,512);const H=(T,h,W,U,A)=>{e.save(),e.translate(T*1024,h*512),e.scale(1,U/W);const Y=e.createRadialGradient(0,0,0,0,0,W);Y.addColorStop(0,`rgba(${Math.round(A*255)},${Math.round(A*115)},0,1)`),Y.addColorStop(.62,`rgba(${Math.round(A*125)},${Math.round(A*52)},0,0.48)`),Y.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=Y,e.beginPath(),e.arc(0,0,W,0,Math.PI*2),e.fill(),e.restore()};e.globalCompositeOperation="lighter",H(.055,.5,44,64,u?.12:.24),H(.945,.5,44,64,u?.12:.24),H(.5,.5,30,30,u?.08:.14),H(.15,.5,14,14,u?.06:.12),H(.85,.5,14,14,u?.06:.12),e.globalCompositeOperation="source-over",E.needsUpdate=!0,w=!1}function b(u,H,T,h,W,U,A){const[Y,n]=z(u,H),o=p*x,f=r*x,M=et(h*(1024/o),3,52),F=et(W*(512/f),2,30),g=et(Math.round((U||.12)*255),0,195),k=et(Math.round((A||.24)*255),0,215);if(e.save(),e.globalCompositeOperation="lighter",e.translate(Y,n),e.rotate(-T||0),(h||0)>.35&&F>3){const v=Math.max(1.4,F*.42);for(let X=-1;X<=1;X+=2){e.save(),e.translate(0,X*F*.36),e.scale(1,v/M);const S=e.createRadialGradient(0,0,0,0,0,M);S.addColorStop(0,`rgba(${g},${k},0,0.58)`),S.addColorStop(.58,`rgba(${Math.round(g*.54)},${Math.round(k*.48)},0,0.24)`),S.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=S,e.beginPath(),e.arc(0,0,M,0,Math.PI*2),e.fill(),e.restore()}}else{e.scale(1,F/M);const v=e.createRadialGradient(0,0,0,0,0,M);v.addColorStop(0,`rgba(${g},${k},0,0.62)`),v.addColorStop(.58,`rgba(${Math.round(g*.58)},${Math.round(k*.52)},0,0.28)`),v.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=v,e.beginPath(),e.arc(0,0,M,0,Math.PI*2),e.fill()}e.restore(),w=!0}function s(u,H,T,h,W,U){const[A,Y]=z(u,H),n=p*x,o=r*x,f=et(h*(1024/n),2.8,36),M=et(W*(512/o),2,24),F=et(Math.round((U||.35)*255),14,255);if(e.save(),e.globalCompositeOperation="lighter",e.translate(A,Y),e.rotate(-T||0),(h||0)>.32&&M>2.6){const g=Math.max(1.3,M*.44);for(let k=-1;k<=1;k+=2){e.save(),e.translate(0,k*M*.34),e.scale(1,g/f);const v=e.createRadialGradient(0,0,0,0,0,f);v.addColorStop(0,`rgba(22,28,${F},0.82)`),v.addColorStop(.7,`rgba(10,12,${Math.round(F*.52)},0.32)`),v.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=v,e.beginPath(),e.arc(0,0,f,0,Math.PI*2),e.fill(),e.restore()}}else{e.scale(1,M/f);const g=e.createRadialGradient(0,0,0,0,0,f);g.addColorStop(0,`rgba(22,28,${F},0.84)`),g.addColorStop(.72,`rgba(10,12,${Math.round(F*.55)},0.36)`),g.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=g,e.beginPath(),e.arc(0,0,f,0,Math.PI*2),e.fill()}e.restore(),w=!0}function i(u){w&&(u||++C%8===0)&&(E.needsUpdate=!0,w=!1)}return P(!1),{texture:E,setFieldScale:y,resetMatch:P,stampMudWear:b,stampSnowTrack:s,update:i}}function ce(p,r,t,m,$,a){const e=a||4200,E=7,w=5,C=new Float32Array(E*w*3),x=new Float32Array(E*w*2),y=[];let z=0;for(let o=0;o<E;o++){const f=o===0?0:.065+o%2*.048+ct(o*2.1,4.3)*.032,M=o===0?0:(o-1)*(Math.PI*2/(E-1))+(ct(o,9.1)-.5)*.42,F=M+(ct(o*3.7,1.9)-.5)*1.1,g=Math.cos(M)*f,k=Math.sin(M)*f,v=-Math.sin(F),X=Math.cos(F),S=.014+o%3*.008,d=Math.cos(F)*S,R=Math.sin(F)*S,Z=.046+o%3*.011+ct(o*1.3,7.7)*.008,_=.017,ft=.0095,at=z,it=[[g-v*_,0,k-X*_,0,0],[g+v*_,0,k+X*_,1,0],[g+d*.34-v*ft,Z*.55,k+R*.34-X*ft,0,.55],[g+d*.34+v*ft,Z*.55,k+R*.34+X*ft,1,.55],[g+d,Z,k+R,.5,1]];for(let I=0;I<5;I++)C[(z+I)*3]=it[I][0],C[(z+I)*3+1]=it[I][1],C[(z+I)*3+2]=it[I][2],x[(z+I)*2]=it[I][3],x[(z+I)*2+1]=it[I][4];y.push(at+0,at+1,at+2,at+1,at+3,at+2,at+2,at+3,at+4),z+=5}const P=new THREE.BufferGeometry;P.setAttribute("position",new THREE.BufferAttribute(C,3)),P.setAttribute("uv",new THREE.BufferAttribute(x,2)),P.setIndex(y),P.computeVertexNormals();const b=Math.round(Math.sqrt(e*(m/$))),s=Math.ceil(e/b),i=new Float32Array(e*4);for(let o=0;o<e;o++){const f=o*2503%e,M=(f%b+.5)/b-.5,F=(Math.floor(f/b)+.5)/s-.5,g=(ct(f*1.13,7.7)-.5)/b*.92,k=(ct(13.3,f*1.71)-.5)/s*.92;i[o*4]=M+g,i[o*4+1]=F+k,i[o*4+2]=.78+ct(f*.41,3.1)*.48,i[o*4+3]=ct(2.9,f*.87)*6.28318}P.setAttribute("aGrassMeta",new THREE.InstancedBufferAttribute(i,4));const u=16,H=r.uActorPos&&Array.isArray(r.uActorPos.value)&&r.uActorPos.value.length>=u?r.uActorPos.value:null,T=H||[];if(!H)for(let o=0;o<u;o++)T.push(new THREE.Vector4(999,0,999,0));const h=new THREE.ShaderMaterial({uniforms:{uTime:r.uTime,uWind:r.uWind,uWetness:r.uWetness,uSunDir:r.uSunDir,uSunCol:r.uSunCol,uAmbientCol:r.uAmbientCol,uLampGlow:r.uLampGlow,uBallPos:{value:new THREE.Vector3(0,0,0)},uBallFire:r.uBallFire,uWearTex:{value:t},uFocusXZ:{value:new THREE.Vector2(0,0)},uPatchSize:{value:new THREE.Vector2(m,$)},uFieldSize:{value:new THREE.Vector2(m,$)},uFieldScale:{value:1},uSnow:{value:0},uPitchBright:{value:1},uSunIntensity:{value:1.4},uHemiIntensity:{value:.7},uFogColor:{value:new THREE.Color(9097471)},uFogNear:{value:60},uFogFar:{value:160},uActorPos:{value:T}},vertexShader:`
        attribute vec4 aGrassMeta;
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uWetness;
        uniform vec3 uSunDir;
        uniform vec3 uBallPos;
        uniform vec2 uFocusXZ;
        uniform vec2 uPatchSize;
        uniform vec2 uFieldSize;
        uniform float uFieldScale;
        uniform float uSnow;
        uniform sampler2D uWearTex;
        uniform vec4 uActorPos[16];
        varying float vH;
        varying float vFade;
        varying float vWear;
        varying float vSpotWear;
        varying float vCrush;
        varying float vStripe;
        varying float vMow;
        varying float vPuddle;
        varying float vLineMask;
        varying float vMacro;
        varying vec3 vWorldP;
        varying vec3 vNormW;
        float cbGHash(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }
        float cbGNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
          return mix(mix(cbGHash(i), cbGHash(i + vec2(1.0, 0.0)), u.x),
                     mix(cbGHash(i + vec2(0.0, 1.0)), cbGHash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float cbPitchChalkMask(vec2 p, vec2 hf) {
          float lw = 0.095;
          float touchTopBot = 1.0 - smoothstep(lw * 0.5, lw, abs(abs(p.y) - hf.y));
          float goalLine = 1.0 - smoothstep(lw * 0.5, lw, abs(abs(p.x) - hf.x));
          float halfLine = 1.0 - smoothstep(lw * 0.5, lw, abs(p.x));
          float centerRing = 1.0 - smoothstep(lw * 0.5, lw, abs(length(p) - 2.75));
          float centerDot = 1.0 - smoothstep(0.14, 0.22, length(p));
          float ax = abs(p.x), az = abs(p.y);
          float penFront = (1.0 - smoothstep(lw * 0.5, lw, abs(ax - (hf.x - 7.5)))) * step(az, 7.08);
          float penSide  = (1.0 - smoothstep(lw * 0.5, lw, abs(az - 7.0))) * step(hf.x - 7.58, ax);
          float boxFront = (1.0 - smoothstep(lw * 0.5, lw, abs(ax - (hf.x - 4.5)))) * step(az, 4.58);
          float boxSide  = (1.0 - smoothstep(lw * 0.5, lw, abs(az - 4.5))) * step(hf.x - 4.58, ax);
          float penSpot  = 1.0 - smoothstep(0.11, 0.18, length(vec2(ax - (hf.x - 5.5), az)));
          float penArc   = (1.0 - smoothstep(lw * 0.5, lw, abs(length(vec2(ax - (hf.x - 5.5), az)) - 2.2))) * step(ax, hf.x - 7.5);
          return clamp(max(max(max(touchTopBot, goalLine), max(halfLine, max(centerRing, centerDot))),
                           max(max(penFront, penSide), max(max(boxFront, boxSide), max(penSpot, penArc)))), 0.0, 1.0);
        }
        void main() {
          vec2 halfP = uPatchSize * 0.5;
          vec2 worldXZ = uFocusXZ + mod(aGrassMeta.xy * uPatchSize - uFocusXZ + halfP, uPatchSize) - halfP;
          float fSc = max(uFieldScale, 0.65);
          vec2 localXZ = worldXZ / fSc;
          vec2 halfF = uFieldSize * 0.5;
          float inBounds = step(abs(localXZ.x), halfF.x - 0.10) * step(abs(localXZ.y), halfF.y - 0.10);
          vec2 relFocus = abs(worldXZ - uFocusXZ) / max(halfP, vec2(0.01));
          float boxDist = length(max(relFocus - vec2(0.28), 0.0)) / 0.72;
          float edgeFade = 1.0 - smoothstep(0.55, 0.995, boxDist);

          vec2 wearUv = vec2(localXZ.x / uFieldSize.x + 0.5, 1.0 - (localXZ.y / uFieldSize.y + 0.5));
          vec3 wearSample = texture2D(uWearTex, clamp(wearUv, 0.0, 1.0)).rgb;
          vWear = clamp(wearSample.r * 1.1 + wearSample.g * 0.35, 0.0, 1.0);
          float snowTrack = wearSample.b;

          float wetN = cbGNoise(worldXZ * 0.24) * 0.65 + cbGNoise(worldXZ * 0.64 + 7.2) * 0.35;
          vPuddle = smoothstep(0.55, 0.72, wetN) * smoothstep(0.16, 0.90, uWetness) * 0.78;
          vLineMask = cbPitchChalkMask(localXZ, halfF);
          vMacro = sin(worldXZ.x * 0.42) * cos(worldXZ.y * 0.56) * 0.036 + (cbGNoise(worldXZ * 4.4) - 0.5) * 0.06;

          float gCx = uFieldSize.x * 0.5 - 2.2;
          vec2 dGL = localXZ - vec2(-gCx, 0.0), dGR = localXZ - vec2(gCx, 0.0);
          float wGL = max(0.0, 1.0 - dot(dGL, vec2(0.085, 0.045) * dGL));
          float wGR = max(0.0, 1.0 - dot(dGR, vec2(0.085, 0.045) * dGR));
          float wMid = max(0.0, 1.0 - dot(localXZ, localXZ) * 0.095);
          vSpotWear = clamp((wGL * wGL + wGR * wGR) * 0.72 + wMid * wMid * 0.35, 0.0, 1.0);

          float hNorm = uv.y;
          vH = hNorm;
          float rot = aGrassMeta.w;
          float cs = cos(rot), sn = sin(rot);
          vec3 local = position;
          float widthScale = mix(1.0, 1.14, clamp((fSc - 1.0) * 0.6, 0.0, 1.0));
          local.xz = vec2(local.x * cs - local.z * sn, local.x * sn + local.z * cs) * widthScale;
          float puddleSuppress = 1.0 - smoothstep(0.10, 0.28, vPuddle);
          float lineTrim = 1.0 - vLineMask * 0.28;
          float heightMul = aGrassMeta.z * inBounds * edgeFade * puddleSuppress * lineTrim * (1.0 - vWear * 0.66) * (1.0 - uSnow * (0.52 + snowTrack * 0.42));
          local.y *= heightMul;

          float wLen = length(uWind) + 0.05;
          vec2 wDir = (uWind + vec2(0.03, 0.02)) / wLen;
          float gust = sin(dot(worldXZ, wDir) * 0.75 - uTime * (2.3 + min(wLen, 4.0) * 0.45) + aGrassMeta.w * 0.5);
          vec2 windBend = wDir * ((0.012 + min(wLen, 5.0) * 0.008) * (0.65 + 0.55 * gust));

          vec2 pushXZ = vec2(0.0);
          float crush = 0.0;
          vec2 dBall = worldXZ - uBallPos.xz;
          float distBall = length(dBall);
          float ballWeight = (1.0 - smoothstep(0.16, 0.56, distBall)) * (1.0 - smoothstep(0.15, 0.68, uBallPos.y));
          if (distBall > 0.001) pushXZ += (dBall / distBall) * ballWeight * 0.09;
          crush = max(crush, ballWeight);

          for (int i = 0; i < 8; i++) {
            vec4 ap = uActorPos[i];
            if (ap.w <= 0.05) break;
            vec2 dA = worldXZ - ap.xz;
            float d2A = dot(dA, dA);
            if (d2A < 0.9216) {
              float dLen = sqrt(d2A);
              float actW = (1.0 - smoothstep(0.28, 0.96, dLen)) * (1.0 - smoothstep(0.25, 1.15, ap.y)) * ap.w;
              if (dLen > 0.001 && actW > 0.005) {
                pushXZ += (dA / dLen) * actW * 0.11;
                crush = max(crush, actW);
              }
            }
          }
          vCrush = clamp(crush, 0.0, 1.0);
          local.y *= (1.0 - vCrush * 0.58);
          local.xz += (windBend + pushXZ) * (hNorm * hNorm) * inBounds * edgeFade;

          vec3 worldPos = vec3(worldXZ.x + local.x, 0.010 + local.y, worldXZ.y + local.z);
          vec4 wp = modelMatrix * vec4(worldPos, 1.0);
          vWorldP = wp.xyz;
          vNormW = normalize(vec3(local.x * 2.2 + windBend.x, 0.92, local.z * 2.2 + windBend.y));
          vFade = inBounds * edgeFade * step(0.20, heightMul);
          vStripe = step(0.5, fract((localXZ.x + halfF.x) / (uFieldSize.x / 6.0)));
          float mowDir = mix(-1.0, 1.0, vStripe);
          vMow = mowDir * clamp(dot(normalize(worldXZ + vec2(0.001)), normalize(uSunDir.xz + vec2(0.001))), -1.0, 1.0);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform vec3 uSunDir;
        uniform vec3 uSunCol;
        uniform vec3 uAmbientCol;
        uniform float uLampGlow;
        uniform float uWetness;
        uniform float uBallFire;
        uniform vec3 uBallPos;
        uniform float uSnow;
        uniform float uPitchBright;
        uniform float uSunIntensity;
        uniform float uHemiIntensity;
        uniform vec3 uFogColor;
        uniform float uFogNear;
        uniform float uFogFar;
        varying float vH;
        varying float vFade;
        varying float vWear;
        varying float vSpotWear;
        varying float vCrush;
        varying float vStripe;
        varying float vMow;
        varying float vPuddle;
        varying float vLineMask;
        varying float vMacro;
        varying vec3 vWorldP;
        varying vec3 vNormW;
        void main() {
          if (vFade < 0.08) discard;
          // Linear-space turf colors calibrated to match deepened stripeMat (0x156825 / 0x28923c)
          vec3 darkCol = vec3(0.015, 0.250, 0.030);
          vec3 lightCol = vec3(0.036, 0.445, 0.060);
          vec3 baseCol = mix(lightCol, darkCol, vStripe) * uPitchBright * (1.0 + vMacro + vMow * 0.032);
          baseCol = mix(baseCol, baseCol * vec3(1.06, 0.94, 0.78), vSpotWear * 0.16);
          vec3 chalkCol = vec3(0.82, 0.88, 0.80) * clamp(uPitchBright * 1.05, 0.68, 1.08);
          baseCol = mix(baseCol, chalkCol, vLineMask * (0.78 + 0.20 * vH));
          float rootAo = mix(0.84, 1.14, smoothstep(0.0, 0.82, vH));
          vec3 tipTint = mix(baseCol, baseCol * vec3(1.12, 1.18, 0.88), smoothstep(0.45, 1.0, vH) * (1.0 - vLineMask * 0.72));
          vec3 col = tipTint * rootAo;
          col *= (1.0 - vCrush * 0.28);
          col = mix(col, vec3(0.048, 0.022, 0.008) * uPitchBright, vWear * 0.65);
          col *= mix(1.0, 0.72, vPuddle);
          if (uSnow > 0.05) {
            col = mix(col, vec3(0.58, 0.72, 0.88), uSnow * (0.48 + 0.42 * vH));
          }
          vec3 viewV = normalize(cameraPosition - vWorldP);
          float sunWrap = max(0.38, (dot(vNormW, uSunDir) + 0.64) / 1.64);
          float sss = pow(clamp(dot(viewV, -uSunDir), 0.0, 1.0), 2.3) * vH * 0.38 * (1.0 - vLineMask * 0.4);
          vec3 amb = uAmbientCol * (0.72 * uHemiIntensity + 0.28);
          vec3 sunL = uSunCol * (sunWrap * 0.78 * uSunIntensity);
          vec3 lit = col * (amb + sunL) + uSunCol * vec3(0.15, 0.29, 0.05) * sss * uSunIntensity;
          vec3 halfV = normalize(uSunDir + viewV);
          float bladeSpec = pow(max(0.0, dot(vNormW, halfV)), 22.0) * pow(vH, 1.6);
          float dewGlint = smoothstep(0.92, 0.99, sin(vWorldP.x * 19.3 + vWorldP.z * 27.1) * 0.5 + 0.5) * pow(max(0.0, dot(vNormW, halfV)), 32.0) * vH;
          lit += vec3(0.09, 0.14, 0.16) * bladeSpec * (0.14 + uWetness * 0.74 + uLampGlow * 0.36);
          lit += uSunCol * dewGlint * (0.12 + uWetness * 0.28) * uSunIntensity;
          if (uBallFire > 0.01) {
            float bd = length(vWorldP.xz - uBallPos.xz);
            lit += vec3(0.76, 0.24, 0.03) * exp(-bd * 1.1) * uBallFire * 0.72;
          }
          gl_FragColor = vec4(lit, 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
          float dist = length(cameraPosition - vWorldP);
          float fogFactor = smoothstep(uFogNear, uFogFar, dist);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogColor, fogFactor);
        }
      `,side:THREE.DoubleSide,transparent:!1,depthWrite:!0,alphaTest:.08}),W=new THREE.Matrix4,U=new THREE.InstancedMesh(P,h,e);for(let o=0;o<e;o++)U.setMatrixAt(o,W);U.instanceMatrix.needsUpdate=!0,U.frustumCulled=!1,U.castShadow=!1,U.receiveShadow=!1,U.renderOrder=2,p.add(U);const A=new THREE.Vector2(0,0),Y=new Float32Array(u);function n(o,f,M,F,g,k,v,X,S,d,R,Z,_,ft){if(!M||M<=0){U.visible=!1;return}const at=Math.max(.65,Math.min(2.5,Number(R)||1)),it=1+(at-1)*.78;if(U.visible=!0,U.count=Math.min(e,M),A.set(o||0,f||0),h.uniforms.uFocusXZ.value.copy(A),h.uniforms.uPatchSize.value.set(m*it,$*it),h.uniforms.uFieldScale.value=at,h.uniforms.uBallPos.value.set(Z||0,_||0,ft||0),h.uniforms.uSnow.value=F?1:0,g&&(h.uniforms.uSunCol.value.copy(g.sun),h.uniforms.uAmbientCol.value.copy(g.ambient),h.uniforms.uPitchBright.value=g.pitch||1,g.sunIntensity!==void 0&&(h.uniforms.uSunIntensity.value=g.sunIntensity),g.hemiIntensity!==void 0&&(h.uniforms.uHemiIntensity.value=g.hemiIntensity)),k&&(h.uniforms.uFogColor.value.copy(k.color),h.uniforms.uFogNear.value=k.near,h.uniforms.uFogFar.value=k.far),!H){for(let I=0;I<u;I++)Y[I]=1e9,T[I].set(999,0,999,0);if(v&&X>0)for(let I=0;I<X;I++){const nt=v[I];if(!nt||nt.dismissed)continue;const G=S(nt.x),q=d(nt.y),rt=G-o,st=q-f,Mt=rt*rt+st*st;if(Mt>625)continue;const gt=nt.g?Math.max(0,nt.g.position.y-.04):0;if(!(gt>1.35)){for(let ut=0;ut<u;ut++)if(Mt<Y[ut]){for(let lt=u-1;lt>ut;lt--)Y[lt]=Y[lt-1],T[lt].copy(T[lt-1]);Y[ut]=Mt,T[ut].set(G,gt,q,1);break}}}}}return{mesh:U,mat:h,update:n,maxCount:e}}function ue(p,r,t,m){const $=new THREE.MeshStandardMaterial({color:15660799,map:m||null,roughness:.72,metalness:.04,vertexColors:!0}),a=[],e=new THREE.Color(16317695),E=new THREE.Color(11850478);function w(x,y,z,P,b,s){const u=new THREE.CylinderGeometry(y*.34,y*.64,x,7,32,!1);u.rotateZ(Math.PI/2);const H=u.attributes.position,T=new Float32Array(H.count*3);for(let W=0;W<H.count;W++){const U=H.getX(W),A=H.getY(W),Y=H.getZ(W),n=.85+.34*Math.sin(U*.55+s)+.16*Math.cos(U*1.35+s*2.1),o=Math.max(-.04,A*.45*n+.095),f=Y*(.9+.22*Math.sin(U*.72+s));H.setXYZ(W,U,o,f);const M=et((o+.02)/.27,0,1);T[W*3]=E.r+(e.r-E.r)*M,T[W*3+1]=E.g+(e.g-E.g)*M,T[W*3+2]=E.b+(e.b-E.b)*M}u.setAttribute("color",new THREE.BufferAttribute(T,3)),u.computeVertexNormals();const h=new THREE.Mesh(u,$);h.position.set(z,0,P),h.rotation.y=b,h.receiveShadow=!0,h.visible=!1,p.add(h),a.push(h)}w(r*2+1.2,.8,0,-(t+.58),0,1.2),w(r*2+1.2,.8,0,t+.58,0,3.7);const C=Math.max(2,t-4.4);return[-1,1].forEach((x,y)=>{[-1,1].forEach((z,P)=>{w(C,.74,x*(r+.58),z*(t-C*.5),Math.PI/2,5.1+y*2+P)})}),{meshes:a,mat:$}}function fe(p,r,t,m,$){const e=new Float32Array(540),E=new Float32Array(180);for(let d=0;d<180;d++)e[d*3]=(d%45-22)*1.1,e[d*3+1]=2.5+d%6*.7,e[d*3+2]=(d&1?1:-1)*(m+4.5+d%5),E[d]=ct(d*1.7,9.1);const w=new THREE.BufferGeometry;w.setAttribute("position",new THREE.BufferAttribute(e,3)),w.setAttribute("aSeed",new THREE.BufferAttribute(E,1));const C=new THREE.ShaderMaterial({uniforms:{uTime:r.uTime,uRate:{value:.08},uPixelRatio:{value:1}},vertexShader:`
        attribute float aSeed;
        uniform float uTime;
        uniform float uRate;
        uniform float uPixelRatio;
        varying float vFlash;
        varying float vWarm;
        void main() {
          float cycle = uTime * (1.8 + aSeed * 1.4) + aSeed * 97.0;
          float pulse = fract(cycle);
          float gate = step(1.0 - clamp(uRate, 0.02, 0.92), fract(sin(floor(cycle) * 43.17 + aSeed * 19.3) * 4375.5));
          vFlash = gate * exp(-pulse * 13.5) * smoothstep(0.0, 0.04, pulse);
          vWarm = fract(aSeed * 7.13);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = vFlash > 0.02 ? clamp((74.0 * uPixelRatio) / max(-mv.z, 2.0), 2.5, 14.0) : 0.0;
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        varying float vFlash;
        varying float vWarm;
        void main() {
          if (vFlash < 0.02) discard;
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d) * 2.0;
          float star = exp(-r * 5.6) + exp(-abs(d.x) * 26.0) * exp(-abs(d.y) * 5.0) * 0.65 + exp(-abs(d.y) * 26.0) * exp(-abs(d.x) * 5.0) * 0.65;
          float a = clamp(star * vFlash, 0.0, 1.0);
          if (a < 0.02) discard;
          vec3 col = mix(vec3(0.86, 0.96, 1.0), vec3(1.0, 0.93, 0.78), step(0.7, vWarm)) * 1.05;
          gl_FragColor = vec4(col, a);
        }
      `,transparent:!0,blending:THREE.AdditiveBlending,depthWrite:!1,toneMapped:!1}),x=new THREE.Points(w,C);x.frustumCulled=!1,p.add(x);function y(d){if(!(!d||!d.length)){for(let R=0;R<180;R++){const Z=d[R*11%d.length];e[R*3]=Z.x,e[R*3+1]=Z.y+.78*(Z.scale||1),e[R*3+2]=Z.z}w.attributes.position.needsUpdate=!0}}const z=160,P=new Float32Array(z*3),b=new Float32Array(z*4);for(let d=0;d<z;d++)b[d*4]=(ct(d,1.1)-.5)*38,b[d*4+1]=.4+ct(d,2.2)*3.8,b[d*4+2]=(ct(d,3.3)-.5)*22,b[d*4+3]=ct(d,4.4)*6.283,P[d*3]=b[d*4],P[d*3+1]=b[d*4+1],P[d*3+2]=b[d*4+2];const s=new THREE.BufferGeometry;s.setAttribute("position",new THREE.BufferAttribute(P,3)),s.setAttribute("aMeta",new THREE.BufferAttribute(b,4));const i=new THREE.ShaderMaterial({uniforms:{uTime:r.uTime,uWind:r.uWind,uLampGlow:r.uLampGlow,uPyroAmt:{value:0},uPyroColor:{value:new THREE.Color(12123965)},uOpacity:{value:.42},uPixelRatio:{value:1},uFieldZ:{value:m+9}},vertexShader:`
        attribute vec4 aMeta;
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uLampGlow;
        uniform float uPyroAmt;
        uniform float uPixelRatio;
        uniform float uFieldZ;
        varying float vGlow;
        varying float vNight;
        varying float vEmber;
        void main() {
          vNight = smoothstep(0.3, 0.9, uLampGlow);
          vEmber = clamp(uPyroAmt, 0.0, 1.0);
          float ph = aMeta.w;
          vec3 p = aMeta.xyz;
          vec3 dayP = vec3(
            mod(p.x + uWind.x * uTime * 0.48 + 20.0, 40.0) - 20.0 + sin(uTime * 0.72 + ph) * 0.65,
            0.35 + mod(p.y + sin(uTime * 0.48 + ph) * 0.55, 3.9),
            mod(p.z + uWind.y * uTime * 0.48 + 12.0, 24.0) - 12.0 + cos(uTime * 0.62 + ph) * 0.55
          );
          float idx = floor(mod(ph * 10.0, 4.0));
          float sx = (idx < 1.5) ? -29.5 : 29.5;
          float sz = (mod(idx, 2.0) < 0.5) ? -uFieldZ : uFieldZ;
          float ang = uTime * (2.6 + fract(ph) * 2.2) + ph * 3.0;
          float rad = 1.4 + fract(ph * 3.7) * 3.2;
          vec3 nightP = vec3(sx + cos(ang) * rad, 14.2 + sin(uTime * 1.9 + ph * 4.0) * 1.9, sz + sin(ang) * rad);
          vec3 finalP = mix(dayP, nightP, vNight * (1.0 - vEmber * 0.75));
          finalP.y += vEmber * mod(uTime * (1.8 + fract(ph) * 1.6) + ph, 4.5);
          vGlow = 0.55 + 0.45 * sin(uTime * (vNight > 0.5 ? 14.0 : 2.5) + ph * 5.0);
          vec4 mv = modelViewMatrix * vec4(finalP, 1.0);
          gl_PointSize = clamp(((40.0 + vEmber * 24.0) * uPixelRatio) / max(-mv.z, 2.0), 1.5, 10.0);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uOpacity;
        uniform vec3 uPyroColor;
        varying float vGlow;
        varying float vNight;
        varying float vEmber;
        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d) * 2.0;
          if (r > 1.0) discard;
          float soft = pow(1.0 - r, 1.8);
          vec3 col = mix(vec3(1.0, 0.97, 0.82), vec3(1.0, 0.88, 0.64), vNight);
          col = mix(col, mix(uPyroColor, vec3(1.0, 0.72, 0.25), 0.5), vEmber * 0.82);
          float op = vEmber > 0.05 ? max(uOpacity, vEmber * 0.62) : uOpacity;
          if (op <= 0.005) discard;
          gl_FragColor = vec4(col, soft * vGlow * op);
        }
      `,transparent:!0,blending:THREE.AdditiveBlending,depthWrite:!1,toneMapped:!1}),u=new THREE.Points(s,i);u.frustumCulled=!1,p.add(u);const H=new THREE.ShaderMaterial({uniforms:{uTime:r.uTime,uWind:r.uWind,uOpacity:{value:0},uColor:{value:new THREE.Color(14215416)},uPyroCenter:{value:new THREE.Vector2(t,0)},uPyroAmt:{value:0},uPyroColor:{value:new THREE.Color(12123965)}},vertexShader:`
        varying vec2 vUv;
        varying vec3 vWorldP;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldP = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec2 uWind;
        uniform float uOpacity;
        uniform vec3 uColor;
        uniform vec2 uPyroCenter;
        uniform float uPyroAmt;
        uniform vec3 uPyroColor;
        varying vec2 vUv;
        varying vec3 vWorldP;
        float h21(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.12); return fract(p.x * p.y); }
        float n2(vec2 p) {
          vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        void main() {
          vec2 flow1 = vWorldP.xz * 0.13 - uWind * uTime * 0.065;
          vec2 flow2 = vWorldP.xz * 0.29 + vec2(uTime * 0.04, -uTime * 0.03) - uWind * uTime * 0.04;
          float fbm = n2(flow1) * 0.56 + n2(flow2 + vec2(3.1, 7.4)) * 0.44;
          float edgeX = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
          float edgeY = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.76, vUv.y);
          float baseMist = smoothstep(0.34, 0.86, fbm) * uOpacity * edgeX * edgeY;
          float pd = length(vWorldP.xz - uPyroCenter);
          float pyroSmoke = exp(-pd * 0.15) * smoothstep(0.24, 0.84, fbm) * uPyroAmt;
          float a = clamp(baseMist + pyroSmoke * 0.72, 0.0, 0.70);
          if (a < 0.005) discard;
          vec3 col = mix(uColor, uPyroColor * 0.92 + vec3(0.08), clamp(pyroSmoke * 1.5 / max(a, 0.01), 0.0, 1.0));
          gl_FragColor = vec4(col, a);
        }
      `,transparent:!0,depthWrite:!1,side:THREE.DoubleSide}),T=new THREE.Mesh(new THREE.PlaneGeometry(t*2.32,m*2.32),H);T.rotation.x=-Math.PI/2,T.position.y=.24,T.renderOrder=3,p.add(T);const h=36,W=new THREE.RingGeometry(.15,.21,24);W.rotateX(-Math.PI/2);const U=new THREE.MeshBasicMaterial({color:16777215,transparent:!0,opacity:.34,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,blending:THREE.AdditiveBlending,toneMapped:!1}),A=new THREE.InstancedMesh(W,U,h);A.instanceMatrix.setUsage(THREE.DynamicDrawUsage),A.frustumCulled=!1,A.visible=!1,A.renderOrder=3,p.add(A);const Y=[];for(let d=0;d<h;d++)Y.push({x:0,z:0,t:0,maxT:28,scale:1});let n=0;const o=new THREE.Object3D,f=new THREE.Color,M=new THREE.ShaderMaterial({uniforms:{uTime:r.uTime,uOpacity:{value:0},uColor:{value:new THREE.Color(16771e3)}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float edgeX = smoothstep(0.0, 0.32, vUv.x) * smoothstep(1.0, 0.68, vUv.x);
          float topFade = smoothstep(1.0, 0.55, vUv.y);
          float botFade = smoothstep(0.0, 0.28, vUv.y);
          float streak = 0.65 + 0.35 * sin(vUv.x * 18.0 + uTime * 0.28) * cos(vUv.x * 9.0 - uTime * 0.18);
          float a = uOpacity * edgeX * topFade * botFade * streak;
          if (a <= 0.002) discard;
          gl_FragColor = vec4(uColor, a);
        }
      `,transparent:!0,blending:THREE.AdditiveBlending,depthWrite:!1,side:THREE.DoubleSide,toneMapped:!1}),F=new THREE.Group,g=new THREE.PlaneGeometry(16,26);for(let d=0;d<3;d++){const R=new THREE.Mesh(g,M);R.position.set(-10+d*10.5,11.2,-5.5+d%2*3.2),R.rotation.set(.34,.42,-.44),F.add(R)}F.visible=!1,F.renderOrder=4,F.userData.fieldDynamic=!0,p.add(F);function k(d,R,Z){const _=Y[n++%h];_.x=d,_.z=R,_.t=_.maxT=26,_.scale=Z||1}const v="ontouchstart"in window||navigator.maxTouchPoints>0;function X(d,R,Z,_,ft,at,it,I,nt,G){const q=it==="low"||!!I,rt=q||v&&it==="med";C.uniforms.uPixelRatio.value=nt||1;const st=R==="goal"||R==="outro"||R==="play"&&ft>6;C.uniforms.uRate.value=st?.42:R==="play"?.018:.01,x.visible=!q&&(st||_==="night"||_==="dusk"),i.uniforms.uPixelRatio.value=nt||1,i.uniforms.uPyroAmt.value=rt?0:et(at||0,0,1.5),i.uniforms.uOpacity.value=rt?0:Z!=="rain"&&_==="night"?.36:0,u.visible=!rt&&(i.uniforms.uOpacity.value>.01||at>.08);const Mt=rt||Z!=="clear"||_==="night"?0:et((_==="dusk"?.042:.022)*(G!==void 0?G:0),0,.05);M.uniforms.uOpacity.value=Mt,_==="dusk"?M.uniforms.uColor.value.setHex(16758891):M.uniforms.uColor.value.setHex(16771517),F.visible=Mt>.004;const gt=rt?0:Z==="fog"?.34:Z==="rain"?.14:_==="dusk"?.08:_==="night"?.07:0;H.uniforms.uOpacity.value=gt,H.uniforms.uPyroAmt.value=rt?0:et(at||0,0,1.5),T.visible=!rt&&(gt>.02||at>.02);const ut=Math.max(0,d||0);let lt=0;for(let Rt=0;Rt<h;Rt++){const mt=Y[Rt];if(mt.t<=0||(ut>0&&(mt.t-=ut),mt.t<=0))continue;const Ct=1-mt.t/mt.maxT,Pt=(.35+Ct*2.15)*mt.scale*(1-Ct*.12),pt=(1-Ct)*(1-Ct);o.position.set(mt.x,.023,mt.z),o.scale.set(Pt,1,Pt),o.updateMatrix(),A.setMatrixAt(lt,o.matrix),f.setRGB(.56*pt,.74*pt,.9*pt),A.setColorAt(lt,f),lt++}A.count=lt,A.visible=lt>0,lt>0&&(A.instanceMatrix.needsUpdate=!0,A.instanceColor&&(A.instanceColor.needsUpdate=!0))}function S(d,R,Z){H.uniforms.uPyroCenter.value.set(d,R),H.uniforms.uPyroColor.value.setHex(Z||12123965),i.uniforms.uPyroColor.value.setHex(Z||12123965)}return{setCrowdPositions:y,spawnRipple:k,update:X,setPyroBurst:S,mistMesh:T,flashPts:x,motePts:u,ripIM:A,sunShaftGroup:F}}function de(p,r,t,m,$){const a=new THREE.Shape;a.moveTo(-.22,0),a.lineTo(.22,0),a.lineTo(0,-.78),a.closePath();const e=new THREE.ShapeGeometry(a,4),E=18,w=new THREE.MeshStandardMaterial({color:16777215,roughness:.62,metalness:.05,side:THREE.DoubleSide});w.customProgramCacheKey=()=>"cb_roof_pennant_v69",w.onBeforeCompile=b=>{b.uniforms.uTime=r.uTime,b.uniforms.uWind=r.uWind,b.vertexShader=b.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;
uniform vec2 uWind;`).replace("#include <begin_vertex>",`#include <begin_vertex>
float pPin = clamp(-position.y / 0.78, 0.0, 1.0);
float wSpd = length(uWind) + 0.4;
float instPhase = instanceMatrix[3][0] * 0.43;
transformed.z += sin(uTime * (3.2 + wSpd * 0.8) + instPhase - pPin * 2.8) * (0.06 + min(wSpd, 4.0) * 0.03) * pPin;
transformed.x += cos(uTime * 2.1 + instPhase) * 0.025 * pPin;`)};const C=new THREE.InstancedMesh(e,w,E),x=new THREE.Object3D,y=new THREE.Color,z=Math.max(12,t*1.75);for(let b=0;b<E;b++){const s=-z*.5+(b+.5)*(z/E);x.position.set(s,m,$),x.rotation.set(0,0,0),x.scale.set(1,1,1),x.updateMatrix(),C.setMatrixAt(b,x.matrix),y.setHex(b%2===0?3835647:16742938),C.setColorAt(b,y)}C.instanceMatrix.needsUpdate=!0,C.instanceColor&&(C.instanceColor.needsUpdate=!0),C.frustumCulled=!1,p.add(C);function P(b,s){for(let i=0;i<E;i++)y.setHex(i%2===0?b:s),C.setColorAt(i,y);C.instanceColor&&(C.instanceColor.needsUpdate=!0)}return{mesh:C,setTeamColors:P}}function pe(p,r){const t=(()=>{let l=133742;return()=>(l=l*1664525+1013904223>>>0,l/4294967296)})(),m=12,$=new THREE.RingGeometry(.36,.62,28),a=[];for(let l=0;l<m;l++){const D=new THREE.MeshBasicMaterial({color:16777215,transparent:!0,opacity:0,blending:THREE.AdditiveBlending,depthWrite:!1,side:THREE.DoubleSide,toneMapped:!1}),B=new THREE.Mesh($,D);B.visible=!1,B.renderOrder=6,B.frustumCulled=!1,p.add(B),a.push({mesh:B,mat:D,t:0,maxT:1,maxScale:1,col:new THREE.Color(16777215)})}let e=0;function E(l,D,B,J,K,Q,O,vt){const ot=a[e++%m];ot.col.setHex(J||12123965),ot.mat.color.copy(ot.col),ot.mesh.position.set(l,Math.max(.035,D||.04),B),ot.mesh.rotation.set(vt!==void 0?vt:-Math.PI/2,O||0,0),ot.mesh.scale.setScalar(.22),ot.maxScale=K||2.8,ot.t=ot.maxT=Math.max(8,Q||22),ot.mesh.visible=!0}const w=64,C=new THREE.DodecahedronGeometry(.064,0),x=new THREE.MeshLambertMaterial({color:16777215}),y=new THREE.InstancedMesh(C,x,w);y.instanceMatrix.setUsage(THREE.DynamicDrawUsage),y.frustumCulled=!1,y.visible=!1,y.count=0,p.add(y);const z=[];for(let l=0;l<w;l++)z.push({x:0,y:-10,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rvx:0,rvy:0,t:0,maxT:28,sc:1,col:3116860});let P=0;const b=new THREE.Object3D,s=new THREE.Color,i=[2521906,3711814,4928285,1989670,6439718],u=[15267071,13953274,16777215,12836341];function H(l,D,B,J,K,Q){const O=Math.min(20,Math.max(1,K||4)),vt=Math.hypot(B||0,J||0)>.05?Math.atan2(J,B):t()*6.283,ot=Q?u:i;for(let tt=0;tt<O;tt++){const N=z[P++%w],V=vt+(t()-.5)*2.2,bt=.05+t()*.14;N.x=l+(t()-.5)*.25,N.y=.09+t()*.1,N.z=D+(t()-.5)*.25,N.vx=Math.cos(V)*bt,N.vy=.065+t()*.115,N.vz=Math.sin(V)*bt,N.rx=t()*6.283,N.ry=t()*6.283,N.rvx=(t()-.5)*.35,N.rvy=(t()-.5)*.35,N.sc=.65+t()*.78,N.t=N.maxT=24+t()*18,N.col=ot[t()*ot.length|0]}}const T=8,h=new THREE.TorusGeometry(Math.max(.24,(r||.25)*1.15),.022,6,20),W=[];for(let l=0;l<T;l++){const D=new THREE.MeshBasicMaterial({color:12123965,transparent:!0,opacity:0,blending:THREE.AdditiveBlending,depthWrite:!1,toneMapped:!1}),B=new THREE.Mesh(h,D);B.visible=!1,B.frustumCulled=!1,B.renderOrder=6,p.add(B),W.push({mesh:B,mat:D,t:0,maxT:16})}let U=0,A=0;const Y=new THREE.Vector3,n=new THREE.Vector3;function o(l,D,B,J,K,Q){const O=W[U++%T];O.mat.color.setHex(Q||8246268),O.mesh.position.set(l,Math.max(.16,D),B),Y.set(J||1,0,K||0),Y.lengthSq()<1e-4&&Y.set(1,0,0),Y.normalize(),n.copy(O.mesh.position).add(Y),O.mesh.lookAt(n),O.mesh.scale.setScalar(.55),O.t=O.maxT=16,O.mesh.visible=!0}const f=22,M=new Float32Array(f*3),F=new Float32Array(f*2*3),g=new Float32Array(f*2*3),k=new THREE.BufferGeometry;k.setAttribute("position",new THREE.BufferAttribute(F,3)),k.setAttribute("color",new THREE.BufferAttribute(g,3));const v=[];for(let l=0;l<f-1;l++){const D=l*2,B=D+1,J=D+2,K=D+3;v.push(D,J,B,B,J,K)}k.setIndex(v);const X=new THREE.MeshBasicMaterial({vertexColors:!0,transparent:!0,opacity:.78,blending:THREE.AdditiveBlending,depthWrite:!1,side:THREE.DoubleSide,toneMapped:!1}),S=new THREE.Mesh(k,X);S.frustumCulled=!1,S.visible=!1,S.renderOrder=5,p.add(S);let d=0,R=0,Z=0,_=0;const ft=Math.max(.14,(r||.25)*.85),at=new THREE.RingGeometry(.01,Math.max(.85,(r||.25)*3.8),24);at.rotateX(-Math.PI/2);const it=new THREE.MeshBasicMaterial({color:16743209,transparent:!0,opacity:0,blending:THREE.AdditiveBlending,depthWrite:!1,toneMapped:!1}),I=new THREE.Mesh(at,it);I.position.y=.032,I.visible=!1,I.renderOrder=4,p.add(I);const nt=140,G=new Float32Array(nt*3),q=new Float32Array(nt*3),rt=new Float32Array(nt*3),st=new Float32Array(nt),Mt=new Float32Array(nt),gt=new Float32Array(nt);for(let l=0;l<nt;l++)G[l*3+1]=-100;const ut=new THREE.BufferGeometry;ut.setAttribute("position",new THREE.BufferAttribute(G,3)),ut.setAttribute("color",new THREE.BufferAttribute(rt,3));const lt=(()=>{const l=document.createElement("canvas");l.width=l.height=32;const D=l.getContext("2d"),B=D.createRadialGradient(16,16,1,16,16,16);B.addColorStop(0,"rgba(255,255,255,1)"),B.addColorStop(.45,"rgba(255,255,255,0.65)"),B.addColorStop(1,"rgba(255,255,255,0)"),D.fillStyle=B,D.fillRect(0,0,32,32);const J=new THREE.CanvasTexture(l);return J.needsUpdate=!0,J})(),Rt=new THREE.PointsMaterial({size:.21,map:lt,vertexColors:!0,transparent:!0,opacity:.88,alphaTest:.015,depthWrite:!1,blending:THREE.NormalBlending}),mt=new THREE.Points(ut,Rt);mt.frustumCulled=!1,mt.renderOrder=5,p.add(mt);let Ct=0,Pt=!1;const pt=160,ht=new Float32Array(pt*3),Et=new Float32Array(pt*3),Gt=new Float32Array(pt*3),At=new Float32Array(pt),$t=new Float32Array(pt),Yt=new Float32Array(pt);for(let l=0;l<pt;l++)ht[l*3+1]=-100;const Bt=new THREE.BufferGeometry;Bt.setAttribute("position",new THREE.BufferAttribute(ht,3)),Bt.setAttribute("color",new THREE.BufferAttribute(Gt,3));const me=new THREE.PointsMaterial({size:.25,map:lt,vertexColors:!0,transparent:!0,opacity:.95,alphaTest:.012,depthWrite:!1,blending:THREE.AdditiveBlending,toneMapped:!1}),Ut=new THREE.Points(Bt,me);Ut.frustumCulled=!1,Ut.renderOrder=6,p.add(Ut);let he=0,Nt=!1;const Ht=new THREE.Color;function Xt(l,D,B,J,K,Q,O,vt,ot){const tt=Ct++%nt,N=tt*3;Ht.setHex(O),G[N]=l,G[N+1]=D,G[N+2]=B,q[N]=J,q[N+1]=K,q[N+2]=Q,rt[N]=Ht.r,rt[N+1]=Ht.g,rt[N+2]=Ht.b,st[tt]=Mt[tt]=vt,gt[tt]=ot,Pt=!0}function Zt(l,D,B,J,K,Q,O,vt,ot){const tt=he++%pt,N=tt*3;Ht.setHex(O),ht[N]=l,ht[N+1]=D,ht[N+2]=B,Et[N]=J,Et[N+1]=K,Et[N+2]=Q,Gt[N]=Ht.r,Gt[N+1]=Ht.g,Gt[N+2]=Ht.b,At[tt]=$t[tt]=vt,Yt[tt]=ot,Nt=!0}function ve(l,D,B,J,K,Q,O){const vt=Math.min(18,Math.max(1,Q||5));for(let ot=0;ot<vt;ot++){const tt=.025+t()*.065,N=t()*6.283,V=O?t()<.5?15923455:14281983:t()<.45?13165823:10406130;Xt(l+(t()-.5)*.22,Math.max(.06,D||.08),B+(t()-.5)*.22,(J||0)*.25+Math.cos(N)*tt,(O?.035:.05)+t()*.075,(K||0)*.25+Math.sin(N)*tt,V,O?20+t()*14:14+t()*10,O?.0022:.0048)}}function xe(l,D,B){const J=Math.min(12,Math.max(2,B||6));for(let K=0;K<J;K++){const Q=t()*6.283,O=.015+t()*.04;Xt(l+(t()-.5)*.28,.07+t()*.06,D+(t()-.5)*.28,Math.cos(Q)*O,.016+t()*.032,Math.sin(Q)*O,t()<.7?16054258:14083792,18+t()*14,8e-4)}}function Me(l,D,B,J){E(l,Math.max(.25,D||1.2),B,J||16765530,2.2,16,0,0);for(let K=0;K<16;K++){const Q=t()*6.283,O=.04+t()*.13;Zt(l,Math.max(.25,D||1.2),B,Math.cos(Q)*O,(t()-.2)*.14,Math.sin(Q)*O,t()<.6?J||16764758:16774338,14+t()*12,.0042)}}function ge(l,D,B,J){for(let K=0;K<8;K++){const Q=t()*6.283,O=.02+t()*.045;Xt(l+(t()-.5)*.42,et(D+(t()-.5)*.35,.25,2.2),B+(t()-.5)*.42,Math.cos(Q)*O,.015+t()*.032,Math.sin(Q)*O,15923199,16+t()*12,5e-4)}for(let K=0;K<6;K++){const Q=t()*6.283,O=.035+t()*.075;Zt(l,et(D,.25,2.2),B,Math.cos(Q)*O,(t()-.2)*.06,Math.sin(Q)*O,J||12123965,12+t()*10,.0022)}}const wt=[];function Ee(l,D,B){wt.push({x:l,z:-D,t:54,col:B||16749108}),wt.push({x:l,z:D,t:54,col:B||16749108}),wt.length>8&&wt.splice(0,wt.length-8)}function we(l,D,B,J,K,Q,O,vt,ot,tt,N){const V=Math.max(0,l||0);if(V>0&&wt.length)for(let j=wt.length-1;j>=0;j--){const c=wt[j];if(c.t-=V,c.t<=0){wt.splice(j,1);continue}if(!N)for(let L=0;L<2;L++)Zt(c.x+(t()-.5)*.25,.25,c.z+(t()-.5)*.25,(t()-.5)*.045,.14+t()*.12,(t()-.5)*.045,t()<.55?16751672:c.col||16769138,20+t()*14,.0028)}if(Pt){let j=!1;for(let c=0;c<nt;c++)if(!(st[c]<=0))if(V>0){st[c]-=V;const L=c*3;q[L+1]-=gt[c]*V,G[L]+=q[L]*V,G[L+1]+=q[L+1]*V,G[L+2]+=q[L+2]*V,G[L+1]<.04&&(G[L+1]=.04,q[L+1]*=-.18,q[L]*=.72,q[L+2]*=.72),st[c]<=0?G[L+1]=-100:j=!0}else j=!0;Pt=j,ut.attributes.position.needsUpdate=!0}if(Nt){let j=!1;for(let c=0;c<pt;c++)if(!(At[c]<=0))if(V>0){At[c]-=V;const L=c*3;if(Et[L+1]-=Yt[c]*V,ht[L]+=Et[L]*V,ht[L+1]+=Et[L+1]*V,ht[L+2]+=Et[L+2]*V,ht[L+1]<.04&&(ht[L+1]=.04,Et[L+1]*=-.35,Et[L]*=.75,Et[L+2]*=.75),At[c]<=0)ht[L+1]=-100;else{const yt=et(At[c]/$t[c],0,1);Gt[L]*=.94+.06*yt,j=!0}}else j=!0;Nt=j,Bt.attributes.position.needsUpdate=!0}for(let j=0;j<m;j++){const c=a[j];if(c.t<=0)continue;if(V>0&&(c.t-=V),c.t<=0){c.mesh.visible=!1;continue}const L=1-c.t/c.maxT,yt=.25+(c.maxScale-.25)*Math.pow(L,.65);c.mesh.scale.setScalar(yt),c.mat.opacity=(1-L)*(1-L)*.72}let bt=0;for(let j=0;j<w;j++){const c=z[j];if(c.t<=0||(V>0&&(c.t-=V,c.vy-=.0055*V,c.x+=c.vx*V,c.y+=c.vy*V,c.z+=c.vz*V,c.rx+=c.rvx*V,c.ry+=c.rvy*V,c.y<.05&&(c.y=.05,c.vy=Math.abs(c.vy)*.34,c.vx*=.62,c.vz*=.62)),c.t<=0))continue;const L=c.t/c.maxT,yt=c.sc*Math.min(1,L*2.2);b.position.set(c.x,c.y,c.z),b.rotation.set(c.rx,c.ry,0),b.scale.set(yt,yt*.75,yt),b.updateMatrix(),y.setMatrixAt(bt,b.matrix),s.setHex(c.col),y.setColorAt(bt,s),bt++}y.count=bt,y.visible=bt>0,bt>0&&(y.instanceMatrix.needsUpdate=!0,y.instanceColor&&(y.instanceColor.needsUpdate=!0)),A>0&&V>0&&(A-=V),D&&B&&!N&&(tt||ot>13.5)&&A<=0&&V>0&&(o(J,K,Q,O,vt,tt?16743209:8246268),A=tt?3.2:5.5);for(let j=0;j<T;j++){const c=W[j];if(c.t<=0)continue;if(V>0&&(c.t-=V),c.t<=0){c.mesh.visible=!1;continue}const L=1-c.t/c.maxT;c.mesh.scale.setScalar(.55+L*1.45),c.mat.opacity=(1-L)*(1-L)*.62}const be=Math.hypot(J-Z,Q-_);if(Z=J,_=Q,!D||!B||N||be>3.5)R=0,d=0,S.visible=!1;else{if(ot>8.2||tt){const j=d*3;M[j]=J,M[j+1]=K,M[j+2]=Q,d=(d+1)%f,R<f&&R++}else R>0&&V>0&&(R=Math.max(0,R-1));if(R>2){const j=(d-R+f)%f,c=tt?1:.48,L=tt?.44:.88,yt=tt?.08:1,Te=et((ot-6.5)/11,.25,1)*(tt?1.25:.9);for(let Tt=0;Tt<R;Tt++){const Wt=(j+Tt)%f*3,qt=M[Wt],Kt=M[Wt+1],Qt=M[Wt+2],te=Tt>0?(j+Tt-1)%f*3:Wt,ee=Tt<R-1?(j+Tt+1)%f*3:Wt;let Ot=M[ee]-M[te],Vt=M[ee+2]-M[te+2];const oe=Math.hypot(Ot,Vt)||1;Ot/=oe,Vt/=oe;const ae=-Vt,ne=Ot,jt=Tt/(R-1),kt=ft*(.12+.88*jt)*(tt?1.35:1),xt=Tt*6;F[xt]=qt+ae*kt,F[xt+1]=Kt,F[xt+2]=Qt+ne*kt,F[xt+3]=qt-ae*kt,F[xt+4]=Kt,F[xt+5]=Qt-ne*kt;const Ft=jt*jt*Te;g[xt]=c*Ft,g[xt+1]=L*Ft,g[xt+2]=yt*Ft,g[xt+3]=c*Ft,g[xt+4]=L*Ft,g[xt+5]=yt*Ft}k.setDrawRange(0,(R-1)*6),k.attributes.position.needsUpdate=!0,k.attributes.color.needsUpdate=!0,S.visible=!0}else S.visible=!1}const Jt=D&&!N&&(tt||ot>11.5);if(I.visible=Jt,Jt){const j=Math.max(0,1-Math.max(0,K-(r||.25))*.42);I.position.set(J,.032,Q),I.scale.setScalar((tt?1.35:.95)*(.7+j*.35)),it.color.setHex(tt?16743209:8246268),it.opacity=j*(tt?.56:et((ot-11.5)/14,.12,.38))}}function ye(){for(let l=0;l<m;l++)a[l].t=0,a[l].mesh.visible=!1;for(let l=0;l<w;l++)z[l].t=0;y.count=0,y.visible=!1;for(let l=0;l<T;l++)W[l].t=0,W[l].mesh.visible=!1;R=0,d=0,S.visible=!1,I.visible=!1,wt.length=0,st.fill(0);for(let l=0;l<nt;l++)G[l*3+1]=-100;ut.attributes.position.needsUpdate=!0,Pt=!1,At.fill(0);for(let l=0;l<pt;l++)ht[l*3+1]=-100;Bt.attributes.position.needsUpdate=!0,Nt=!1}return{spawnShockwave:E,spawnClods:H,spawnSpeedRing:o,spawnSpray:ve,spawnChalkDust:xe,spawnPostSparks:Me,spawnNetPuff:ge,spawnPyroJet:Ee,update:we,clear:ye}}window.CowballGfxV68={samplePuddle:re,getActorMaps:se,buildMatchBall32Panel:ie,createPitchWearSystem:le,createGrass3DField:ce,createSnowDrifts:ue,createAtmosphereEffects:fe,createRoofPennants:de,createMatchVfxSystem:pe}})();
