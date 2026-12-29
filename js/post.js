// Final image: HDR render, contact shadows from depth, glow, sun shafts, film curve and light colour grading.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { U, mobile } from './core.js';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(R) {
  const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const hdr = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: mobile ? 0 : 4 });
  hdr.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const ao = T({ type: THREE.UnsignedByteType }),
    ao2 = T({ type: THREE.UnsignedByteType }),
    b1 = T(),
    b2 = T(),
    c1 = T(),
    c2 = T(),
    s1 = T(),
    s2 = T();
  const mk = (f, u) =>
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: VS,
        fragmentShader: 'varying vec2 v;\n' + f,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    tx = (t) => ({ value: t.texture || t });
  const cu = { near: { value: 0.1 }, far: { value: 100 }, tan: { value: new THREE.Vector2(1, 1) }, px: { value: new THREE.Vector2() } };
  const DEP =
    'uniform sampler2D dT;uniform float near,far;uniform vec2 tan,px;float ld(vec2 u){float d=texture2D(dT,u).r;return near*far/(far-d*(far-near));}vec3 pos(vec2 u){float z=ld(u);return vec3((u*2.-1.)*tan*z,-z);}\n';
  const mAO = mk(
    DEP +
      `uniform float seed;vec2 sn(vec2 u){vec2 S=vec2(textureSize(dT,0));return(floor(u*S)+.5)/S;}void main(){vec2 v_=sn(v+px*.1);float d0=texture2D(dT,v_).r;if(d0>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=pos(v_),a=pos(sn(v_+vec2(px.x,0.)))-p,b=p-pos(sn(v_-vec2(px.x,0.))),c=pos(sn(v_+vec2(0.,px.y)))-p,d=p-pos(sn(v_-vec2(0.,px.y)));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d,n=normalize(cross(dx,dy));
    float z=-p.z,rad=clamp(z*.05,.45,9.),k=rad/(z*tan.y)*.5,an=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;k=min(k,.22);
    for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,r=k*f;float t=an+float(i)*2.39996;vec2 u=sn(1.-abs(1.-abs(v_+vec2(cos(t)*tan.y/tan.x,sin(t))*r)));vec3 q=pos(u)-p;float l=dot(q,q),h=max(dot(q,n)-.012*z*.06-.01*rad,0.);float fa=max(0.,1.-l/(rad*rad));s+=fa*fa*h/(l*.5+rad*rad*.02)*rad;}
    float o=exp(-s*.17);gl_FragColor=vec4(o,0.,0.,1.);}`,
    { dT: { value: hdr.depthTexture }, ...cu },
  );
  const mBl = mk(
    DEP +
      `uniform sampler2D t;uniform vec2 dir;void main(){float z=ld(v),s=0.,w=0.;for(int i=-3;i<4;i++){vec2 u=v+dir*float(i);float k=exp(-abs(ld(u)-z)/(z*.02+.02))*(4.-abs(float(i)));s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`,
    { dT: { value: hdr.depthTexture }, t: tx(ao), dir: { value: new THREE.Vector2() }, ...cu },
  );
  const mBr = mk(
    `uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,v+(vec2(mod(float(i),2.),floor(float(i)/2.))-.5)*px*2.).rgb,vec3(14.));if(s.g>=0.)c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,l),1.);}`,
    { t: tx(hdr), px: { value: new THREE.Vector2() }, th: { value: 1.1 } },
  );
  const mGa = mk(
    `uniform sampler2D t;uniform vec2 dir;void main(){vec3 c=texture2D(t,v).rgb*.2042;c+=(texture2D(t,v+dir*1.407).rgb+texture2D(t,v-dir*1.407).rgb)*.3045;c+=(texture2D(t,v+dir*3.294).rgb+texture2D(t,v-dir*3.294).rgb)*.0934;gl_FragColor=vec4(c,1.);}`,
    { t: tx(b1), dir: { value: new THREE.Vector2() } },
  );
  const mSh = mk(
    `uniform sampler2D dT,t;uniform vec2 sun;uniform float asp,st;void main(){if(st<.5){float d=texture2D(dT,v).r;vec2 q=(v-sun)*vec2(asp,1.);gl_FragColor=vec4(vec3(step(.99999,d)*exp(-dot(q,q)*5.)),1.);return;}vec2 d=(sun-v)*(st<1.5?.09:.030);vec3 c=vec3(0.);float w=1.,s=0.;for(int i=0;i<12;i++){c+=texture2D(t,v+d*float(i)).rgb*w;s+=w;w*=.93;}gl_FragColor=vec4(c/s,1.);}`,
    { dT: { value: hdr.depthTexture }, t: tx(s2), sun: { value: new THREE.Vector2() }, asp: { value: 1 }, st: { value: 0 } },
  );
  const mOut = mk(
    DEP +
      `uniform sampler2D t,aT,bT,cT,sT;uniform float ex,aoK,shK,uNight,uWet,uTime,blK;uniform vec3 uSunC;
    vec3 film(vec3 x){x*=1.5;const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
    void main(){vec3 c=texture2D(t,v).rgb;if(!(c.g>=0.&&c.g<1e4))c=vec3(.2);float z=ld(v);if(aoK>0.){float a=texture2D(aT,v).r;float l=dot(c,vec3(.3,.6,.1));a=mix(a,1.,smoothstep(.6,2.2,l)*.6);c*=mix(1.,a,aoK*exp(-z*.0011));}
    c+=texture2D(bT,v).rgb*blK+texture2D(cT,v).rgb*blK*.8;c+=uSunC*texture2D(sT,v).rgb*shK;c*=ex;c=film(c);
    float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,mix(1.07,.97,uNight));c=mix(c,c*vec3(.94,.99,1.07),uNight*.6+uWet*.18);c+=(1.-l)*l*vec3(.018,.004,-.020)*(1.-uNight)*(1.-uWet);
    vec2 q=v-.5;c*=1.-dot(q,q)*.34;gl_FragColor=linearToOutputTexel(vec4(c,1.));gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}`,
    {
      t: tx(hdr),
      aT: tx(ao),
      bT: tx(b1),
      cT: tx(c1),
      sT: tx(s1),
      dT: { value: hdr.depthTexture },
      ...cu,
      ex: { value: 1 },
      aoK: { value: 1 },
      shK: { value: 0 },
      blK: { value: 0.05 },
      uNight: U.uNight,
      uWet: U.uWet,
      uTime: U.uTime,
      uSunC: U.uSunC,
    },
  );
  const Q = new FullScreenQuad(mAO),
    run = (m, t) => {
      Q.material = m;
      R.setRenderTarget(t);
      Q.render(R);
    };
  let W = 0,
    H = 0;
  const pv = new THREE.Vector3(),
    sv = new THREE.Vector3();
  return {
    hdr,
    ex: 1,
    resize(w, h) {
      if (w === W && h === H) return;
      W = w;
      H = h;
      hdr.setSize(w, h);
      const s = (t, k) => t.setSize(Math.max(2, (w / k) | 0), Math.max(2, (h / k) | 0));
      s(ao, 2);
      s(ao2, 2);
      s(b1, 4);
      s(b2, 4);
      s(c1, 12);
      s(c2, 12);
      s(s1, 4);
      s(s2, 4);
    },
    render(scene, cam, q, dt, ex) {
      R.setRenderTarget(hdr);
      R.render(scene, cam);
      cu.near.value = cam.near;
      cu.far.value = cam.far;
      const ty = Math.tan((cam.fov * Math.PI) / 360);
      cu.tan.value.set(ty * cam.aspect, ty);
      const night = U.uNight.value;
      if (q > 0) {
        cu.px.value.set(1 / ao.width, 1 / ao.height);
        run(mAO, ao);
        mBl.uniforms.t.value = ao.texture;
        mBl.uniforms.dir.value.set(1 / ao.width, 0);
        run(mBl, ao2);
        mBl.uniforms.t.value = ao2.texture;
        mBl.uniforms.dir.value.set(0, 1 / ao.height);
        run(mBl, ao);
      }
      mBr.uniforms.px.value.set(1 / W, 1 / H);
      mBr.uniforms.th.value = night > 0.5 ? 0.42 : 1.5;
      run(mBr, b1);
      const g = (a, b, k) => {
        mGa.uniforms.t.value = a.texture;
        mGa.uniforms.dir.value.set(k / a.width, 0);
        run(mGa, b);
        mGa.uniforms.t.value = b.texture;
        mGa.uniforms.dir.value.set(0, k / a.height);
        run(mGa, a);
      };
      g(b1, b2, 1);
      mGa.uniforms.t.value = b1.texture;
      mGa.uniforms.dir.value.set(0, 0);
      run(mGa, c1);
      g(c1, c2, 1.3);
      g(c1, c2, 2);
      // shafts only when the sun is in or near the frame
      sv.copy(U.uSun.value).multiplyScalar(1000).add(cam.position).project(cam);
      cam.getWorldDirection(pv);
      const face = pv.dot(U.uSun.value);
      let sh = 0;
      if (q > 0 && face > 0.2 && night < 0.6) {
        sh = Math.min(1, (face - 0.2) * 2.2) * (1 - U.uWet.value * 0.9) * (1 - night);
        mSh.uniforms.sun.value.set(sv.x * 0.5 + 0.5, sv.y * 0.5 + 0.5);
        mSh.uniforms.asp.value = cam.aspect;
        mSh.uniforms.st.value = 0;
        run(mSh, s1);
        mSh.uniforms.t.value = s1.texture;
        mSh.uniforms.st.value = 1;
        run(mSh, s2);
        mSh.uniforms.t.value = s2.texture;
        mSh.uniforms.st.value = 2;
        run(mSh, s1);
      }
      mOut.uniforms.shK.value = sh * (0.16 + 0.5 * Math.max(0, 1 - U.uSun.value.y * 2.2));
      mOut.uniforms.aoK.value = q > 0 ? 0.95 : 0;
      mOut.uniforms.blK.value = night > 0.5 ? 0.3 : 0.06;
      this.ex += (ex - this.ex) * Math.min(1, dt * 2);
      mOut.uniforms.ex.value = this.ex;
      run(mOut, null);
    },
  };
}
