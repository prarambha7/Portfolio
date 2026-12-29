import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, ShaderMaterial, type IUniform } from 'three'

type Point = [number, number, number]

/** Two flocks in one draw call. Local +X is forward and Z spans the wings. */
export function pigeons(uniforms: Record<string, IUniform>) {
  const vertices: number[] = []
  const flight: number[] = []
  const indices: number[] = []

  function quad(a: Point, b: Point, c: Point, d: Point) {
    const n = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }

  // Cross sections from tail to beak, with a rounded breast and a raised head.
  const body = [
    [-0.24, 0.01, 0.012, 0.02],
    [-0.08, 0.005, 0.06, 0.062],
    [0.05, 0, 0.071, 0.067],
    [0.115, 0.015, 0.053, 0.046],
    [0.146, 0.043, 0.046, 0.04],
    [0.187, 0.042, 0.032, 0.03],
    [0.236, 0.025, 0.002, 0.002],
  ]
  function section(i: number, angle: number): Point {
    const [x, y, h, w] = body[i]
    return [x, y + h * Math.cos(angle), w * Math.sin(angle)]
  }

  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < body.length - 1; j++) {
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3,
          b = ((k + 1) * Math.PI) / 3
        quad(section(j, a), section(j, b), section(j + 1, b), section(j + 1, a))
      }
    }
    quad([-0.13, 0, -0.032], [-0.13, 0, 0.032], [-0.3, 0.037, 0.081], [-0.3, 0.037, -0.081])
    for (const s of [-1, 1]) {
      const wrist: Point = [0.146, 0.033, s * 0.21]
      const elbow: Point = [-0.101, 0.017, s * 0.21]
      quad([-0.105, 0, s * 0.034], [0.077, 0.021, s * 0.034], wrist, elbow)
      quad(elbow, wrist, [0.092, 0.027, s * 0.345], [-0.078, 0.01, s * 0.345])
      for (let j = 0; j < 5; j++) {
        const x = 0.092 - 0.034 * j
        const z = s * (0.485 - j * 0.021)
        quad(
          [x, 0.022, s * 0.345],
          [x - 0.029, 0.018, s * 0.345],
          [x - 0.078, 0.013, z - s * 0.014],
          [x - 0.052, 0.014, z],
        )
      }
    }
    const far = i >= 9 ? 1 : 0
    const order = far ? i - 9 : i
    const phase = far ? 0.18 + order * 0.072 : -0.69 + order * 0.086
    const seed = (i * 17.41 + 0.3) % 6.28
    while (flight.length < vertices.length) flight.push(phase, seed, far)
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('flight', new Float32BufferAttribute(flight, 3))
  geometry.setIndex(indices)
  const flock = new Mesh(
    geometry,
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      vertexShader: /* glsl */ `
      attribute vec3 flight;
      uniform float time;
      varying float light, visibility;
      void main() {
        float seed=flight.y;
        float farGroup=flight.z;
        float phase=flight.x+time*mix(.26,-.184,farGroup)+.038*sin(time*1.8+seed);
        vec2 radius=vec2(11.6,8.9)+vec2(cos(seed*2.),sin(seed))*.96;
        vec2 center=mix(vec2(4.6,-3.4),vec2(-6.,-13.),farGroup);
        vec2 path=center+radius*vec2(sin(phase),cos(phase));
        vec2 forward=normalize(radius*vec2(cos(phase),-sin(phase)))*(1.-2.*farGroup);
        float altitude=16.1+sin(seed*2.7+phase)*.67+.52*cos(phase*3.+seed*.35)+farGroup*1.1;

        vec2 tower=path-vec2(6.48,-2.);
        altitude+=2.1*exp(-.041*dot(tower,tower));
        // Alternate a run of wing beats with a glide. The outer feathers lag the wrist.
        float beat=time*(20.+sin(seed)*2.1)+seed*3.7;
        float activeStroke=smoothstep(-.68,.04,sin(time*2.2+seed));
        float inner=.22+activeStroke*(.14+.94*sin(beat));
        float outer=.06+activeStroke*(1.18*sin(beat-.73)-.23);
        vec3 p=position;
        float reach=max(0.,abs(p.z)-.034);
        vec2 wing=min(reach,.176)*vec2(cos(inner),sin(inner))
                 +max(reach-.176,0.)*vec2(cos(outer),sin(outer));
        p.y+=wing.y-.027*sin(beat-.36)*activeStroke;
        p.z=sign(p.z)*(min(abs(p.z),.034)+wing.x);
        float bank=.24*sin(phase*2.+seed)+.25*(1.-2.*farGroup);
        p.yz=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p.yz;
        p*=.93+.15*cos(seed);
        vec3 bird=vec3(path.x,altitude,path.y);
        bird.xz+=forward*p.x+vec2(-forward.y,forward.x)*p.z;
        bird.y+=p.y;
        light=.1*wing.y+farGroup*.17;
        gl_Position=projectionMatrix*viewMatrix*vec4(bird,1.);
        // Fade as the flock reaches the navigation at the top of the viewport.
        visibility=1.-smoothstep(.69,.85,gl_Position.y/gl_Position.w);
      }`,
      fragmentShader: /* glsl */ `
      varying float light, visibility;
      uniform float dusk;
      void main() {
        vec3 color=mix(vec3(.065,.038,.088)+light*vec3(.74,.35,.27),vec3(.015,.019,.055),dusk);
        gl_FragColor=vec4(color,visibility*(1.-smoothstep(.42,.79,dusk)));
      }`,
    }),
  )
  flock.frustumCulled = false
  return flock
}
