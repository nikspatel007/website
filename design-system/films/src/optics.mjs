// All shading is authored in display space. The final pass supplies the
// lens response and a very light grain after the depth blur.
export const screen = `
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`

export const sky = `
varying vec2 vUv;
uniform sampler2D fibre,city;
uniform float time,land,pan,horizon;
uniform vec2 sun;
float grain(vec2 p){return texture2D(fibre,p).r;}
void main(){
  vec2 p=vUv;
  float h=horizon;
  bool water = p.y < h;
  float below=max(0.,(h-p.y)/h);
  float y=abs(p.y-h);
  vec2 dist=vec2((p.x-sun.x)*.8,p.y-sun.y);
  float radius=length(dist);
  float noise=grain(vec2(p.x*.42+time*.001,p.y*.8));
  vec3 daylight=mix(vec3(1.,.841,.645),vec3(.56,.727,.830),smoothstep(.07,.9,y));
  float veil=smoothstep(.22,.84,grain(vec2(p.x*.44+time*.003,p.y*2.1))+.34*(noise-.6));
  daylight=mix(daylight,vec3(1.,.96,.87),veil*.31+exp(-5.*y)*.36);
  float glow=exp(-3.2*radius);
  vec3 cloud=mix(daylight,vec3(1.,.89,.721),glow*.82);
  cloud+=vec3(.2,.17,.14)*exp(-10.*radius);
  cloud=mix(cloud,vec3(1.,.998,.935),1.-smoothstep(.033,.036,radius));
  vec3 wall=mix(vec3(.79,.71,.59),vec3(.995,.964,.89),.4+p.x*.5-p.y*.16+.36*(noise-.5));
  wall+=vec3(.1,.074,.04)*smoothstep(.3,.85,p.x+.25*p.y);
  vec3 col=mix(wall,cloud,smoothstep(0.,.64,land));
  if(land>.001){
    float ripple=0.,wave=0.,scattering=0.;
    if(water){
      float dd=1./(below+.19);
      vec2 q=vec2((p.x-.5)*1.34,7.0)*dd;
      float n1=grain(q*.52+vec2(.013,.09)*time);
      float n2=grain(q*vec2(.092,.18)-vec2(.009,.035)*time);
      float n3=grain(q*vec2(.042,.07)+vec2(.01,.033)*time);
      wave=(.4*n1+.38*n2+.22*n3-.485);
      ripple=wave*(.022+.11*below);
      float sunPath=abs((p.x-sun.x)+wave*(.43+.23*below));
      float strength=exp(-sunPath*(28.-17.*below));
      scattering=strength*(.29+smoothstep(.016,.126,wave)*2.5);
      col=mix(vec3(.81,.77,.66),vec3(.25,.419,.523),.32+.53*below);
      col=mix(col,vec3(.96,.89,.78),glow*.85);
      col+=(.16+.19*below)*vec3(wave);
    }
    vec2 uv=vec2(.486+(p.x-.5)*.81+pan+ripple,y*4.47+min(0.,ripple));
    vec4 towers=texture2D(city,uv);
    vec3 silhouette=mix(vec3(.216,.309,.383),vec3(.779,.738,.675),towers.r);
    silhouette=mix(silhouette,vec3(1.,.836,.664),.82*glow+.044+.13*(1.-smoothstep(.0,.04,y)));
    if(uv.y<1.&&uv.x>0.&&uv.x<1.){
      float cover=water?(.35*(1.-smoothstep(.01,.65,below))):1.;
      col=mix(col,silhouette,cover*towers.a);
    }
    col+=scattering*vec3(.91,.68,.42);
    col+=vec3(.064,.053,.035)*exp(-70.*abs(p.y-h));
    col=mix(cloud,col,smoothstep(.0,.85,land));
  }
  gl_FragColor=vec4(col,1.);
}`

export const lens = `
varying vec2 vUv;
uniform sampler2D picture,zBuffer;
uniform vec2 size;
uniform float focal,aperture,frame;
uniform vec2 sun;
uniform float flare;
float rand(vec2 xy){return fract(52.982*fract(dot(xy,vec2(.06711056,.00583715))));}
float coc(vec2 p){
  float z=texture2D(zBuffer,p).x;
  float inv=10.-z*(10.-.01);
  return min(1.,abs(1.-focal*inv)*aperture);
}
void main(){
  vec2 p=vUv;
  vec3 c=texture2D(picture,p).rgb;
  float blur=coc(p);
  float rad=blur*size.y*.016;
  float phase=6.28*rand(p*size);
  vec2 dir=vec2(cos(phase),sin(phase));
  mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
  if(rad>.36){
    vec3 acc=c*c;
    float wt=1.;
    for(int i=0;i<18;i++){
      dir=rot*dir;
      vec2 q=p+dir*rad*sqrt((float(i)+.4)/18.)/size;
      vec3 v=texture2D(picture,q).rgb;
      float weight=1.+2.*smoothstep(.85,1.,v.r);
      acc+=weight*v*v;
      wt+=weight;
    }
    c=mix(c,sqrt(acc/wt),smoothstep(.36,1.6,rad));
  }
  vec2 d=vec2(.8,1.)*(p-sun);
  c+=vec3(1.,.76,.46)*flare*(.051*exp(-3.*length(d))+.035*exp(-abs(d.y)*84.)*exp(-abs(d.x)*5.));
  float vignette=dot(p-.5,p-.5);
  c*=1.013-vignette*.174;
  float film=rand(gl_FragCoord.xy+fract(frame*vec2(.759,.371))*73.)-.5;
  gl_FragColor=vec4(c+film*.021,1.);
}`
