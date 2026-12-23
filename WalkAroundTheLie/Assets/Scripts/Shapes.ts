/**
 * Builds the props at runtime, so the project needs no 3D model files.
 *
 * The material is unlit, so depth is faked: each shape is split into a light,
 * a middle and a dark mesh. Black is transparent on the glasses, so even the
 * dark side stays well above black.
 */

const SHADES = [1.0, 0.8, 0.62]
const SEGMENTS = 24

class Part {
  private vertices: number[] = []
  private indices: number[] = []
  private count = 0

  /** Corners must run counter-clockwise when seen from outside. */
  polygon(corners: vec3[], normal: vec3): void {
    for (const p of corners) {
      this.vertices.push(p.x, p.y, p.z, normal.x, normal.y, normal.z, 0, 0)
    }
    for (let i = 1; i < corners.length - 1; i++) {
      this.indices.push(this.count, this.count + i, this.count + i + 1)
    }
    this.count += corners.length
  }

  attach(parent: SceneObject, material: Material, color: vec3, shade: number): void {
    if (this.count === 0) return
    const builder = new MeshBuilder([
      {name: "position", components: 3},
      {name: "normal", components: 3, normalized: true},
      {name: "texture0", components: 2},
    ])
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16
    builder.appendVerticesInterleaved(this.vertices)
    builder.appendIndices(this.indices)

    const object = global.scene.createSceneObject(`${parent.name}_shade`)
    object.setParent(parent)
    const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    visual.mesh = builder.getMesh()
    const own = material.clone()
    own.mainPass.baseColor = new vec4(color.x * shade, color.y * shade, color.z * shade, 1)
    visual.mainMaterial = own
    builder.updateMesh()
  }
}

export function group(parent: SceneObject, name: string, position: vec3): SceneObject {
  const object = global.scene.createSceneObject(name)
  object.setParent(parent)
  object.getTransform().setLocalPosition(position)
  return object
}

export function box(
  parent: SceneObject,
  name: string,
  center: vec3,
  size: vec3,
  color: vec3,
  material: Material
): SceneObject {
  const object = group(parent, name, center)
  const x = size.x / 2
  const y = size.y / 2
  const z = size.z / 2
  const top = new Part()
  const front = new Part()
  const side = new Part()
  const v = (a: number, b: number, c: number) => new vec3(a, b, c)

  top.polygon([v(-x, y, z), v(x, y, z), v(x, y, -z), v(-x, y, -z)], v(0, 1, 0))
  side.polygon([v(-x, -y, -z), v(x, -y, -z), v(x, -y, z), v(-x, -y, z)], v(0, -1, 0))
  front.polygon([v(-x, -y, z), v(x, -y, z), v(x, y, z), v(-x, y, z)], v(0, 0, 1))
  front.polygon([v(x, -y, -z), v(-x, -y, -z), v(-x, y, -z), v(x, y, -z)], v(0, 0, -1))
  side.polygon([v(x, -y, z), v(x, -y, -z), v(x, y, -z), v(x, y, z)], v(1, 0, 0))
  side.polygon([v(-x, -y, -z), v(-x, -y, z), v(-x, y, z), v(-x, y, -z)], v(-1, 0, 0))

  top.attach(object, material, color, SHADES[0])
  front.attach(object, material, color, SHADES[1])
  side.attach(object, material, color, SHADES[2])
  return object
}

/** Gives a box another color. Its three children are the top, front and side meshes. */
export function paintBox(object: SceneObject, color: vec3): void {
  SHADES.forEach((shade, i) => {
    const visual = object.getChild(i).getComponent("Component.RenderMeshVisual") as RenderMeshVisual
    visual.mainMaterial.mainPass.baseColor = new vec4(color.x * shade, color.y * shade, color.z * shade, 1)
  })
}

export function cylinder(
  parent: SceneObject,
  name: string,
  center: vec3,
  diameter: number,
  height: number,
  color: vec3,
  material: Material
): SceneObject {
  const object = group(parent, name, center)
  const r = diameter / 2
  const h = height / 2
  const top = new Part()
  const front = new Part()
  const side = new Part()
  const ring: vec3[] = []

  for (let i = 0; i < SEGMENTS; i++) {
    const a0 = (i / SEGMENTS) * Math.PI * 2
    const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2
    const x0 = r * Math.cos(a0)
    const z0 = r * Math.sin(a0)
    const x1 = r * Math.cos(a1)
    const z1 = r * Math.sin(a1)
    const mid = (a0 + a1) / 2
    const normal = new vec3(Math.cos(mid), 0, Math.sin(mid))
    const part = Math.sin(mid) > 0.3 ? front : side
    part.polygon(
      [new vec3(x0, -h, z0), new vec3(x0, h, z0), new vec3(x1, h, z1), new vec3(x1, -h, z1)],
      normal
    )
    ring.push(new vec3(x0, 0, z0))
  }

  top.polygon(ring.map((p) => new vec3(p.x, h, p.z)).reverse(), new vec3(0, 1, 0))
  side.polygon(ring.map((p) => new vec3(p.x, -h, p.z)), new vec3(0, -1, 0))

  top.attach(object, material, color, SHADES[0])
  front.attach(object, material, color, SHADES[1])
  side.attach(object, material, color, SHADES[2])
  return object
}

/** A flat arrow head in the XY plane, pointing along +X. */
export function arrow(parent: SceneObject, name: string, size: number, color: vec3, material: Material): SceneObject {
  const object = group(parent, name, vec3.zero())
  const part = new Part()
  part.polygon(
    [new vec3(-size / 2, -size / 2, 0), new vec3(size / 2, 0, 0), new vec3(-size / 2, size / 2, 0)],
    new vec3(0, 0, 1)
  )
  part.attach(object, material, color, 1)
  return object
}

/** World-space text whose letters are about `emCm` tall. */
export function label(
  parent: SceneObject,
  name: string,
  position: vec3,
  content: string,
  emCm: number,
  color: vec3
): Text {
  const object = group(parent, name, position)
  const text = object.createComponent("Component.Text") as Text
  text.text = content
  // Text.size is in points; about 44 points make a 1 cm letter in world space.
  text.size = Math.round(emCm * 44)
  text.depthTest = true
  text.horizontalAlignment = HorizontalAlignment.Center
  text.verticalAlignment = VerticalAlignment.Center
  text.textFill.color = new vec4(color.x, color.y, color.z, 1)
  return text
}
