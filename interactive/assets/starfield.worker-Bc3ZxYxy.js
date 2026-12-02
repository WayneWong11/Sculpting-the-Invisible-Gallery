(function(){"use strict";Promise.resolve();function T(t){return typeof document>"u"?`/my_model/${t}`:new URL(`my_model/${t}`,document.baseURI).href}T("model.json"),T("metadata.json");const D=Object.freeze({low:{stars:800,dust:550},medium:{stars:1600,dust:1100},high:{stars:3200,dust:2200}}),F=[-3.6,2.9,-1.8,4.1],O=[-1.4,-1.6,1.8,1.1];function s(t){let a=t>>>0;return a=Math.imul(a^a>>>16,2146121005),a=Math.imul(a^a>>>15,2221713035),((a^a>>>16)>>>0)/4294967296}function z(t,a="high"){const o=D[a]??D.high,n=o.stars+o.dust,l=new Array(n);for(let i=0;i<n;i+=1){const r=t+Math.imul(i+1,2654435769)>>>0,m=i>=o.stars,L=Math.floor(s(r^1831565813)*4),Y=F[L],N=O[L];let g=m?Y+(s(r)+s(r^1931255237)-1)*3:(s(r)*2-1)*6.6,v=m?N+(s(r^2742345361)+s(r^1351203265)-1)*1.8:(s(r^2742345361)*2-1)*3.8;const w=s(r^1327217884)*8.3-5.7,U=Math.hypot(g,v);if(w>-.4&&U<1.3){const C=Math.atan2(v,g);g=Math.cos(C)*1.3,v=Math.sin(C)*1.3}const G=w<-.4?1-.48*Math.max(0,1-U/2.5):1;l[i]={position:[g,v,w],normal:[0,0,1],phase:s(r^1540483477),growth:((m?.48:.7)+s(r^2178132295)*(m?.4:.3))*G,size:.18+s(r^2135587861)*.82,kind:m?"free":"filament"}}return l.sort((i,r)=>i.position[2]-r.position[2])}let h,e,c,b,x=0,f=!1,A,R=0,y=null,E,S,p=1,d=1;const u={},M=`
precision highp float;
attribute vec3 aPosition;
attribute vec3 aData;
uniform vec3 uEye;
uniform vec3 uTarget;
uniform float uRadius;
uniform float uHeight;
uniform float uAspect;
uniform float uTime;
uniform float uCameraDistance;
varying vec3 vData;
void main() {
  // 固定世界坐标和独立时钟：新雕塑不会改变星空的种子或运动方向。
  float z = mod(aPosition.z + 5.7 + uTime * 0.045, 8.3) - 5.7;
  vec3 world = vec3(aPosition.xy, z) * uRadius;
  vec3 forward = normalize(uTarget - uEye);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 delta = world - uEye;
  float depth = dot(delta, forward);
  float tanHalf = 0.57735026919;
  vec2 ndc = vec2(dot(delta, right) / uAspect, dot(delta, up)) / max(depth * tanHalf, 0.001);
  gl_Position = depth > 5.0 ? vec4(ndc, 0.0, 1.0) : vec4(2.0, 2.0, 0.0, 1.0);
  float dust = step(0.5, aData.z);
  float spread = mix(0.60 + aData.x * 0.85, 2.2 + aData.x * 1.4, dust);
  float closeGuard = clamp(depth / max(1.0, uCameraDistance * 0.40), 0.025, 1.0);
  float shimmer = 0.94 + 0.06 * sin(uTime * 0.52 + aData.x * 29.0);
  float pointWorld = min(6.5, max(2.2, uRadius * 0.015)) * spread * closeGuard * shimmer;
  gl_PointSize = clamp(pointWorld * uHeight / max(depth * tanHalf, 1.0), 1.0, 50.0);
  vData = aData;
}`,B=`
precision mediump float;
varying vec3 vData;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = length(q);
  if (r > 1.0) discard;
  vec3 ice = vec3(0.55, 0.80, 1.0);
  vec3 lilac = vec3(0.79, 0.64, 1.0);
  vec3 rose = vec3(1.0, 0.64, 0.83);
  vec3 gold = vec3(1.0, 0.82, 0.58);
  vec3 pearl = vec3(0.94, 0.96, 1.0);
  float band = vData.x * 5.0;
  vec3 colour = band < 1.0 ? mix(ice, lilac, band)
    : band < 2.0 ? mix(lilac, rose, band - 1.0)
    : band < 3.0 ? mix(rose, gold, band - 2.0)
    : band < 4.0 ? mix(gold, pearl, band - 3.0)
    : mix(pearl, ice, band - 4.0);
  float starAlpha = (exp(-r*r*4.3)*0.40 + exp(-r*r*16.0)*0.75)*vData.y;
  float dustAlpha = (exp(-r*r*3.8)*0.12 + exp(-r*r*11.0)*0.055)*vData.y;
  float alpha = min(0.95, mix(starAlpha, dustAlpha, step(0.5, vData.z)) * 0.82);
  gl_FragColor = vec4(colour * alpha, alpha);
}`;function _(t,a){const o=e.createShader(t);if(e.shaderSource(o,a),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(o));return o}function H(t){if(h=t,e=h.getContext("webgl",{alpha:!0,antialias:!0,premultipliedAlpha:!0}),!e)throw new Error("Offscreen WebGL unavailable");c=e.createProgram();const a=_(e.VERTEX_SHADER,M),o=_(e.FRAGMENT_SHADER,B);if(e.attachShader(c,a),e.attachShader(c,o),e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(c));e.deleteShader(a),e.deleteShader(o),e.useProgram(c);for(const r of["uEye","uTarget","uRadius","uHeight","uAspect","uTime","uCameraDistance"])u[r]=e.getUniformLocation(c,r);b=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,b);const n=24,l=e.getAttribLocation(c,"aPosition"),i=e.getAttribLocation(c,"aData");e.enableVertexAttribArray(l),e.vertexAttribPointer(l,3,e.FLOAT,!1,n,0),e.enableVertexAttribArray(i),e.vertexAttribPointer(i,3,e.FLOAT,!1,n,12),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.disable(e.DEPTH_TEST),e.clearColor(0,0,0,0)}function I(t,a){if(t===E&&a===S)return;const o=z(t,a),n=new Float32Array(o.length*6);for(let l=0;l<o.length;l+=1){const i=o[l],r=l*6;n[r]=i.position[0],n[r+1]=i.position[1],n[r+2]=i.position[2],n[r+3]=i.phase,n[r+4]=i.growth,n[r+5]=i.kind==="free"?1:0}e.bindBuffer(e.ARRAY_BUFFER,b),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW),x=o.length,E=t,S=a}function P(){if(!(!f||!e)){if(e.viewport(0,0,p,d),e.clear(e.COLOR_BUFFER_BIT),y&&x){const{camera:t,radius:a,cameraDistance:o}=y;e.uniform3f(u.uEye,t.eyeX,t.eyeY,t.eyeZ),e.uniform3f(u.uTarget,t.targetX,t.targetY,t.targetZ),e.uniform1f(u.uRadius,a),e.uniform1f(u.uHeight,d),e.uniform1f(u.uAspect,p/d),e.uniform1f(u.uTime,(performance.now()-R)/1e3),e.uniform1f(u.uCameraDistance,o),e.drawArrays(e.POINTS,0,x)}A=setTimeout(P,33)}}self.onmessage=({data:t})=>{try{t.type==="init"&&H(t.canvas),t.type==="resize"&&(p=t.width,d=t.height,h.width=p,h.height=d),t.type==="start"&&(I(t.seed,t.quality),f||(f=!0,R=performance.now(),P())),t.type==="view"&&(y=t),t.type==="stop"&&(f=!1,clearTimeout(A),e==null||e.clear(e.COLOR_BUFFER_BIT))}catch(a){self.postMessage({type:"error",message:String(a)}),f=!1,clearTimeout(A)}}})();
