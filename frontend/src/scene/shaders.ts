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
    uniform float time, dusk, portrait, daylight, moonlight;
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
      vec2 sun=vec2(-.015,.188-.34*dusk);
      float radius=length(vec2((q.x-sun.x)*cos(sun.y),q.y-sun.y));
      float halo=exp(-radius*3.4);
      float height=y+dusk*.19-portrait*.13;
      vec3 blue=mix(vec3(.014,.018,.055),vec3(.15,.18,.38),exp(-y*5.2));
      blue+=vec3(.32,.13,.14)*exp(-y*14.);
      vec3 sunset=mix(vec3(.99,.556,.328),vec3(.636,.343,.373),smoothstep(.055,.26,height));
      sunset=mix(sunset,vec3(.205,.132,.302),smoothstep(.16,.394,height));
      sunset=mix(sunset,vec3(.022,.027,.092),smoothstep(.30,.595,height));
      sunset+=vec3(.39,.268,.141)*halo+vec3(.08,.08,.10)*exp(-y*12.);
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
      color+=vec3(.233,.126,.054)*edge*halo*(1.-night);
      float cirrus=texture2D(grain,p*vec2(1.37,2.87)+.071*broad).g;
      color+=vec3(.09,.064,.044)*(cirrus-.45)*(1.-night)*smoothstep(.03,.19,y);
      color+=vec3(.85,.47,.161)*exp(-radius*11.)*(1.-night);
      float disc=1.-smoothstep(.033,.0345,radius);
      color=mix(color,vec3(1.,.968,.802),disc*(1.-.21*cloud)*(1.-smoothstep(.16,.44,dusk)));
      // Rim-lit clouds and clear, blue morning light above the valley.
      if(daylight>.001){
        float elevation=max(0.,y-portrait*.036);
        vec3 morning=mix(vec3(1.,.877,.689),vec3(.32,.653,.893),smoothstep(.018,.286,elevation));
        morning=mix(morning,vec3(.162,.449,.78),smoothstep(.27,.79,elevation));
        float puff=smoothstep(.39,.688,.56*broad+.36*thin+.08*fine)*smoothstep(.03,.15,y);
        morning=mix(morning,vec3(.989,.963,.915),.71*puff);
        morning+=vec3(.099,.078,.074)*(cirrus-.36);
        morning+=vec3(.116,.058,.019)*halo;
        morning=mix(morning,vec3(1.,.84,.53),.65*exp(-radius*9.));
        morning=mix(morning,vec3(1.,.99,.89),disc);
        color=mix(color,morning,daylight);
      }
      if(moonlight>.001){
        // A cool aureole and mottled lunar surface, softened by drifting cloud.
        vec2 delta=q-vec2(-.002,.225+portrait*.041);
        delta.x*=cos(q.y);
        float r=length(delta);
        vec2 uv=delta*9.+.5;
        float maria=texture2D(grain,uv*.57).r*.67+texture2D(grain,uv*.92).g*.33;
        float shadow=smoothstep(.49,.69,maria);
        vec3 pearl=vec3(.992,.979,.868)-vec3(.176,.158,.108)*shadow;
        vec3 glow=vec3(.21,.386,.62)*exp(-r*6.)+vec3(.46,.42,.306)*exp(-r*25.);
        glow+=vec3(.13,.15,.19)*edge*exp(-r*4.);
        vec3 twilight=color+glow+vec3(.064,.05,.09)*exp(-y*5.);
        twilight=mix(twilight,pearl,(1.-smoothstep(.031,.0324,r))*(1.-.125*cloud));
        color=mix(color,twilight,moonlight);
      }
      // Distant, hazy valley slopes silhouetted beyond the dense city roofs.
      for(int k=0;k<3;k++){
        float layer=float(k);
        vec2 horizon=vec2(q.x*.71+.14*layer,.15+layer*.25);
        float ridge=.04-.013*layer+.067*texture2D(grain,horizon).r+.008*texture2D(grain,horizon*3.1).g;
        ridge+=.004*texture2D(grain,horizon*13.).g;
        vec3 hills=mix(vec3(.498,.284,.312),vec3(.071,.087,.17),night);
        float valley=smoothstep(.0,.078,ridge-q.y);
        float ridgeLight=texture2D(grain,vec2(3.*q.x+.8*q.y,.18*layer+q.y)).r;
        hills+=vec3(.18,.106,.053)*(valley+.58*ridgeLight)*(1.-night);
        hills=mix(hills,vec3(.224,.433,.51)+.11*ridgeLight+.14*valley,daylight);
        color=mix(color,hills,(.19+.087*layer)*(1.-smoothstep(ridge-.001,ridge+.001,q.y)));
      }
      if(night>.001) {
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
      }
      color+=(hash(gl_FragCoord.xy)-.5)*.007;
      gl_FragColor=vec4(color,1.);
    }`,
}

export const city = {
  vertexShader: /* glsl */ `
    attribute vec3 paint,detail;
    uniform mat4 sunMatrix,ambientMatrix;
    uniform float walkTime;
    varying vec3 pigment,point,tile,sunUV,skyUV;
    varying vec4 clip;
    void main(){
      pigment=paint;
      tile=detail;
      point=position;
      if(detail.z>=10.) {
        float direction=detail.z==10.?1.:-1.;
        float stride=walkTime*5.35+detail.x*2.;
        point.z+=mod(detail.x+25.+direction*walkTime*1.02,47.)-25.-detail.x;
        float along=point.z;
        float room=smoothstep(.5,5.8,along);
        point.x+=direction*(-.09-.67*room)+(.19+.171*room)*sin(along*.34+detail.x);
        point.x+=.036*sin(stride)*point.y;
        float limb=detail.y;
        float joint=abs(limb)>.9?.85:1.33;
        float reach=max(0.,joint-position.y);
        float swing=sin(stride)*limb;
        point.z+=reach*swing*.35;
        point.x+=limb*(.076*reach+.049*abs(swing));
        point.y+=reach*.06*swing*swing;
        if(position.y>.04)point.y+=.025*(.5-.5*cos(stride*2.));
        if(abs(limb)>.9&&position.y<.43){
          float lift=max(0.,cos(stride)*limb*direction);
          point.y+=lift*.114*(.43-position.y);
          point.z-=lift*direction*.25*(.43-position.y);
        }
      }
      sunUV=(sunMatrix*vec4(point,1.)).xyz*.5+.5;
      skyUV=(ambientMatrix*vec4(point,1.)).xyz*.5+.5;
      clip=projectionMatrix*modelViewMatrix*vec4(point,1.);
      gl_Position=clip;
    }`,
  fragmentShader: /* glsl */ `
    uniform float time,dusk,daylight,moonlight;
    uniform vec2 pointer;
    uniform sampler2D grain,sunMap,ambientMap;
    varying vec3 pigment,point,tile,sunUV,skyUV;
    varying vec4 clip;
    float rand(vec2 v){
      vec3 p=fract(v.xyx*vec3(.1031,.103,.0973));
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float occlusion(sampler2D depth,vec3 p,float width){
      float margin=max(abs(p.x-.5),abs(p.y-.5));
      if(margin>.5)return 0.;
      vec2 dx=vec2(.91,.43)*width,dy=vec2(-dx.y,dx.x);
      vec4 blocker=vec4(texture2D(depth,p.xy+dx).r,texture2D(depth,p.xy-dx).r,
                        texture2D(depth,p.xy+dy).r,texture2D(depth,p.xy-dy).r);
      return dot(smoothstep(vec4(.0009),vec4(.0024),vec4(p.z)-blocker),vec4(.25))*(1.-smoothstep(.415,.5,margin));
    }
    // Limit contrast as mortar joints and individual tiles become sub-pixel.
    float courses(vec2 uv,float edge,float width){
      vec2 aa=max(fwidth(uv)*.54,vec2(.018));
      vec2 d=abs(fract(uv)-.5);
      vec2 mortar=smoothstep(vec2(.5-edge)-aa,vec2(.5-edge)+aa,d);
      float fade=1.-smoothstep(.3,1.,max(aa.x,aa.y));
      return mix(.87,(.74+.48*rand(floor(uv)))*(1.-width*max(mortar.x,mortar.y)),fade);
    }
    void main(){
      vec2 uv=tile.xy;
      float kind=floor(tile.z+.5);
      float dist=length(cameraPosition-point);
      vec3 normal=normalize(cross(dFdx(point),dFdy(point)));
      vec3 eye=normalize(cameraPosition-point);
      vec3 sunlight=normalize(vec3(-.068,.242,-1.));
      float sunset=1.-smoothstep(0.,.82,dusk);
      float day=1.-smoothstep(.17,1.,dusk);
      float top=clamp(normal.y,0.,1.);
      float side=max(0.,dot(normal,normalize(vec3(-.74,.5,.38))));
      float exposure=1.-.58*occlusion(ambientMap,skyUV,.00195);
      float direct=0.;
      if(sunset>.001) direct=max(dot(normal,sunlight),0.)*(1.-occlusion(sunMap,sunUV,.00095));
      float fresnel=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
      vec2 surface=vec2(point.x+point.z*.81,point.y-point.z*.54);
      vec2 stain=texture2D(grain,surface*.083).rg;
      float grit=texture2D(grain,surface*.47).g;
      float age=.74+.23*stain.r+.19*stain.g+.13*grit;
      vec3 paint=pigment;
      vec3 lamp=vec3(0.);
      float detail=1.,specular=0.;
      if(kind==1.||kind==8.) {
        vec2 bricks=uv*(kind==8.?vec2(3.1,6.1):vec2(3.74,10.6));
        bricks.x+=mod(floor(bricks.y),2.)*.5;
        detail=courses(bricks,.045,.31)*age;
        if(kind==1.){
          detail*=mix(.58,1.,smoothstep(0.,.6,uv.y));
          lamp=vec3(.24,.083,.021)*exp(-uv.y*.97)*(.54+.42*side);
        } else {
          detail*=.72+.28*smoothstep(0.,1.,abs(point.x)*.18);
          specular=.24*pow(max(0.,dot(reflect(-sunlight,normal),eye)),14.)*age;
        }
      }else if(kind==2.) {
        // Staggered clay courses with a shadow beneath each overlapping lip.
        vec2 cell=uv*vec2(7.5,5.78);
        float fade=1.-smoothstep(.21,.96,max(fwidth(cell.x),fwidth(cell.y)));
        float crest=cos(cell.x*6.283);
        float lip=1.-smoothstep(0.,.17,fract(cell.y));
        float groove=(.942+.104*crest+.069*sin(cell.x*6.283))*(1.-.29*lip);
        detail=courses(cell,.028,.27)*mix(.93,groove,fade)*age;
        paint=mix(paint,vec3(.34,.225,.153),.67*smoothstep(.44,.81,stain.r));
        detail*=1.-.21*smoothstep(.41,.79,stain.g);
        specular=.068*top*(.59+.41*crest*fade)*age;
      }else if(kind==3.) {
        vec2 cell=uv*vec2(.87,.49);
        float n=rand(floor(cell)+floor(point.xz*.11));
        vec2 r=abs(fract(cell)-.5);
        vec2 aa=max(fwidth(cell)*.6,vec2(.004));
        vec2 inside=1.-smoothstep(vec2(.24,.242)-aa,vec2(.24,.242)+aa,r);
        float window=inside.x*inside.y;
        detail=age*(.79-.59*window)*(.86+.14*smoothstep(.01,.07,fract(cell.y)));
        float lit=step(.88-.32*dusk,n)*window*(.23+.54*rand(floor(cell+11.)));
        lamp=vec3(1.,.53+.34*n,.23+.35*step(.94,n))*lit;
      }else if(kind==4.) {
        lamp=pigment;
      }else if(kind==5.) {
        vec2 edge=abs(uv-.5);
        vec2 grid=abs(fract(uv*vec2(3.,4.))-.5);
        float bars=max(smoothstep(.406,.485,grid.x),smoothstep(.43,.49,grid.y));
        float frame=smoothstep(.423,.483,max(edge.x,edge.y));
        vec2 diagonal=abs(fract(vec2(uv.x+uv.y,uv.x-uv.y)*8.)-.5);
        float fret=1.-smoothstep(.31,.469,max(diagonal.x,diagonal.y));
        float arch=1.-smoothstep(.34,.404,edge.x*.39+max(0.,uv.y-.56));
        float opening=(1.-max(bars,frame))*arch*(.31+.69*fret);
        lamp=pigment*opening*(.37+.63*sin(uv.y*3.14));
        paint=mix(vec3(.145,.078,.046),vec3(.55,.285,.12),max(bars,frame))*.83*age;
      }else if(kind==6.) {
        vec2 motif=fract(uv*vec2(6.4,7.1))-.5;
        float curve=cos(23.*length(motif));
        detail=age*(.8+.22*curve+.23*grit);
        paint*=vec3(1.15,1.24,1.19);
      }else if(kind==7.) {
        float sheen=pow(max(0.,dot(reflect(-sunlight,normal),eye)),12.);
        specular=(sheen*.61+fresnel*.24+direct*.38+.19*side)*age;
        detail=age*(.92+.22*grit);
      }else if(kind==9.) {
        // Pale carved stone catches the low light along its raised edges.
        vec2 ashlar=surface*vec2(1.6,3.83);
        ashlar.x+=mod(floor(ashlar.y),2.)*.5;
        detail=age*mix(.92,courses(ashlar,.026,.28),.39)*(.875+.27*grit);
        paint=mix(paint,vec3(.45,.32,.21),.52*smoothstep(.5,.84,stain.r));
      }else{
        detail*=.81+.26*texture2D(grain,surface*vec2(.08,1.35)).g;
      }
      vec3 ambient=mix(vec3(.114,.157,.29),vec3(.49,.45,.492),day);
      vec3 fill=ambient*(.43+.57*top+.52*side)*exposure;
      vec3 bounce=mix(vec3(.047,.028,.019),vec3(.115,.064,.03),day)*(1.-top);
      vec3 key=vec3(1.24,.747,.365)*direct*sunset;
      fill=mix(fill,vec3(.91,.957,1.063)*(.58+.41*top+.38*side)*exposure,daylight);
      bounce=mix(bounce,vec3(.19,.134,.098)*(1.-top),daylight);
      key=mix(key,vec3(1.15,1.03,.88)*direct,daylight);
      vec3 col=paint*detail*(fill+bounce+key);
      col+=vec3(.064,.107,.187)*exposure*(.21+.61*top+.41*side)*moonlight;
      if(kind==8.) {
        // Reflections from lamps at the foot of the two rows of buildings.
        float pools=exp(-abs(point.x-1.7)*.61-abs(sin(point.z*.63))*3.);
        col+=vec3(.24,.106,.032)*pools*(.36+.64*dusk)*(1.-daylight);
      }
      if(kind==9.)col+=vec3(.097,.076,.044)*exposure*age*(.34+.66*day);
      col+=vec3(1.,.64,.26)*specular*(.16+.84*sunset)*exposure;
      col+=vec3(.36,.182,.085)*fresnel*sunset*exposure*(1.-.52*daylight);
      col+=vec3(.079,.102,.18)*(1.-day)*exposure*(.36+.69*top+.22*side);
      vec2 delta=clip.xy/clip.w-pointer;
      float nearby=exp(-9.*dot(delta,delta));
      if(kind==5.){
        vec2 inset=abs(uv-.5);
        vec2 spill=max(vec2(0.),inset-.08);
        col+=pigment*exp(-4.*dot(spill,spill))*(.061+.116*dusk)*(1.-daylight);
      }
      lamp*=1.-daylight;
      col+=lamp*(.71+.42*dusk+nearby*.48)*(.93+.07*sin(time*1.22+floor(point.x*2.)*3.17));
      col+=vec3(.077,.032,.013)*nearby*side*exposure;
      // The last of the sunlight glances off worn tile edges and copper ridges.
      vec3 ray=normalize(point-cameraPosition);
      float glare=pow(max(0.,dot(ray,normalize(vec3(-.015,.19,-1.)))),32.);
      col+=vec3(.13,.064,.02)*glare*sunset*sunset*exposure;
      float haze=1.-exp(-max(dist-29.,0.)*(.017+.014*sunset));
      vec3 fog=mix(vec3(.192,.178,.315),vec3(.454,.268,.35),smoothstep(35.,115.,dist));
      vec3 amber=mix(vec3(.62,.346,.284),vec3(.99,.627,.412),smoothstep(25.,86.,dist));
      amber=mix(amber,mix(vec3(.56,.677,.731),vec3(.972,.868,.737),smoothstep(29.,89.,dist)),daylight);
      col=mix(col,mix(fog,amber,sunset),haze*(1.-.44*lamp.r));
      col+=(rand(gl_FragCoord.xy)-.5)*.012;
      gl_FragColor=vec4(col,1.);
    }`,
}

export const lights = {
  vertexShader: /* glsl */ `
    uniform float time,scale,dusk,daylight;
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
      intensity*=mix(1.,.26+.74*dusk,lantern*(1.-mote));
      intensity*=1.-daylight*(1.-.12*mote);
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
