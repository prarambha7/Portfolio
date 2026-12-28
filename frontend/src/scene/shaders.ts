// Shared light and air. `dawn` runs from 0 (deep night) to 1 (sunrise).
const common = /* glsl */ `
  uniform float dawn, time;
  uniform vec3 moonDir, sunDir;
  uniform sampler2D grain;
  const float CLOUDS = 6.35;

  float fbm(vec2 p) {
    return texture2D(grain, p).r * .62 + texture2D(grain, p * 3.1 + .37).g * .38;
  }
  // Two blended night-to-dawn stages keep the middle violet instead of grey.
  vec3 stage(vec3 night, vec3 early, vec3 day) {
    return dawn < .5 ? mix(night, early, dawn * 2.) : mix(early, day, dawn * 2. - 1.);
  }
  vec3 air(vec3 dir) {
    float up = max(dir.y, 0.);
    float toSun = max(dot(normalize(dir.xz), normalize(sunDir.xz)), 0.);
    vec3 zenith = stage(vec3(.0016,.0036,.014), vec3(.007,.013,.066), vec3(.014,.036,.150));
    vec3 low = stage(vec3(.009,.024,.070), vec3(.075,.058,.165), vec3(.170,.095,.170));
    vec3 warm = stage(vec3(.012,.030,.078), vec3(.36,.115,.13), vec3(1.15,.34,.075));
    vec3 color = mix(mix(low, warm, pow(toSun, 3.)), zenith, 1. - exp(-up * mix(5.2, 5.0, dawn)));
    float glow = max(dot(dir, sunDir), 0.);
    color += vec3(1.,.42,.12) * (pow(glow, 60.) * .7 + pow(glow, 9.) * .16) * smoothstep(.45, 1., dawn);
    return color;
  }
  vec3 moonlight() { return vec3(.36,.52,.92) * (1. - smoothstep(.35, .85, dawn)); }
  vec3 sunlight() { return vec3(3.6,1.28,.42) * smoothstep(.5, .95, dawn); }
  vec3 skylight() { return stage(vec3(.010,.019,.052), vec3(.042,.044,.125), vec3(.135,.150,.31)); }
  vec3 cloud(vec3 p, vec3 eye) {
    vec2 q = p.xz * .045 + time * vec2(.0011, .0004);
    float a = fbm(q), b = fbm(q + normalize(mix(moonDir.xz, sunDir.xz, smoothstep(.4,.7,dawn))) * .02);
    float lit = clamp(.42 + (a - b) * 3.4, 0., 1.);
    vec3 color = skylight() * (.75 + a * .8) + (moonlight() * .36 + sunlight() * .27) * lit * smoothstep(.25, .75, a + .1);
    return color;
  }
  vec3 haze(vec3 color, vec3 p, float reach) {
    vec3 ray = p - cameraPosition;
    float far = length(ray);
    vec3 dir = ray / far;
    dir.y = max(dir.y, .02);
    return mix(color, air(normalize(dir)), 1. - exp(-pow(far / reach, 1.5)));
  }
`
const finish = /* glsl */ `
  vec3 finish(vec3 color) {
    // Roll off highlights, and dither so the dark gradients don't band.
    color = 1. - exp(-color * 1.75);
    float n = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584))));
    return color + (n - .5) / 420.;
  }
`

export const sky = {
  vertexShader: /* glsl */ `
    varying vec3 dir;
    void main() {
      dir = position;
      vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.);
      gl_Position = p.xyww;
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 dir;
    ${common}${finish}
    float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float stars(vec3 d, float scale, float amount) {
      vec3 q = d * scale, cell = floor(q);
      float h = hash(cell);
      if (h > amount) return 0.;
      vec3 at = cell + .5 + (vec3(hash(cell + 3.1), hash(cell + 7.7), hash(cell + 5.3)) - .5) * .5;
      float size = mix(.10, .24, pow(hash(cell + 1.7), 6.));
      float twinkle = .75 + .25 * sin(time * (1. + h * 90.) + h * 700.);
      return smoothstep(size, 0., length(q - at)) * twinkle * mix(.35, 1., hash(cell + 9.2));
    }
    void main() {
      vec3 d = normalize(dir);
      vec3 color = air(d);
      float night = 1. - smoothstep(.2, .72, dawn);
      if (night > 0. && d.y > 0.) {
        // A band of faint stars across the sky, brighter where the noise clumps.
        vec3 axis = normalize(vec3(.62, .40, -.36));
        float across = dot(d, axis);
        float band = exp(-across * across * 16.);
        vec2 q = vec2(atan(d.x, -d.z), across * 1.4) * .3;
        float dust = smoothstep(.35, .8, fbm(q + .2)) ;
        color += vec3(.040,.052,.098) * band * (.25 + dust * 1.3) * night * smoothstep(0., .35, d.y);
        float s = stars(d, 62., .10 + band * .1) + stars(d, 130., .13 + band * .28) * .5;
        color += vec3(.85,.92,1.) * s * night * smoothstep(.02, .3, d.y);
      }
      float sun = dot(d, sunDir);
      color += vec3(3.2,1.7,.75) * smoothstep(.99955, .99985, sun) * smoothstep(.6, .95, dawn);
      gl_FragColor = vec4(finish(color), 1.);
      #include <colorspace_fragment>
    }`,
}

export const terrain = {
  vertexShader: /* glsl */ `
    varying vec3 p;
    void main() {
      p = (modelMatrix * vec4(position, 1.)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 p;
    uniform sampler2D moonMap, sunMap, skyMap, snowMap;
    uniform vec4 bounds;
    ${common}${finish}
    void main() {
      vec2 uv = (vec2(p.x, -p.z) - bounds.xz) / (bounds.yw - bounds.xz);
      // Break up the flat maps with finer rock and snow texture.
      vec3 facing = abs(normalize(cross(dFdx(p), dFdy(p))));
      vec2 q = facing.y > .5 ? p.xz : facing.x > facing.z ? p.zy : p.xy;
      float near = 1. - smoothstep(4., 16., distance(p, cameraPosition));
      float coarse = fbm(q * .55), fine = texture2D(grain, q * 2.7).g;
      float moon = texture2D(moonMap, uv).r, sun = texture2D(sunMap, uv).r, open = texture2D(skyMap, uv).r;
      // On steep faces the detail runs along ledges.
      float ledge = texture2D(grain, vec2(q.x * .5, q.y * (facing.y > .5 ? .5 : 1.7))).g;
      float snow = texture2D(snowMap, uv).r + (ledge - .5) * mix(.16, .5, near) + (fine - .5) * mix(.08, .4, near);
      // Far away, snow and rock blend instead of breaking into spots.
      snow = smoothstep(mix(-.25, .2, near), mix(.85, .8, near), snow);
      vec3 rock = mix(vec3(.030,.030,.036), vec3(.135,.122,.12), coarse * .6 + fine * .4);
      vec3 ground = mix(rock, vec3(.84,.89,.98), snow);
      // Fake small bumps by comparing the noise a step towards the light.
      vec2 toLight = normalize(mix(moonDir.xz, sunDir.xz, smoothstep(.5, .8, dawn)));
      float relief = 1. + (coarse - fbm((q + toLight * .05) * .55)) * 2.4 * mix(1., .55, snow)
                        + (fine - texture2D(grain, (q + toLight * .012) * 2.7).g) * 1.7 * near;
      relief = clamp(relief, .25, 1.9);

      // First light touches the summits, then works its way down.
      float line = mix(12.5, 5., smoothstep(.5, 1., dawn));
      float reached = smoothstep(line - .5, line + .9, p.y);
      vec3 light = moonlight() * moon * moon * 1.25 + sunlight() * sun * sun * reached;
      light = light * relief + skylight() * open * open * 1.25;
      vec3 color = haze(ground * light, p, mix(36., 44., dawn));

      // Sink into the clouds with a ragged edge.
      float edge = CLOUDS + (fbm(p.xz * .16 + time * .0016) - .42) * 1.15;
      color = mix(haze(cloud(p, cameraPosition), p, 24.), color, smoothstep(edge - .16, edge + .42, p.y));
      gl_FragColor = vec4(finish(color), 1.);
      #include <colorspace_fragment>
    }`,
}

export const clouds = {
  vertexShader: /* glsl */ `
    varying vec3 p;
    ${common}
    void main() {
      p = position;
      p.xz += floor(cameraPosition.xz);
      p.y = CLOUDS + (fbm(p.xz * .045 + time * vec2(.0011, .0004)) - .55) * .8;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    }`,
  fragmentShader: /* glsl */ `
    varying vec3 p;
    ${common}${finish}
    void main() {
      vec3 color = haze(cloud(p, cameraPosition), p, 24.);
      gl_FragColor = vec4(finish(color), 1.);
      #include <colorspace_fragment>
    }`,
}

/** The name, drawn between the sky and the mountains so the summits overlap it. */
export const title = {
  vertexShader: /* glsl */ `
    uniform vec4 rect;
    varying vec2 at;
    void main() {
      at = uv;
      gl_Position = vec4(mix(rect.xy, rect.zw, uv), .999, 1.);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D map;
    uniform float opacity;
    varying vec2 at;
    void main() {
      gl_FragColor = vec4(vec3(.965,.978,1.), texture2D(map, at).a * opacity);
    }`,
}

export const snowfall = {
  vertexShader: /* glsl */ `
    uniform float time, scale;
    varying float fade;
    void main() {
      // Wrap a small box of flakes around the camera.
      vec3 wind = vec3(.11, -.055, .05) * time;
      vec3 box = vec3(3., 2., 3.);
      vec3 p = mod(position * box + wind * (1. + position.y) - cameraPosition, box) - box * .5;
      p.y += sin(time * .7 + position.x * 40.) * .02;
      vec4 view = mat4(mat3(viewMatrix)) * vec4(p, 1.);
      gl_Position = projectionMatrix * view;
      gl_PointSize = clamp(scale * .0032 / max(-view.z, .05), 1., 5.);
      fade = smoothstep(.12, .4, -view.z) * smoothstep(1.5, .9, length(p));
    }`,
  fragmentShader: /* glsl */ `
    uniform float dawn;
    varying float fade;
    void main() {
      float d = length(gl_PointCoord - .5);
      gl_FragColor = vec4(mix(vec3(.72,.82,1.), vec3(1.,.86,.72), dawn), smoothstep(.5, .1, d) * fade * .55);
    }`,
}

/** Prayer flags, in the traditional order: blue, white, red, green, yellow. */
export const flags = {
  vertexShader: /* glsl */ `
    uniform float time;
    varying vec2 at;
    varying float shade;
    void main() {
      // glTF measures V from the other end.
      at = vec2(uv.x, 1. - uv.y);
      vec3 p = position;
      float hang = max(at.y, 0.);
      float phase = uv.x * .9 - time * 3.4;
      float gust = .6 + .4 * sin(time * .6 + uv.x * .22);
      float wave = sin(phase - hang * 2.6 + fract(uv.x) * 3.);
      p.z += (wave * .009 + .010) * hang * gust;
      p.y += (.012 * hang * hang + .003 * sin(phase * 1.7) * hang) * gust;
      p.x += .008 * hang * hang * gust;
      // The rope sways a little too.
      p.z += sin(time * .8 + position.x * 5.) * .004 * sin(position.x * 3.14159);
      shade = cos(phase - hang * 2.6 + fract(uv.x) * 3.) * gust;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    }`,
  fragmentShader: /* glsl */ `
    varying vec2 at;
    varying float shade;
    ${common}${finish}
    void main() {
      float n = mod(floor(at.x), 5.);
      vec3 cloth = n < 1. ? vec3(.035,.13,.62) : n < 2. ? vec3(.82,.84,.88) : n < 3. ? vec3(.66,.035,.035)
                 : n < 4. ? vec3(.03,.33,.12) : vec3(.88,.55,.04);
      vec2 q = vec2(fract(at.x), at.y);
      // Block-printed lines of text around a figure.
      vec2 b = abs(q - .5);
      float lines = step(.45, fract(q.y * 13.)) * step(.38, texture2D(grain, vec2(q.x * .33 + n * .2, floor(q.y * 13.) * .137)).g);
      float ink = max(b.x, b.y) < .40 ? lines : 0.;
      if (max(b.x * 1.1, b.y) < .15) ink = step(.47, texture2D(grain, q * .3 + n * .31).g);
      cloth = mix(cloth, cloth * .28, ink * .75);
      if (at.y < 0.) cloth = vec3(.30,.27,.24);
      vec3 light = skylight() * 3.2 + moonlight() * (.62 + shade * .38) * .95 + sunlight() * (.42 + shade * .36) * .55;
      gl_FragColor = vec4(finish(cloth * light), 1.);
      #include <colorspace_fragment>
    }`,
}
