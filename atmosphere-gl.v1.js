// WebGL2 atmosphere renderer: 2D global illumination (radiance cascades),
// volumetric clouds, fog, rain and relief lighting. It knows nothing about the
// game: graphics-runtime.v1.js feeds it plain numbers and composites its canvas.
(function installAtmosphereRenderer(root) {
  'use strict';

  const CASCADES = 5;
  const FIELD_ALIGN = 1 << CASCADES;
  const NOISE_SIZE = 64;
  const FLOATS_PER_BODY = 7;

  const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

  const HEAD = `#version 300 es
precision highp float;precision highp sampler3D;
`;

  // Tileable Perlin-Worley (r) and Worley detail (g), one slice per draw.
  const NOISE = `${HEAD}
uniform float uSlice;out vec4 o;
vec3 h3(vec3 p,float n){p=mod(p,n);uvec3 q=uvec3(p)*uvec3(1597334673u,3812015801u,2798796415u);
uvec3 r=(q.x^q.y^q.z)*uvec3(1597334673u,3812015801u,2798796415u);return vec3(r)/4294967295.;}
float grad(vec3 p,float n){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;
for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-u,u,c);
s+=w.x*w.y*w.z*dot(h3(i+c,n)*2.-1.,f-c);}return s;}
float worley(vec3 p,float n){vec3 i=floor(p),f=fract(p);float d=1.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=vec3(x,y,z);
vec3 v=c+h3(i+c,n)-f;d=min(d,dot(v,v));}return 1.-sqrt(d);}
void main(){vec3 p=vec3(gl_FragCoord.xy,uSlice+.5)/${NOISE_SIZE}.;
float g=grad(p*4.,4.)+.5*grad(p*8.,8.)+.25*grad(p*16.,16.);g=clamp(g*.75+.5,0.,1.);
float w=worley(p*4.,4.)*.6+worley(p*8.,8.)*.28+worley(p*16.,16.)*.12;
o=vec4(clamp((g-(1.-w)*.55)/(1.-(1.-w)*.55),0.,1.),w,0.,1.);}`;

  // Emitters and occluders as instanced soft discs. rgb = emission, a = opacity.
  const BODY_VERTEX = `#version 300 es
layout(location=0) in vec3 aBody;layout(location=1) in vec4 aLight;
uniform vec4 uRect;out vec2 vP;out vec4 vL;
void main(){vP=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vL=aLight;
vec2 uv=(aBody.xy+vP*aBody.z-uRect.xy)/uRect.zw;gl_Position=vec4(uv*2.-1.,0.,1.);}`;
  const BODY = `${HEAD}
in vec2 vP;in vec4 vL;out vec4 o;
void main(){o=vL*smoothstep(1.,.55,length(vP));}`;

  // One cascade: 4^(level+1) directions, probes spaced 2^(level+1) texels.
  // Every cascade fills the same field-sized texture, merged top to bottom.
  const CASCADE = `${HEAD}
uniform sampler2D uScene,uUpper,uBounce;uniform vec2 uField;uniform int uLevel;out vec4 o;
uniform vec4 uRect,uBounceRect;
void main(){float side=exp2(float(uLevel+1)),spacing=side;vec2 tile=uField/spacing,px=floor(gl_FragCoord.xy);
vec2 t=floor(px/tile),probe=px-t*tile,origin=(probe+.5)*spacing;float index=t.x+t.y*side,count=side*side;
float a=6.2831853*(index+.5)/count;vec2 dir=vec2(cos(a),sin(a));
float k=pow(4.,float(uLevel)),t0=2.*(k-1.)/3.,dt=2.*k/float(STEPS),lod=max(0.,log2(dt)-.5);
vec3 sum=vec3(0.);float trans=1.;
for(int i=0;i<STEPS;i++){vec2 uv=(origin+dir*(t0+(float(i)+.5)*dt))/uField;
if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)break;
vec4 s=textureLod(uScene,uv,lod);float hit=1.-pow(1.-min(s.a,.98),dt);
vec2 b=(uRect.xy+uv*uRect.zw-uBounceRect.xy)/uBounceRect.zw;
sum+=trans*(s.rgb*dt+hit*.45*textureLod(uBounce,b,0.).rgb);trans*=1.-hit;if(trans<.01)break;}
if(uLevel<${CASCADES - 1}){float side2=side*2.;vec2 tile2=tile*.5,pos=clamp(origin/(spacing*2.),vec2(.5),tile2-.5);
vec3 far=vec3(0.);for(int c=0;c<4;c++){float j=index*4.+float(c);
far+=textureLod(uUpper,(vec2(mod(j,side2),floor(j/side2))*tile2+pos)/uField,0.).rgb;}
sum+=trans*far*.25;}
o=vec4(sum,1.);}`;

  const IRRADIANCE = `${HEAD}
uniform sampler2D uCascade;uniform vec2 uField;out vec4 o;
void main(){vec2 p=gl_FragCoord.xy,h=uField*.5;vec3 s=vec3(0.);
for(int i=0;i<4;i++)s+=textureLod(uCascade,(p+vec2(i&1,i>>1)*h)/uField,0.).rgb;o=vec4(min(s*.25,vec3(6.)),1.);}`;

  const SKY_UNIFORMS = `
uniform sampler3D uNoise;uniform vec4 uRect,uArena,uStrike;uniform vec3 uSun,uSunColor,uAmbient,uFogColor;
uniform vec2 uWind,uCamera;uniform float uCover,uFog,uCameraHeight;
const float Z0=240.,Z1=520.;
// Rotated octaves of unrelated size hide the noise tiling at any zoom.
const mat2 R1=mat2(.8,.6,-.6,.8),R2=mat2(.28,.96,-.96,.28);
float cloud(vec3 p,float lod){float h=clamp((p.z-Z0)/(Z1-Z0),0.,1.);vec2 g=p.xy+uWind;
float region=textureLod(uNoise,vec3(R2*g/3700.,.2),lod).r;
float base=textureLod(uNoise,vec3(R1*g/1150.,p.z/900.),lod).r*.62+textureLod(uNoise,vec3(R2*g/470.,p.z/520.),lod).g*.38;
// Denser columns rise higher, which gives the tops relief to self-shadow.
float d=(base+(region-.45)*.45-(1.-uCover)*.6+.045-h*.4)/.2*smoothstep(0.,.1,h);if(d<=0.)return 0.;
float e=textureLod(uNoise,vec3(R1*g/330.,p.z/330.),lod).g*.6+textureLod(uNoise,vec3(R2*g/125.,p.z/125.),lod).g*.4;
return smoothstep(0.,.8,min(d,1.5)-(1.-e)*.9);}
float cloudShadow(vec2 g){float s=0.;for(int i=0;i<5;i++){float z=mix(Z0,Z1,(float(i)+.5)/5.);
s+=cloud(vec3(g+uSun.xy/uSun.z*z,z),1.);}return exp(-s*.62);}
float outside(vec2 p){vec2 c=(uArena.xy+uArena.zw)*.5,d=abs(p-c)-(uArena.zw-uArena.xy)*.5;
return length(max(d,0.))+min(max(d.x,d.y),0.);}
`;

  // Target 0: clouds over fog (premultiplied). Target 1: cloud shadow on ground.
  const SKY = `${HEAD}${SKY_UNIFORMS}
uniform sampler2D uIrradiance;uniform vec2 uSkySize;layout(location=0) out vec4 o;layout(location=1) out vec4 s;
void main(){vec2 uv=gl_FragCoord.xy/uSkySize,g=uRect.xy+uv*uRect.zw;vec3 glow=textureLod(uIrradiance,uv,0.).rgb;
s=vec4(cloudShadow(g),0.,0.,1.);
float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
vec3 col=vec3(0.);float trans=1.;float visible=smoothstep(560.,900.,uCameraHeight)*mix(.07,.88,smoothstep(-40.,260.,outside(g)));
float dz=(Z1-Z0)/float(CLOUD_STEPS);vec2 toSun=uSun.xy/uSun.z;
if(visible>0.)for(int i=0;i<CLOUD_STEPS;i++){float z=Z1-(float(i)+.35+jitter*.3)*dz;
vec3 p=vec3(uCamera+(g-uCamera)*(1.-z/uCameraHeight),z);float d=cloud(p,0.);if(d<=.003)continue;
float od=0.;for(int j=1;j<=3;j++){float l=float(j)*34.;od+=cloud(p+vec3(toSun*l,l),1.);}
float beer=exp(-od*1.7)*.82+exp(-od*.35)*.18,powder=1.-exp(-d*3.5);
vec2 sd=p.xy-uStrike.xy;float flash=uStrike.z*exp(-dot(sd,sd)/90000.);
vec3 light=uSunColor*beer*mix(.5,1.,powder)*mix(.12,1.15,smoothstep(.1,.95,(z-Z0)/(Z1-Z0)))+uAmbient*(.1+.24*(z-Z0)/(Z1-Z0))+glow*.3*(1.-(z-Z0)/(Z1-Z0))+vec3(.55,.75,1.)*flash;
float a=1.-exp(-d*dz*.03);col+=trans*a*light;trans*=1.-a;if(trans<.02)break;}
col*=visible;float ca=(1.-trans)*visible;
vec2 fw=g+uWind*.8;float drift=(uWind.x+uWind.y)/3000.;
float f=textureLod(uNoise,vec3(R1*fw/1500.,drift),0.).r*.5+textureLod(uNoise,vec3(R2*fw/610.,drift*2.),0.).r*.32+textureLod(uNoise,vec3(R1*(g+uWind*1.3)/240.,drift*3.),0.).g*.18;
f=1.-exp(-uFog*smoothstep(.22,.8,f)*1.1);f*=mix(.6,1.,smoothstep(-60.,220.,outside(g)));
vec3 fog=(uFogColor*(uAmbient+uSunColor*.35*s.r)+glow*.5)*f;
o=vec4(col+fog*(1.-ca),ca+f*.62*(1.-ca));}`;

  // uMode 0: multiply layer (light<=1). 1: color-dodge layer (light>1).
  // 2: premultiplied air: fog, clouds, wet reflections and rain.
  const COMPOSITE = `${HEAD}${SKY_UNIFORMS}
uniform sampler2D uCascade,uScene,uSky,uShadow,uTerrain;uniform vec4 uView,uTerrainRect,uTile;uniform vec2 uField,uSlant;
uniform vec3 uRainColor;uniform float uTime,uRain,uWet,uHasTerrain;uniform int uMode;out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+19.19));}
float height(vec2 g,float lod){return dot(textureLod(uTerrain,(g-uTerrainRect.xy)/uTerrainRect.zw,lod).rgb,vec3(.3,.5,.2));}
float ripples(vec2 g,out vec2 n){n=vec2(0.);float sum=0.;for(int i=0;i<2;i++){vec2 q=g/34.+float(i)*7.3,c=floor(q);
float ph=uTime*1.3+h1(c+float(i)*3.1),age=fract(ph);vec2 d=fract(q)-.5-(h2(c+floor(ph))-.5)*.5;float r=length(d);
float ring=smoothstep(.05,0.,abs(r-age*.3))*(1.-age);sum+=ring;n+=d/max(r,.01)*ring;}return sum;}
float rain(vec2 p){float sum=0.;for(int i=0;i<RAIN_LAYERS;i++){float ph=uTime*1.9+float(i)/float(RAIN_LAYERS),z=(1.-fract(ph))*300.;
float seed=floor(ph)*17.+float(i)*5.3,k=1.-z/max(uCameraHeight,700.);vec2 g=uCamera+(p-uSlant*z-uCamera)*k,cell=vec2(62.);
vec2 id=floor(g/cell+h2(vec2(seed))),c=(id-h2(vec2(seed))+.25+.5*h2(id+seed))*cell,d=g-c;
vec2 dir=normalize((g-uCamera)/900.+uSlant*1.2+vec2(.02,.12));float along=dot(d,dir),across=dot(d,vec2(-dir.y,dir.x));
float fade=sin(fract(ph)*3.14159);
sum+=smoothstep(1.15,.2,abs(across))*smoothstep(15.,2.,abs(along))*fade*step(h1(id+seed*1.7),.3+.5*uRain);}
return sum;}
void main(){vec2 st=(gl_FragCoord.xy-uTile.xy)/uTile.zw;st.y=1.-st.y;vec2 g=mix(uView.xy,uView.zw,st),uv=(g-uRect.xy)/uRect.zw;
vec2 slope=vec2(0.);float ground=.12;
if(uHasTerrain>.5){float e=4.;float hx=height(g+vec2(e,0.),1.)-height(g-vec2(e,0.),1.),hy=height(g+vec2(0.,e),1.)-height(g-vec2(0.,e),1.);
slope=-vec2(hx,hy)*3.2;ground=height(g,2.);}
float basin=textureLod(uNoise,vec3(g/420.,.31),0.).r,puddle=uWet*smoothstep(.5,.64,basin+(.12-ground)*.9);
vec2 rn=vec2(0.);float ring=0.;if(uRain>.01&&uMode==2)ring=ripples(g,rn)*uRain;
vec3 normal=normalize(vec3(slope*(1.-puddle),1.));
vec3 gi=vec3(0.),spec=vec3(0.);vec2 pos=clamp(uv*uField*.5,vec2(.5),uField*.5-.5);
for(int i=0;i<4;i++){float a=6.2831853*(float(i)+.5)/4.;vec2 d=vec2(cos(a),sin(a));
vec3 l=textureLod(uCascade,(vec2(i&1,i>>1)*uField*.5+pos)/uField,0.).rgb;
gi+=l*max(0.,.72+1.5*dot(normal.xy,d));spec+=l*pow(max(0.,.5+.5*dot(normalize(slope*(1.-puddle)+rn*.8+vec2(1e-4)),d)),3.);}
gi*=.25;spec*=.25;
if(uMode==2){vec4 air=textureLod(uSky,uv,0.);float shade=textureLod(uShadow,uv,0.).r;
vec3 wet=(uAmbient*.075+uSunColor*.05*shade)*puddle+spec*(.02*uWet+.1*puddle)+ring*(.25+.75*puddle)*(uAmbient*.1+gi*.12);
float r=uRain>.01?rain(g)*uRain:0.;vec3 drops=uRainColor*(uAmbient*.4+gi*.35+uStrike.z*.35)*r;
o=vec4(min((wet+drops)*(1.-air.a*.7)+air.rgb,vec3(1.)),min(air.a,.9));o.rgb=max(o.rgb+(h1(gl_FragCoord.xy)-.5)/255.,0.);return;}
float shade=textureLod(uShadow,uv,0.).r,occ=0.;vec2 toSun=normalize(uSun.xy)*min(length(uSun.xy)/uSun.z,2.2);
for(int i=1;i<=5;i++){float l=float(i)*6.5;occ=max(occ,min(1.,textureLod(uScene,(g+toSun*l-uRect.xy)/uRect.zw,0.).a)*(1.-float(i)*.12));}
float sun=max(0.,dot(normal,uSun))/max(uSun.z,.2)*shade*(1.-occ*.7);
vec2 sd=g-uStrike.xy;
vec3 light=uAmbient*1.1+uSunColor*sun*1.15+gi*1.5+vec3(.5,.7,1.)*uStrike.z*exp(-dot(sd,sd)/700000.)*.8;
light*=1.-.22*uWet*(1.-puddle*.3);light=max(light,vec3(.5));light=mix(light,3.6-1.8*exp(-(light-1.8)/1.8),step(1.8,light));
o=vec4(uMode==0?min(light,vec3(1.)):1.-1./max(light,vec3(1.)),1.);}`;

  function createRenderer(options = {}) {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext?.('webgl2', {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: options.allowSoftware !== true
    });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
    // Some browsers hand out a CPU rasterizer without flagging the caveat.
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const device = String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (options.allowSoftware !== true && /swiftshader|llvmpipe|software|basic render/iu.test(device)) return null;
    const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');

    let lost = false;
    let resources = null;
    let programs = null;
    let programKey = '';
    let terrain = { source: null, texture: null, pending: null };

    function compile(vertex, fragment) {
      const program = gl.createProgram();
      [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
        const logs = (gl.getAttachedShaders(program) || []).map(shader => gl.getShaderInfoLog(shader)).join('\n');
        throw new Error(`Shader atmosphérique refusé : ${gl.getProgramInfoLog(program)} ${logs}`);
      }
      const locations = new Map();
      return {
        program,
        at(name) {
          if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
          return locations.get(name);
        }
      };
    }

    function texture(width, height, format, mipmaps = false) {
      const id = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, id);
      const levels = mipmaps ? Math.floor(Math.log2(Math.max(width, height))) + 1 : 1;
      gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return id;
    }

    function target(textures) {
      const framebuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      textures.forEach((id, index) => gl.framebufferTexture2D(
        gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, gl.TEXTURE_2D, id, 0
      ));
      gl.drawBuffers(textures.map((_, index) => gl.COLOR_ATTACHMENT0 + index));
      return { framebuffer, textures };
    }

    function bind(program, unit, name, id, type = gl.TEXTURE_2D) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(type, id);
      gl.uniform1i(program.at(name), unit);
    }

    function buildStatic() {
      const program = compile(VERTEX, NOISE);
      const noise = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_3D, noise);
      gl.texStorage3D(gl.TEXTURE_3D, 5, gl.RG8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE);
      gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const framebuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, NOISE_SIZE, NOISE_SIZE);
      gl.useProgram(program.program);
      const empty = gl.createVertexArray();
      gl.bindVertexArray(empty);
      for (let slice = 0; slice < NOISE_SIZE; slice++) {
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, noise, 0, slice);
        gl.uniform1f(program.at('uSlice'), slice);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.generateMipmap(gl.TEXTURE_3D);
      gl.deleteFramebuffer(framebuffer);
      gl.deleteProgram(program.program);

      const bodies = gl.createVertexArray();
      const buffer = gl.createBuffer();
      gl.bindVertexArray(bodies);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      [[0, 3, 0], [1, 4, 12]].forEach(([location, size, offset]) => {
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, FLOATS_PER_BODY * 4, offset);
        gl.vertexAttribDivisor(location, 1);
      });
      const blank = texture(1, 1, gl.RGBA8);
      return { noise, empty, bodies, buffer, blank, field: null };
    }

    function ensurePrograms(quality) {
      const key = [quality.traceSteps, quality.cloudSteps, quality.rainLayers].join('/');
      if (programs && programKey === key) return;
      if (programs) Object.values(programs).forEach(entry => gl.deleteProgram(entry.program));
      const define = (source, name, value) => source.replaceAll(name, String(value));
      programs = {
        body: compile(BODY_VERTEX, BODY),
        cascade: compile(VERTEX, define(CASCADE, 'STEPS', quality.traceSteps)),
        irradiance: compile(VERTEX, IRRADIANCE),
        sky: compile(VERTEX, define(SKY, 'CLOUD_STEPS', quality.cloudSteps)),
        composite: compile(VERTEX, define(COMPOSITE, 'RAIN_LAYERS', quality.rainLayers))
      };
      programKey = key;
    }

    function ensureField(width, height, skyScale) {
      const previous = resources.field;
      if (previous?.width === width && previous?.height === height && previous?.skyScale === skyScale) return previous;
      if (previous) {
        previous.targets.forEach(entry => {
          entry.textures.forEach(id => gl.deleteTexture(id));
          gl.deleteFramebuffer(entry.framebuffer);
        });
      }
      const scene = target([texture(width, height, gl.RGBA16F, true)]);
      const cascades = [0, 1].map(() => target([texture(width, height, gl.RGBA16F)]));
      const irradiance = target([texture(width / 2, height / 2, gl.RGBA16F)]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const skyWidth = Math.round(width * skyScale);
      const skyHeight = Math.round(height * skyScale);
      const sky = target([texture(skyWidth, skyHeight, gl.RGBA16F), texture(skyWidth, skyHeight, gl.R8)]);
      resources.field = {
        width, height, skyScale, skyWidth, skyHeight, scene, cascades, irradiance, sky,
        targets: [scene, ...cascades, irradiance, sky], bounceRect: null
      };
      return resources.field;
    }

    // The relief texture streams in off-thread; until then the ground is flat.
    function streamTerrain(image) {
      if (!image || terrain.source === image || terrain.pending === image) return;
      terrain.pending = image;
      const upload = source => {
        if (lost || terrain.pending !== image) return source.close?.();
        if (terrain.texture) gl.deleteTexture(terrain.texture);
        const width = source.width || image.naturalWidth;
        const height = source.height || image.naturalHeight;
        const id = texture(width, height, gl.RGBA8, true);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.generateMipmap(gl.TEXTURE_2D);
        if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        terrain = { source: image, texture: id, pending: null };
        source.close?.();
      };
      createImageBitmap(image).then(upload).catch(() => { terrain.pending = null; terrain.source = image; });
    }

    function pass(program, output, width, height) {
      gl.useProgram(program.program);
      gl.bindFramebuffer(gl.FRAMEBUFFER, output);
      gl.viewport(0, 0, width, height);
    }

    function setSky(program, frame, rect) {
      const { sky } = frame;
      gl.uniform4f(program.at('uRect'), ...rect);
      gl.uniform4f(program.at('uArena'), ...frame.arena);
      gl.uniform4f(program.at('uStrike'), ...sky.strike, 0);
      gl.uniform3f(program.at('uSun'), ...sky.sun);
      gl.uniform3f(program.at('uSunColor'), ...sky.sunColor);
      gl.uniform3f(program.at('uAmbient'), ...sky.ambient);
      gl.uniform3f(program.at('uFogColor'), ...sky.fogColor);
      gl.uniform2f(program.at('uWind'), ...sky.wind);
      gl.uniform2f(program.at('uCamera'), ...frame.camera);
      gl.uniform1f(program.at('uCameraHeight'), frame.cameraHeight);
      gl.uniform1f(program.at('uCover'), sky.cover);
      gl.uniform1f(program.at('uFog'), sky.fog);
      bind(program, 0, 'uNoise', resources.noise, gl.TEXTURE_3D);
    }

    function render(frame) {
      if (lost || gl.isContextLost()) return false;
      const { quality, view, bodies, bodyCount } = frame;
      if (!resources) resources = buildStatic();
      ensurePrograms(quality);
      streamTerrain(frame.terrain?.image);

      const viewWidth = view[2] - view[0];
      const viewHeight = view[3] - view[1];
      const outWidth = Math.max(16, Math.round(frame.width * quality.outputScale));
      const outHeight = Math.max(16, Math.round(frame.height * quality.outputScale));
      if (canvas.width !== outWidth || canvas.height !== outHeight * 3) {
        canvas.width = outWidth;
        canvas.height = outHeight * 3;
      }

      // The lit field is larger than the view so off-screen lights do not pop.
      const align = value => Math.max(FIELD_ALIGN * 2, Math.ceil(value / FIELD_ALIGN) * FIELD_ALIGN);
      const longest = Math.max(viewWidth, viewHeight);
      const field = ensureField(align(quality.field * viewWidth / longest), align(quality.field * viewHeight / longest), quality.skyScale);
      const marginX = viewWidth * 0.1;
      const marginY = viewHeight * 0.1;
      const rect = [view[0] - marginX, view[1] - marginY, viewWidth + marginX * 2, viewHeight + marginY * 2];

      gl.disable(gl.BLEND);
      pass(programs.body, field.scene.framebuffer, field.width, field.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (bodyCount > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindVertexArray(resources.bodies);
        gl.bindBuffer(gl.ARRAY_BUFFER, resources.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, bodies.subarray(0, bodyCount * FLOATS_PER_BODY), gl.DYNAMIC_DRAW);
        gl.uniform4f(programs.body.at('uRect'), ...rect);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bodyCount);
        gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(resources.empty);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, field.scene.textures[0]);
      gl.generateMipmap(gl.TEXTURE_2D);

      let upper = field.cascades[1];
      let output = field.cascades[0];
      for (let level = CASCADES - 1; level >= 0; level--) {
        const program = programs.cascade;
        pass(program, output.framebuffer, field.width, field.height);
        bind(program, 0, 'uScene', field.scene.textures[0]);
        bind(program, 1, 'uUpper', upper.textures[0]);
        bind(program, 2, 'uBounce', field.irradiance.textures[0]);
        gl.uniform2f(program.at('uField'), field.width, field.height);
        gl.uniform1i(program.at('uLevel'), level);
        gl.uniform4f(program.at('uRect'), ...rect);
        gl.uniform4f(program.at('uBounceRect'), ...(field.bounceRect || rect));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        [upper, output] = [output, upper];
      }
      const cascade = upper.textures[0];

      pass(programs.irradiance, field.irradiance.framebuffer, field.width / 2, field.height / 2);
      bind(programs.irradiance, 0, 'uCascade', cascade);
      gl.uniform2f(programs.irradiance.at('uField'), field.width, field.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      field.bounceRect = rect;

      pass(programs.sky, field.sky.framebuffer, field.skyWidth, field.skyHeight);
      setSky(programs.sky, frame, rect);
      bind(programs.sky, 1, 'uIrradiance', field.irradiance.textures[0]);
      gl.uniform2f(programs.sky.at('uSkySize'), field.skyWidth, field.skyHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const composite = programs.composite;
      pass(composite, null, canvas.width, canvas.height);
      setSky(composite, frame, rect);
      bind(composite, 1, 'uCascade', cascade);
      bind(composite, 2, 'uScene', field.scene.textures[0]);
      bind(composite, 3, 'uSky', field.sky.textures[0]);
      bind(composite, 4, 'uShadow', field.sky.textures[1]);
      const relief = frame.terrain && terrain.source === frame.terrain.image && terrain.texture;
      bind(composite, 5, 'uTerrain', relief || resources.blank);
      gl.uniform1f(composite.at('uHasTerrain'), relief ? 1 : 0);
      gl.uniform4f(composite.at('uTerrainRect'), ...(relief ? frame.terrain.rect : [0, 0, 1, 1]));
      gl.uniform2f(composite.at('uField'), field.width, field.height);
      gl.uniform4f(composite.at('uView'), ...view);
      gl.uniform2f(composite.at('uSlant'), ...frame.sky.slant);
      gl.uniform3f(composite.at('uRainColor'), ...frame.sky.rainColor);
      gl.uniform1f(composite.at('uTime'), frame.sky.time);
      gl.uniform1f(composite.at('uRain'), frame.sky.rain);
      gl.uniform1f(composite.at('uWet'), frame.sky.wetness);
      for (let mode = 0; mode < 3; mode++) {
        const y = (2 - mode) * outHeight;
        gl.viewport(0, y, outWidth, outHeight);
        gl.uniform4f(composite.at('uTile'), 0, y, outWidth, outHeight);
        gl.uniform1i(composite.at('uMode'), mode);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      return true;
    }

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      lost = true;
      resources = null;
      programs = null;
      programKey = '';
      terrain = { source: null, texture: null, pending: null };
    });
    canvas.addEventListener('webglcontextrestored', () => {
      gl.getExtension('EXT_color_buffer_float');
      gl.getExtension('EXT_texture_filter_anisotropic');
      lost = false;
    });

    return { canvas, render };
  }

  root.INFERNAL_CITY_ATMOSPHERE_GL = Object.freeze({ createRenderer, FLOATS_PER_BODY });
})(typeof window !== 'undefined' ? window : globalThis);
