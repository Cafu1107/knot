import { cross, norm, SAMPLES, STRIDE, type Pose, type V3 } from './ribbon'

const ACROSS = 9
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 uvh;
uniform mat4 m; out vec3 vn; out vec3 vu; out vec3 vp;
void main(){ vn=n; vu=uvh; vp=p; gl_Position=m*vec4(p,1.); }`
const FS = `#version 300 es
precision highp float; in vec3 vn; in vec3 vu; in vec3 vp; out vec4 o;
uniform vec3 face, stripe, back, eye; uniform int kind;
void main(){
  if(kind==1){ o=vec4(face,1.); return; }
  if(kind==2){
    vec3 m=normalize(vn), v=normalize(eye-vp); float g=max(0.,dot(m,v));
    vec3 c=mix(back,face,clamp(vu.z,0.,1.));
    float a=vu.y/6.2832*3.+vu.x*1.7, h=abs(fract(a)-.5)*2., q=fwidth(vu.x*1.7)*2.+.12;
    c*=mix(.5,1.,smoothstep(.02,.02+q,h))*mix(1.,1.12,h);
    c*=.45+.6*max(0.,dot(m,normalize(vec3(-.3,.6,.9))));
    if(vu.z>1.5) c=vec3(.95);
    float r=fwidth(g); c*=smoothstep(.3-r,.36+r,g);
    o=vec4(c,1.); return;
  }
  if(kind==3){ vec3 v=normalize(eye-vp); float g=abs(dot(normalize(vn),v)), r=fwidth(g);
    o=vec4(mix(vec3(.5,.52,.56),vec3(.105,.11,.125),smoothstep(.16-r,.2+r,g)),1.); return; }
  vec3 n=normalize(vn); vec3 e=normalize(eye-vp);
  bool front=dot(n,e)>0.; if(!front) n=-n; float shade=1.; if(kind==4&&!front){ front=true; shade=.86; }
  float d=(1.-abs(vu.y))*vu.z;
  float w=fwidth(d);
  float lit=.42+.58*max(0.,dot(n,normalize(vec3(-.25,.55,1.))));
  float k=(vu.x*1.0+vu.y*vu.z*(front?1.:-1.))*2.6;
  float f=abs(fract(k)-.5); float sw=fwidth(k);
  vec3 c=front?mix(face,stripe,smoothstep(.36-sw,.36+sw,f)):back;
  if(!front){ float s=abs(vu.y*vu.z); c=mix(c*1.9,c,smoothstep(.012,.012+fwidth(s)*1.5,s)); }
  c*=lit*shade;
  vec3 rim=(front?face:back*1.6)*1.15+.08;
  c=mix(rim,c,smoothstep(.055-w,.055+w,d));
  c*=smoothstep(.026-w,.026+w,d);
  o=vec4(c,1.);
}`

type Mat = Float32Array
function camera(dist: number, cy: number, yaw: number, pitch: number): { m: Mat; eye: V3 } {
  const eye: V3 = [Math.sin(yaw) * Math.cos(pitch) * dist, cy + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist]
  const f = norm([-eye[0], cy - eye[1], -eye[2]]), r = norm(cross(f, [0, 1, 0])), u = cross(r, f)
  const k = 1 / Math.tan(0.24), near = 2, far = 40
  const a = (far + near) / (near - far), b = (2 * far * near) / (near - far)
  const dot = (v: V3) => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2])
  const m = new Float32Array(16)
  for (let i = 0; i < 3; i++) {
    m[i * 4] = r[i] * k; m[i * 4 + 1] = u[i] * k; m[i * 4 + 2] = -f[i] * a; m[i * 4 + 3] = f[i]
  }
  m[12] = dot(r) * k; m[13] = dot(u) * k; m[14] = -dot(f) * a + b; m[15] = dot(f)
  return { m, eye }
}

export interface Look { face: V3; stripe: V3; back: V3 }
export interface Line { points: V3[]; width: number; color: V3; arrow?: boolean }

export class Renderer {
  private gl: WebGL2RenderingContext
  private u: Record<string, WebGLUniformLocation | null> = {}
  private vbo: WebGLBuffer
  private ibo: WebGLBuffer
  private strip = new Float32Array(SAMPLES * ACROSS * 9)
  private count = (SAMPLES - 1) * (ACROSS - 1) * 6
  private eye: V3 = [0, 0, 1]

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false })
    if (!gl) throw new Error('WebGL 2 is not available')
    this.gl = gl
    const prog = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog); gl.useProgram(prog)
    for (const n of ['m', 'face', 'stripe', 'back', 'eye', 'kind']) this.u[n] = gl.getUniformLocation(prog, n)
    this.vbo = gl.createBuffer()!
    this.ibo = gl.createBuffer()!
    const idx = new Uint16Array(this.count)
    let k = 0
    for (let i = 0; i < SAMPLES - 1; i++) for (let j = 0; j < ACROSS - 1; j++) {
      const a = i * ACROSS + j, b = a + ACROSS
      idx.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo)
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12) }
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 1)
  }

  begin(dist: number, cy: number, yaw: number, pitch: number): void {
    const { gl } = this
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const c = camera(dist, cy, yaw, pitch)
    this.eye = c.eye
    gl.uniformMatrix4fv(this.u.m, false, c.m)
    gl.uniform3fv(this.u.eye, c.eye)
  }

  ribbon(pose: Pose, look: Look, twoFaced = false): void {
    const { gl, strip } = this
    let k = 0
    for (let i = 0; i < SAMPLES; i++) {
      const o = i * STRIDE, a = Math.max(0, i - 1) * STRIDE, b = Math.min(SAMPLES - 1, i + 1) * STRIDE
      const t = norm([pose[b] - pose[a], pose[b + 1] - pose[a + 1], pose[b + 2] - pose[a + 2]])
      const w: V3 = [pose[o + 3], pose[o + 4], pose[o + 5]], n = norm(cross(t, w)), h = pose[o + 6]
      for (let j = 0; j < ACROSS; j++) {
        const v = (j / (ACROSS - 1)) * 2 - 1, puff = 0.09 * h * (1 - v * v), lean = v * 0.35
        strip[k++] = pose[o] + w[0] * h * v + n[0] * puff
        strip[k++] = pose[o + 1] + w[1] * h * v + n[1] * puff
        strip[k++] = pose[o + 2] + w[2] * h * v + n[2] * puff
        strip[k++] = n[0] + w[0] * lean; strip[k++] = n[1] + w[1] * lean; strip[k++] = n[2] + w[2] * lean
        strip[k++] = pose[o + 7]; strip[k++] = v; strip[k++] = h
      }
    }
    gl.uniform1i(this.u.kind, twoFaced ? 4 : 0)
    gl.uniform3fv(this.u.face, look.face); gl.uniform3fv(this.u.stripe, look.stripe); gl.uniform3fv(this.u.back, look.back)
    gl.bufferData(gl.ARRAY_BUFFER, strip, gl.DYNAMIC_DRAW)
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0)
  }

  /** Round rope; tint runs from the standing part to the working end between the two given fractions. */
  rope(points: V3[], length: number, radius: number, tint: [number, number], standing: V3, working: V3, bar = false): void {
    const SIDES = 12, n = points.length, { gl } = this
    const data = new Float32Array((n - 1) * SIDES * 6 * 9)
    const rings: number[][] = []
    let side: V3 = [1, 0, 0]
    for (let i = 0; i < n; i++) {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], p = points[i]
      const t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
      if (!i && Math.abs(t[0]) > 0.8) side = [0, 1, 0]
      const k = side[0] * t[0] + side[1] * t[1] + side[2] * t[2]
      side = norm([side[0] - t[0] * k, side[1] - t[1] * k, side[2] - t[2] * k])
      const up = cross(t, side), f = i / (n - 1), s = f * length
      const left = length - s, r = bar ? radius : radius * Math.sqrt(Math.min(1, Math.max(0.02, left / radius * 1.2)))
      const mix = !bar && left < 0.2 ? 2 : Math.min(1, Math.max(0, (f - tint[0]) / (tint[1] - tint[0] || 1)))
      const ring: number[] = []
      for (let j = 0; j <= SIDES; j++) {
        const q = (j / SIDES) * Math.PI * 2, c = Math.cos(q), d = Math.sin(q)
        const x = side[0] * c + up[0] * d, y = side[1] * c + up[1] * d, z = side[2] * c + up[2] * d
        ring.push(p[0] + x * r, p[1] + y * r, p[2] + z * r, x, y, z, s, q, tint[0] === 2 && mix !== 2 ? 0 : tint[0] === -1 && mix !== 2 ? 1 : mix)
      }
      rings.push(ring)
    }
    let o = 0
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < SIDES; j++) {
      const a = rings[i], b = rings[i + 1], u = j * 9, v = u + 9
      for (const [ring, at] of [[a, u], [b, u], [a, v], [a, v], [b, u], [b, v]] as const) for (let c = 0; c < 9; c++) data[o++] = ring[at + c]
    }
    gl.uniform1i(this.u.kind, bar ? 3 : 2)
    gl.uniform3fv(this.u.face, working); gl.uniform3fv(this.u.back, standing)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 9)
  }

  private flat(tris: number[], color: V3): void {
    const { gl } = this
    const data = new Float32Array(tris.length * 3)
    for (let i = 0; i < tris.length / 3; i++) data.set([tris[i * 3], tris[i * 3 + 1], tris[i * 3 + 2]], i * 9)
    gl.uniform1i(this.u.kind, 1)
    gl.uniform3fv(this.u.face, color)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    gl.drawArrays(gl.TRIANGLES, 0, tris.length / 3)
  }

  /** Black column: invisible on the display, but it hides what runs behind the neck. */
  neck(radius: number, y0: number, y1: number, z: number): void {
    const t: number[] = []
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2, b = ((i + 1) / 32) * Math.PI * 2
      const p = (q: number, y: number) => [Math.sin(q) * radius, y, z + Math.cos(q) * radius]
      t.push(...p(a, y0), ...p(b, y0), ...p(a, y1), ...p(a, y1), ...p(b, y0), ...p(b, y1))
    }
    this.flat(t, [0, 0, 0])
  }

  line({ points, width, color, arrow }: Line): void {
    const t: number[] = [], n = points.length
    const side = (i: number): V3 => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], p = points[i]
      const s = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [this.eye[0] - p[0], this.eye[1] - p[1], this.eye[2] - p[2]]))
      return [s[0] * width, s[1] * width, s[2] * width]
    }
    for (let i = 0; i < n - 1; i++) {
      const a = points[i], b = points[i + 1], s = side(i), q = side(i + 1)
      const a0 = [a[0] - s[0], a[1] - s[1], a[2] - s[2]], a1 = [a[0] + s[0], a[1] + s[1], a[2] + s[2]]
      const b0 = [b[0] - q[0], b[1] - q[1], b[2] - q[2]], b1 = [b[0] + q[0], b[1] + q[1], b[2] + q[2]]
      t.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1)
    }
    if (arrow && n > 3) {
      const e = points[n - 1], a = points[n - 3], s = side(n - 1), d = norm([e[0] - a[0], e[1] - a[1], e[2] - a[2]])
      const h = width * 6
      t.push(e[0] - s[0] * 3.4, e[1] - s[1] * 3.4, e[2] - s[2] * 3.4, e[0] + s[0] * 3.4, e[1] + s[1] * 3.4, e[2] + s[2] * 3.4, e[0] + d[0] * h, e[1] + d[1] * h, e[2] + d[2] * h)
    }
    this.flat(t, color)
  }
}
