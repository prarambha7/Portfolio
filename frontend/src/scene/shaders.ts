// Shaders use display colours so the pigments in the model match the UI.
export const sky = {
  vertexShader: /* glsl */ `
    varying vec3 ray;
    void main() {
      ray=position;
      vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);
      gl_Position=p.xyww;
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 ray;
    uniform sampler2D grain;
    uniform float time, dusk, portrait;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float stars(vec2 q,float scale) {
      vec2 id=floor(q*scale);
      float n=hash(id);
      if(n<.79) return 0.;
      vec2 d=fract(q*scale)-.2-.6*vec2(hash(id+11.),hash(id+4.));
      float r=mix(.035,.128,pow(n,35.));
      return (1.-smoothstep(.0,r,length(d)))*(.72+.28*sin(time*(1.+2.*n)+n*150.));
    }
    void main() {
      vec3 dir=normalize(ray);
      vec2 q=vec2(atan(dir.x,-dir.z),asin(dir.y));
      float y=max(q.y,0.);
      float night=smoothstep(.08,.94,dusk);
      vec2 sun=vec2(-.48,.254-.435*dusk);
      float radius=length(vec2((q.x-sun.x)*cos(sun.y),q.y-sun.y));
      float halo=exp(-radius*3.4);
      float height=y+dusk*.19-portrait*.13;
      vec3 blue=mix(vec3(.014,.018,.055),vec3(.15,.18,.38),exp(-y*5.2));
      blue+=vec3(.32,.13,.14)*exp(-y*14.);
      vec3 sunset=mix(vec3(1.,.51,.27),vec3(.71,.29,.34),smoothstep(.055,.26,height));
      sunset=mix(sunset,vec3(.205,.132,.302),smoothstep(.16,.394,height));
      sunset=mix(sunset,vec3(.022,.027,.092),smoothstep(.30,.595,height));
      sunset+=vec3(.45,.29,.115)*halo+vec3(.08,.08,.10)*exp(-y*12.);
      vec3 color=mix(sunset,blue,night);

      // Wind shears the undersides of the clouds into narrow, sunlit streaks.
      vec2 p=q*vec2(.75,3.25)+vec2(time*.0025,.75);
      float thin=texture2D(grain,p).r;
      float broad=texture2D(grain,p*.49+thin*.045).r;
      float fine=texture2D(grain,p*vec2(1.22,1.85)).g;
      float brush=.53*thin+.29*broad+.18*fine;
      float cloud=smoothstep(.424,.715,brush)*smoothstep(.01,.15,y);
      float edge=smoothstep(.34,.54,brush)*(1.-smoothstep(.54,.67,brush));
      color=mix(color,mix(vec3(.29,.111,.238),vec3(.04,.046,.13),night),cloud*.61);
      color+=vec3(.34,.161,.07)*edge*halo*(1.-night);
      color+=vec3(.72,.32,.092)*exp(-radius*11.)*(1.-night);
      float disc=1.-smoothstep(.048,.050,radius);
      color=mix(color,vec3(1.,.966,.762),disc*(1.-.25*cloud)*(1.-night));
      // A band of dust and pinpoints, fading out above the city's haze.
      float band=exp(-abs(q.y-.12-.5*q.x)*6.);
      float dust=texture2D(grain,q*.64+vec2(.32,.25)).r;
      color+=vec3(.116,.205,.34)*band*pow(dust,1.4)*(.46+broad)*night;
      float light=stars(q,51.) + stars(q,104.)*.81+stars(q,171.)*.57;
      color+=vec3(.74,.83,1.)*light*smoothstep(.02,.3,y)*(.42+dust+.78*band)*(.08+.92*night);
      float phase=fract(time/9.2);
      vec2 trail=q-vec2(.047,.39);
      float lengthwise=trail.x+(phase-.084)*3.;
      float crosswise=trail.y-trail.x*.58;
      float meteor=step(0.,lengthwise)*exp(-lengthwise*15.-abs(crosswise)*920.);
      color+=vec3(.68,.82,1.)*meteor*night*smoothstep(.0,.038,phase)*(1.-smoothstep(.092,.17,phase));
      color+=(hash(gl_FragCoord.xy)-.5)*.007;
      gl_FragColor=vec4(color,1.);
    }`,
}

export const city = {
  vertexShader: /* glsl */ `
    attribute vec3 paint,detail;
    varying vec3 pigment,point,tile;
    varying vec4 clip;
    void main(){
      pigment=paint;
      tile=detail;
      point=position;
      clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position=clip;
    }`,
  fragmentShader: /* glsl */ `
    uniform float time,dusk;
    uniform vec2 pointer;
    varying vec3 pigment,point,tile;
    varying vec4 clip;
    float rand(vec2 v){
      vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    void main(){
      vec2 uv=tile.xy;
      float kind=floor(tile.z+.5);
      float dist=length(cameraPosition-point);
      vec3 normal=normalize(cross(dFdx(point),dFdy(point)));
      float side=clamp(dot(normal,normalize(vec3(-.37,.8,.72))),0.,1.);
      float glow=smoothstep(.36,1.,pigment.r);
      float age=rand(floor(point.xy*29.)+point.z);
      vec3 col=pigment*vec3(.25,.27,.43)*(.55+.48*side);
      col+=vec3(.018,.026,.064)*side;
      col+=pigment*vec3(.6,.33,.085)*glow*side;
      float sunset=1.-smoothstep(0.,.86,dusk);
      float sunward=max(0.,dot(normal,normalize(vec3(-.46,.23,-.89))));
      float rim=pow(1.-abs(dot(normal,normalize(cameraPosition-point))),2.);
      col+=vec3(.37,.138,.046)*sunset*(sunward+.32*side+.36*rim)*(.3+glow);
      float flare=0.;
      if(kind==1.) {
        vec2 bricks=uv*vec2(3.8,9.);
        bricks.x+=mod(floor(bricks.y),2.)*.5;
        float mottled=rand(floor(bricks));
        col*=.73+.42*mottled;
        col+=vec3(.77,.27,.024)*exp(-uv.y*.95)*(.45+.55*side);
      }
      if(kind==2.) {
        float ridge=cos(uv.x*41.);
        float row=cos(uv.y*26.);
        col+=vec3(.054,.061,.115)*(.51+.39*ridge+.1*row)*side;
        col*=.72+.35*age;
      }
      if(kind==3.) {
        vec2 cell=uv*vec2(1.19,.74);
        float n=rand(floor(cell)+floor(point.xz*.19));
        vec2 r=abs(fract(cell)-.5);
        vec2 aa=fwidth(cell)*.6;
        vec2 inside=1.-smoothstep(vec2(.212,.228)-aa,vec2(.212,.228)+aa,r);
        float window=inside.x*inside.y;
        col*=.73-.4*window;
        flare=step(.79-.23*dusk,n)*window*(.19+.74*rand(floor(cell+11.)));
        col+=vec3(1.,.46+.36*n,.25+.32*step(.94,n))*flare;
      }
      if(kind==4.) {col=pigment; flare=1.;}
      if(kind==5.) {
        vec2 edge=abs(uv-.5);
        vec2 bars=abs(fract(uv*vec2(4.,5.))-.5);
        float wood=max(smoothstep(.365,.49,max(bars.x,bars.y)),smoothstep(.405,.484,abs(uv.y-.5)));
        float arch=smoothstep(.37,.395,edge.x*.48+max(0.,uv.y-.59));
        float lattice=step(.55,fract((uv.x+uv.y)*11.))*step(.55,fract((uv.x-uv.y)*11.));
        col=pigment*mix(.88,.124,max(wood,arch))*(.4+.65*sin(uv.y*3.14));
        col*=1.-.51*lattice;
        col+=vec3(.25,.11,.008)*smoothstep(.44,.49,max(edge.x,edge.y));
        flare=.7;
      }
      vec2 delta=clip.xy/clip.w-pointer;
      float nearby=exp(-8.*dot(delta,delta));
      col*=1.+flare*(.074*sin(time*1.22+floor(point.x*2.)*3.17)-.27*sunset+nearby*.48);
      col+=vec3(.17,.082,.018)*nearby*glow;
      col*=.56+.44*smoothstep(.5,6.,point.y);
      float haze=1.-exp(-max(dist-18.,0.)*(.023+.019*sunset));
      vec3 fog=mix(vec3(.19,.175,.336),vec3(.52,.29,.364),smoothstep(35.,115.,dist));
      vec3 amber=mix(vec3(.58,.24,.25),vec3(1.,.574,.315),smoothstep(22.,82.,dist));
      col=mix(col,mix(fog,amber,sunset),haze*(1.-.43*flare));
      // Low, golden reflection along the ridges and brass mouldings.
      col+=vec3(.45,.175,.057)*glow*pow(side,4.)*(.5+.5*sunset);
      col+=(age-.5)*.02;
      gl_FragColor=vec4(col,1.);
    }`,
}

export const lights = {
  vertexShader: /* glsl */ `
    uniform float time,scale,dusk;
    uniform vec2 pointer;
    attribute float radius;
    varying float intensity, lantern, mote;
    void main(){
      vec3 p=position;
      lantern=step(radius,0.);
      mote=lantern*(1.-step(.3,abs(radius)));
      intensity=.84+.16*sin(time*2.1+position.x*38.);
      if(lantern>.5) {
        float age=fract(position.y+time*(.011+.007*fract(position.z)));
        p.y=mix(5.,3.,mote)+age*mix(26.,12.,mote);
        p.x+=1.3*sin(age*4.+position.x)+age*3.;
        p.z+=1.6*cos(age*5.);
        intensity*=smoothstep(.0,.23,age)*(1.-smoothstep(.73,1.,age));
      }
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      vec2 delta=gl_Position.xy/gl_Position.w-pointer;
      intensity*=(.72+.28*dusk)+.54*exp(-6.*dot(delta,delta));
      gl_PointSize=clamp(abs(radius)*scale/max(-v.z,1.),2.,230.);
    }`,
  fragmentShader: /* glsl */ `
    varying float intensity, lantern, mote;
    void main(){
      vec2 d=gl_PointCoord-.5;
      float r=length(d);
      float shine=pow(max(0.,1.-r*2.),3.);
      vec3 color=vec3(.63,.19,.048)*shine;
      if(mote>.5){
        color+=vec3(1.,.64,.27)*exp(-r*r*95.);
        color*=.68;
      }else if(lantern>.5){
        vec2 a=abs(d);
        float box=1.-smoothstep(.062,.097,length(max(vec2(0.),a*vec2(1.35+d.y*1.6,1.)-.02))+.02);
        color+=vec3(.93,.36,.038)*box+vec3(1.,.77,.41)*exp(-length(d-vec2(0.,.043))*36.);
      }
      gl_FragColor=vec4(color*intensity*mix(1.,.89,lantern),1.);
    }`,
}
