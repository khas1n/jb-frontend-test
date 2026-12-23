export const ARTBOARD = 650
export const CUBE = { x: 35.8, y: 6.5, width: 578.2, height: 635.1 }

export interface MaterialLook {
  liquid: number
}

export interface LiquidFrame extends MaterialLook {
  outline: HTMLCanvasElement
  isNewOutline: boolean
  seconds: number
}

export interface LiquidMaterial {
  canvas: HTMLCanvasElement
  /** Returns false when the browser took the graphics card away, which phones do to save memory. */
  draw: (frame: LiquidFrame) => boolean
  destroy: () => void
}

const VERTEX_SHADER = `
attribute vec2 corner;
varying vec2 place;
void main() {
  place = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 place;
uniform sampler2D outline;
uniform sampler2D skin;
uniform vec4 cube;
uniform float time;
uniform float liquid;

vec2 flow(vec2 point) {
  for (int i = 1; i < 5; i++) {
    float n = float(i);
    point.x += liquid * 0.24 / n * sin(n * 2.6 * point.y + time * 0.6 + n * 1.3);
    point.y += liquid * 0.24 / n * cos(n * 2.3 * point.x + time * 0.5 + n * 2.1);
  }
  return point;
}

vec2 mirrorAtEdges(vec2 point) {
  return 1.0 - abs(1.0 - mod(point, 2.0));
}

void main() {
  vec2 onCube = (place - cube.xy) / cube.zw;
  vec3 color = texture2D(skin, mirrorAtEdges(flow(onCube))).rgb;
  gl_FragColor = vec4(color, 1.0) * texture2D(outline, place).a;
}`

interface TextureOptions {
  slot: number
  name: string
}

/** Returns undefined without WebGL. */
export function createLiquidMaterial(texture: HTMLImageElement): LiquidMaterial | undefined {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  if (!gl) return undefined

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return undefined
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined
  gl.useProgram(program)

  const wholeCanvas = new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, wholeCanvas, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'corner'))
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'corner'), 2, gl.FLOAT, false, 0, 0)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const addTexture = ({ slot, name }: TextureOptions) => {
    gl.activeTexture(gl.TEXTURE0 + slot)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(uniform(name), slot)
  }
  addTexture({ slot: 1, name: 'skin' })
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, texture)
  // Added last, so it stays selected for the outlines that follow.
  addTexture({ slot: 0, name: 'outline' })

  gl.uniform4f(uniform('cube'), CUBE.x / ARTBOARD, CUBE.y / ARTBOARD, CUBE.width / ARTBOARD, CUBE.height / ARTBOARD)
  const time = uniform('time')
  const liquid = uniform('liquid')

  return {
    canvas,
    draw: (frame) => {
      const { outline } = frame
      if (gl.isContextLost()) return false
      if (canvas.width !== outline.width || canvas.height !== outline.height) {
        canvas.width = outline.width
        canvas.height = outline.height
        gl.viewport(0, 0, outline.width, outline.height)
      }
      if (frame.isNewOutline) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, outline)
      gl.uniform1f(time, frame.seconds % 1000)
      gl.uniform1f(liquid, frame.liquid)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      return true
    },
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
