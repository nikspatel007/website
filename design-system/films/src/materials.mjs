import * as T from 'three'
const vertex = `
varying vec2 st;
varying vec3 p,normalEye,eye;
void main(){
  st=uv;
  p=position;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  normalEye=normalMatrix*normal;
  eye=-mv.xyz;
  gl_Position=projectionMatrix*mv;
}`

// The warm highlight belongs to the right edge of the frame in each shot.
const common = `
varying vec2 st;
varying vec3 p,normalEye,eye;
uniform sampler2D fibre;
uniform float time;
const vec3 light=vec3(.824,.378,.423);
float field(vec2 uv){return texture2D(fibre,uv).r-.5;}
void main(){
  vec3 N=normalize(normalEye);
  vec3 V=normalize(eye);
  vec3 H=normalize(V+light);
  float diffuse=max(0.,dot(N,light));
  float glint=max(0.,dot(N,H));
  float rim=1.-abs(dot(N,V));
  vec3 col;
`
const frag = {
  paper: `
    float k=abs(p.x);
    float width=max(.001,1.-max((p.y-.09)/.91,(.09-p.y)/1.09));
    float v=clamp(k/width,0.,1.);
    float flap=.5+.5*sin(32.*v+2.*p.y+time);
    vec3 pulp=texture2D(fibre,st*1.72).rgb-.5;
    float dent=field(st*vec2(18.,2.3)+pulp.r*.013);
    float streak=field(st*vec2(2.3,24.)+st.x*.4);
    float wrinkling=field(st*6.)*.52+dent*.3+streak*.28;
    float arch=.09+.29*(1.-p.x*p.x);
    float under=abs(p.y-arch+.012);
    float sparShadow=exp(-under*58.)+.8*exp(-abs(p.x+.011)*73.);
    float edge=1.-smoothstep(.013,.016,width-k);
    float seam=(1.-smoothstep(.011,.014,k))*.61;
    float corner=smoothstep(.86,.874,max(k,abs(p.y-.015)));
    float overlap=.42*corner+.35*edge+seam;
    float glow=pow(abs(dot(V,N)),2.);
    float lightThrough=.5+N.x*.42+.22*glow+.155*diffuse;
    float sun=exp(-2.9*length(vec2(p.x-.40,p.y-.1)));
    float d=lightThrough+sun*.46+.32*wrinkling+.235*pulp.r+.21*pulp.g+.052*pulp.b;
    d+=.058*sin(v*17.+p.y)*v+.028*flap;
    col=mix(vec3(.43,.026,.032),vec3(.976,.171,.079),smoothstep(-.2,.91,d));
    col=mix(col,vec3(1.,.51,.147),smoothstep(.80,1.52,d));
    col+=vec3(.17,.093,.069)*(pulp.g+wrinkling)+.033*pulp.b;
    col*=1.-min(.44,overlap*.41+.23*sparShadow);
    col+=vec3(.24,.14,.07)*pow(rim,2.)+.072*pow(glint,8.);
  `,
  wood: `
    vec2 g=vec2(atan(p.x,p.z)*.37,length(p.xz)*2.8+p.y*.091);
    float grain=field(g*vec2(2.,11.))*.09+field(g*vec2(.43,1.2))*.21;
    float growth=.5+.5*sin(90.*g.y+grain*50.);
    col=mix(vec3(.535,.269,.122),vec3(.965,.758,.462),.54+growth*.24+grain*3.);
    col*=.72+.27*diffuse+N.y*.14;
    col+=vec3(.36,.26,.12)*pow(glint,35.)+.108*pow(rim,3.);
  `,
  silk: `
    vec2 g=st*vec2(6.,1.);
    float rng=field(g*vec2(.36,2.3));
    float rows=g.y*205.+.15*sin(5.2*g.x+2.2*g.y)+.44*rng;
    float r=fract(rows);
    float line=1.-smoothstep(.04,.27,abs(r-.50));
    float edge=pow(abs(r*2.-1.),3.)*.4;
    float coverage=1.-smoothstep(.24,.8,fwidth(rows));
    float n=field(g*vec2(.4,16.));
    float twist=sin((st.x*846.+rows*3.)*6.283);
    float sheen=pow(glint,16.)*.62+pow(diffuse,5.)*.4;
    col=mix(vec3(.36,.027,.024),vec3(.972,.189,.072),.22+.7*diffuse+N.y*.12+n*.49+rng*.23);
    col*=1.-edge*coverage-.4*smoothstep(.445,.51,abs(st.y-.5));
    col+=vec3(1.,.7,.43)*sheen*(.32+coverage*(line*.39+twist*.04)+n*.52);
    col+=vec3(.32,.19,.097)*pow(rim,2.);
  `,
  bamboo: `
    float grain=field(st*vec2(1.,5.1))+.36*field(st*vec2(3.,11.));
    col=vec3(.96,.77,.49)*(.71+.26*grain+.26*diffuse)+.24*pow(glint,21.);
    col+=vec3(.075,.035,.0)*sin(st.y*52.);
  `,
  copper: `
    col=vec3(.52,.262,.095)*(.77+.5*N.y)+vec3(1.,.85,.53)*(pow(glint,21.)+.6*pow(rim,2.)+.43*pow(diffuse,5.));
  `,
  red: `
    col=mix(vec3(.41,.036,.026),vec3(.95,.24,.105),.29+.71*diffuse)+vec3(.38,.29,.155)*pow(glint,21.);
    col*=.91+.09*sin(st.x*1590.+st.y*8.);
  `,
  twine: `
    col=mix(vec3(.33,.18,.087),vec3(.8,.577,.333),diffuse)+.29*pow(glint,9.);
  `,
}
export const materials = (fibre) =>
  Object.fromEntries(
    Object.entries(frag).map(([key, program]) => [
      key,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { time: { value: 0 }, fibre: { value: fibre } },
        vertexShader: vertex,
        fragmentShader: common + program + 'gl_FragColor=vec4(col,1.);}',
      }),
    ]),
  )
