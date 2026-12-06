(function(){"use strict";Promise.resolve();function S(t){return typeof document>"u"?`/my_model/${t}`:new URL(`my_model/${t}`,document.baseURI).href}S("model.json"),S("metadata.json");const w=Object.freeze({low:1400,medium:2800,high:5200});function f(t){let a=t>>>0;return a=Math.imul(a^a>>>16,2146121005),a=Math.imul(a^a>>>15,2221713035),((a^a>>>16)>>>0)/4294967296}function F(t,a="high"){const o=w[a]??w.high,l=new Array(o);for(let i=0;i<o;i+=1){const r=t+Math.imul(i+1,2654435769)>>>0;let n=(f(r)*2-1)*6.6,g=(f(r^2742345361)*2-1)*3.8;const x=f(r^1327217884)*8.3-5.7,D=Math.hypot(n,g);if(x>-.4&&D<1.3){const L=Math.atan2(g,n);n=Math.cos(L)*1.3,g=Math.sin(L)*1.3}const O=x<-.4?1-.32*Math.max(0,1-D/2.5):1,z=f(r^2135587861),M=f(r^984885215)>.945;l[i]={position:[n,g,x],normal:[0,0,1],phase:f(r^1540483477),growth:(M?1+f(r^2178132295)*.28:.7+f(r^2178132295)*.34)*O,size:M?2.2+z*1.35:.3+Math.pow(z,1.7)*1.75,kind:"filament"}}return l.sort((i,r)=>i.position[2]-r.position[2])}let d,e,c,p,v=0,u=!1,b,y=0,A=null,P,T,h=1,m=1,E=96;const s={},U=`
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
uniform float uMaxPointSize;
varying vec3 vData;
void main() {
  // 固定世界坐标和独立时钟：新雕塑不会改变星空的种子或运动方向。
  float z = mod(aPosition.z + 5.7 + uTime * 0.012, 8.3) - 5.7;
  vec3 world = vec3(aPosition.xy, z) * uRadius;
  vec3 forward = normalize(uTarget - uEye);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 delta = world - uEye;
  float depth = dot(delta, forward);
  float tanHalf = 0.57735026919;
  vec2 ndc = vec2(dot(delta, right) / uAspect, dot(delta, up)) / max(depth * tanHalf, 0.001);
  gl_Position = depth > 5.0 ? vec4(ndc, 0.0, 1.0) : vec4(2.0, 2.0, 0.0, 1.0);
  float spread = 0.75 + aData.z * 1.05;
  float closeGuard = clamp(depth / max(1.0, uCameraDistance * 0.40), 0.025, 1.0);
  float shimmer = 1.0;
  float pointWorld = min(2.0, max(0.7, uRadius * 0.005)) * spread * closeGuard * shimmer;
  float normalSize = pointWorld * uHeight / max(depth * tanHalf, 1.0);
  gl_PointSize = clamp(normalSize, 1.0, min(2.2, uMaxPointSize));
  vData = aData;
}`,C=`
precision mediump float;
varying vec3 vData;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = length(q);
  if (r > 1.0) discard;
  vec3 ice = vec3(0.32, 0.72, 1.0);
  vec3 lilac = vec3(0.68, 0.42, 1.0);
  vec3 rose = vec3(1.0, 0.37, 0.75);
  vec3 gold = vec3(1.0, 0.68, 0.32);
  vec3 teal = vec3(0.25, 0.95, 0.85);
  vec3 pearl = vec3(0.85, 0.90, 1.0);
  float band = vData.x * 6.0;
  vec3 colour = band < 1.0 ? mix(ice, lilac, band)
    : band < 2.0 ? mix(lilac, rose, band - 1.0)
    : band < 3.0 ? mix(rose, gold, band - 2.0)
    : band < 4.0 ? mix(gold, teal, band - 3.0)
    : band < 5.0 ? mix(teal, pearl, band - 4.0)
    : mix(pearl, ice, band - 5.0);
  float halo = exp(-r*r*7.0);
  float core = 0.0;
  float alpha = min(0.98, (halo*0.32) * vData.y);
  colour = mix(vec3(0.55, 0.60, 0.65), colour, 0.18);
  gl_FragColor = vec4(colour * alpha, alpha);
}`;function R(t,a){const o=e.createShader(t);if(e.shaderSource(o,a),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(o));return o}function I(t){if(d=t,e=d.getContext("webgl",{alpha:!0,antialias:!0,premultipliedAlpha:!0}),!e)throw new Error("Offscreen WebGL unavailable");E=Math.min(160,e.getParameter(e.ALIASED_POINT_SIZE_RANGE)[1]||96),c=e.createProgram();const a=R(e.VERTEX_SHADER,U),o=R(e.FRAGMENT_SHADER,C);if(e.attachShader(c,a),e.attachShader(c,o),e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(c));e.deleteShader(a),e.deleteShader(o),e.useProgram(c);for(const n of["uEye","uTarget","uRadius","uHeight","uAspect","uTime","uCameraDistance","uMaxPointSize"])s[n]=e.getUniformLocation(c,n);p=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,p);const l=24,i=e.getAttribLocation(c,"aPosition"),r=e.getAttribLocation(c,"aData");e.enableVertexAttribArray(i),e.vertexAttribPointer(i,3,e.FLOAT,!1,l,0),e.enableVertexAttribArray(r),e.vertexAttribPointer(r,3,e.FLOAT,!1,l,12),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.disable(e.DEPTH_TEST),e.clearColor(0,0,0,0)}function B(t,a){if(t===P&&a===T)return;const o=F(t,a),l=new Float32Array(o.length*6);for(let i=0;i<o.length;i+=1){const r=o[i],n=i*6;l[n]=r.position[0],l[n+1]=r.position[1],l[n+2]=r.position[2],l[n+3]=r.phase,l[n+4]=r.growth,l[n+5]=r.size}e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,l,e.STATIC_DRAW),v=o.length,P=t,T=a}function _(){if(!(!u||!e)){if(e.viewport(0,0,h,m),e.clear(e.COLOR_BUFFER_BIT),A&&v){const{camera:t,radius:a,cameraDistance:o}=A;e.uniform3f(s.uEye,t.eyeX,t.eyeY,t.eyeZ),e.uniform3f(s.uTarget,t.targetX,t.targetY,t.targetZ),e.uniform1f(s.uRadius,a),e.uniform1f(s.uHeight,m),e.uniform1f(s.uAspect,h/m),e.uniform1f(s.uTime,(performance.now()-y)/1e3),e.uniform1f(s.uCameraDistance,o),e.uniform1f(s.uMaxPointSize,E),e.drawArrays(e.POINTS,0,v)}b=setTimeout(_,33)}}self.onmessage=({data:t})=>{try{t.type==="init"&&I(t.canvas),t.type==="resize"&&(h=t.width,m=t.height,d.width=h,d.height=m),t.type==="start"&&(B(t.seed,t.quality),u||(u=!0,y=performance.now(),_())),t.type==="view"&&(A=t),t.type==="stop"&&(u=!1,clearTimeout(b),e==null||e.clear(e.COLOR_BUFFER_BIT))}catch(a){self.postMessage({type:"error",message:String(a)}),u=!1,clearTimeout(b)}}})();
