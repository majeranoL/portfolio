import { torusSound } from "./torusSound";
import {
  BufferGeometry,
  Float32BufferAttribute,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

// Each point stores two angles and a stable seed. All deformation happens on the GPU.
const vertexShader = `
attribute vec3 network;
uniform float clock, spread, resolution, direct;
vec3 neuron(float layer,float row){
 float a=row*2.399+layer*.84;
 float r=.39*sqrt(row);
 return vec3((layer-2.)*.72,r*cos(a),r*sin(a)) + .045*sin(clock+vec3(a,layer,row));
}
uniform vec2 pointer, viewport, center, origin;
uniform float burst, diameter;
varying float strength;
void main(){
 float u=position.x, v=position.y, seed=position.z;
 float wave=2.*u+clock*.43;
 float radius=1.12+.115*cos(3.*u+clock*.38);
 float width=.48+.065*sin(3.*u-clock*.65)+.025*sin(clock*1.4);
 vec3 radial=vec3(cos(u),sin(u),0.);
 vec3 tube=cos(v)*radial+vec3(0.,0.,sin(v));
 vec3 point=radius*radial+width*tube;
 point.z+=.44*sin(wave);
 point.y*=1.+spread*.26*(1.-direct);

 vec4 eye=modelViewMatrix*vec4(point,1.);
 float morph=smoothstep(.04,.32,spread)*(1.-direct);
 float layer=floor(network.x/12.);
 vec3 start=neuron(layer,mod(network.x,12.));
 vec3 end=neuron(layer+1.,network.y);
 vec3 net=mix(start,end,network.z);
 float yaw=.37*sin(.48*clock)+.36*clamp(pointer.x,-1.,1.)*step(pointer.x,2.);
 net.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*net.xz;
 net.y+=.19*net.x+.18*net.z;
 eye.xyz=mix(eye.xyz,net+vec3(0.,0.,-5.8),morph);
 vec4 clip=projectionMatrix*eye;
 vec2 delta=clip.xy/clip.w-pointer;
 float influence=exp(-dot(delta,delta)*26.);
 eye.xy+=delta*influence*mix(.86,.18,morph);
 eye.z+=influence*.36;
 gl_Position=projectionMatrix*eye;
 // Work in viewport pixels while the burst crosses the hero boundary.
 vec2 local=gl_Position.xy/gl_Position.w;
 vec2 pixel=center+local*diameter*.5;
 // Keep scroll displacement reversible and independent of the click pulse.
 float phase=smoothstep(.54,.92,spread);
 float outward=smoothstep(0.,1.,clamp((phase-length(local)*.28)/.72,0.,1.));
 float direction=atan(local.y,local.x+.001)+1.65*sin(seed*331.);
 vec2 drift=vec2(cos(direction),sin(direction))*length(viewport)*(.035+seed*.95);
 // Each returning point has a stable origin, independent of the rotating torus.
 vec2 source=viewport*fract(vec2(seed*17.31+u*.71,seed*39.13+v*.37));
 float gather=smoothstep(.035+.12*seed,.80+.16*seed,spread);
 pixel=mix(pixel+outward*(drift-local*diameter*.5),mix(pixel,source,gather),direct);
 outward=mix(outward,gather,direct);
 vec2 ray=pixel-origin;
 float wavefront=clamp(length(ray)/diameter,0.,1.);
 float signal=exp(-90.*pow(abs(fract(clock*.27-(layer+network.z)*.16)-.5),2.));
 float flash=exp(-110.*pow(abs(wavefront-burst*1.55),2.))*step(.01,burst);
 float travel=smoothstep(0.,1.,clamp((burst-wavefront*.39-.18*morph)/(.61-.18*morph),0.,1.));
 float angle=atan(ray.y,ray.x+.001)+1.65*sin(seed*331.);
 vec2 destination=origin+vec2(cos(angle),sin(angle))*length(viewport)*(.035+seed*.95);
 pixel=mix(pixel,destination,travel);
 gl_Position.xy=(pixel/viewport*2.-1.)*gl_Position.w;
 float nearSide=smoothstep(-1.4,1.55,eye.z+5.8);
 float facing=smoothstep(-.4,.55,dot(normalMatrix*tube,normalize(-eye.xyz)));
 strength=(.16+.8*nearSide)*(.24+.76*facing);
 float node=1.-smoothstep(.0,.048,min(network.z,1.-network.z));
 strength=mix(strength,.055+.12*nearSide+.55*node+.58*signal+.65*influence+flash,morph);
 strength=mix(strength,mix(.26+.46*seed,.075+.18*seed,direct),outward)
    *(1.-smoothstep(mix(.77,.52,direct),1.,spread));
 strength=mix(strength,.26+.46*seed,travel);
 gl_PointSize=max(1.,resolution*(1.15+1.55*nearSide+.7*influence)*5.8/-eye.z);
 gl_PointSize=mix(gl_PointSize,resolution*(1.1+node*4.+signal*1.7+influence*2.+flash*4.),morph*(1.-max(outward,travel)));
}`;
const fragmentShader = `
uniform float ink;
varying float strength;
void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(vec3(ink),strength*(1.-smoothstep(.26,.5,r)));
}`;

export function mountTorus(art: HTMLElement) {
  const canvas = art.querySelector("canvas")!;
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.z = 5.8;
  const geometry = new BufferGeometry();
  const pointer = new Vector2(4, 4),
    target = pointer.clone();
  const rotation = new Vector2(),
    aim = new Vector2();
  const uniforms = {
    direct: { value: 0 },
    clock: { value: 0 },
    viewport: { value: new Vector2() },
    center: { value: new Vector2() },
    origin: { value: new Vector2() },
    diameter: { value: 1 },
    burst: { value: 0 },
    pointer: { value: pointer },
    spread: { value: 0 },
    resolution: { value: 1 },
    ink: { value: 1 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  });
  const cloud = new Points(geometry, material);
  cloud.frustumCulled = false;
  scene.add(cloud);
  const trigger = art.querySelector<HTMLButtonElement>(".burst-trigger")!;
  const sound = torusSound(
    art.querySelector<HTMLButtonElement>(".torus-sound")!,
  );
  const nearby = (x: number, y: number) =>
    Math.hypot(
      uniforms.origin.value.x - x,
      uniforms.origin.value.y - (innerHeight - y),
    ) <= 32;
  function state(open: boolean) {
    expanding = open;
    trigger.setAttribute(
      "aria-label",
      open ? "Rebuild torus" : "Scatter particles",
    );
  }
  let full = false,
    expanding = false,
    started = 0,
    released = 0,
    releaseLevel = 0;
  let timeout = 0;
  function release() {
    if (!expanding) return;
    state(false);
    sound.play(true);
    released = performance.now();
    releaseLevel = uniforms.burst.value;
    clearTimeout(timeout);
  }
  function explode(e: MouseEvent) {
    const r = art.getBoundingClientRect();
    const x = e.detail ? e.clientX : r.left + r.width * 0.5;
    const y = e.detail ? e.clientY : r.top + r.height * 0.5;
    clearTimeout(timeout);
    if (expanding && nearby(x, y)) {
      release();
      return;
    }
    sound.play(false);
    uniforms.origin.value.set(x, innerHeight - y);
    started = performance.now();
    state(true);
    setFull(true);
    if (!e.detail || matchMedia("(pointer:coarse)").matches)
      timeout = window.setTimeout(release, 1150);
  }
  function distance(e: PointerEvent) {
    if (expanding && e.pointerType !== "touch" && !nearby(e.clientX, e.clientY))
      release();
  }
  function setFull(next: boolean) {
    if (next === full) return;
    full = next;
    art.classList.toggle("bursting", full);
    resize();
  }
  function stopBurst() {
    if (!full) return;
    clearTimeout(timeout);
    state(false);
    releaseLevel = 0;
    uniforms.burst.value = 0;
    setFull(false);
  }
  let compact: boolean | undefined;
  function resize() {
    const size = art.clientWidth;
    const small = size < 380 || matchMedia("(pointer:coarse)").matches;
    if (compact !== small) {
      compact = small;
      const rows = small ? 52 : 96,
        cols = small ? 180 : 320;
      const data = [],
        links = [];
      const counts = [5, 9, 11, 8, 4];
      const edges: number[][] = [];
      for (let layer = 0; layer < 4; layer++)
        for (let a = 0; a < counts[layer]!; a++)
          for (let b = 0; b < counts[layer + 1]!; b++)
            if ((a + b) % 3 === 0 || a === b) edges.push([layer * 12 + a, b]);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const edge = edges[k % edges.length]!;
          links.push(
            ...edge,
            Math.floor(k / edges.length) /
              Math.floor((rows * cols - 1 - (k % edges.length)) / edges.length),
          );
          const u = (2 * Math.PI * i) / cols;
          data.push(
            u,
            (2 * Math.PI * j) / rows + u * 2,
            ((i * 71 + j * 137) % 997) / 997,
          );
        }
      geometry.dispose();
      geometry.setAttribute("network", new Float32BufferAttribute(links, 3));
      geometry.setAttribute("position", new Float32BufferAttribute(data, 3));
    }
    const pixels = Math.min(
      1100,
      Math.round(size * Math.min(devicePixelRatio, 2)),
    );
    const width = full ? innerWidth : size,
      height = full ? innerHeight : size;
    const ratio = full
      ? Math.min(devicePixelRatio, 1800 / Math.max(width, height))
      : pixels / size;
    renderer.setSize(width * ratio, height * ratio, false);
    uniforms.viewport.value.set(width, height);
    uniforms.diameter.value = size;
    uniforms.center.value.set(size / 2, size / 2);
    uniforms.resolution.value = (size * ratio) / (small ? 350 : 530);
  }
  const hero = art.parentElement!;
  function move(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const r = art.getBoundingClientRect();
    const x = ((event.clientX - r.left) * 2) / r.width - 1;
    const y = 1 - ((event.clientY - r.top) * 2) / r.height;
    if (target.x === 4) pointer.set(x, y);
    target.set(x, y);
    aim.set(Math.tanh(x) * 1.12, Math.tanh(y) * 0.98);
  }
  function reset() {
    aim.set(0, 0);
    target.set(4, 4);
    pointer.copy(target);
  }
  let frame = 0,
    previous = 0,
    returning = false,
    visible = false,
    progress = 0;
  function render(now: number) {
    const delta = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    const t = (uniforms.clock.value += delta);
    rotation.lerp(aim, 1 - Math.exp(-5 * delta));
    pointer.lerp(target, 1 - Math.exp(-12 * delta));
    uniforms.spread.value = progress;
    if (returning) uniforms.direct.value = 1;
    else if (progress === 0 || progress === 1) uniforms.direct.value = 0;
    else uniforms.direct.value *= Math.exp(-delta * 7);
    const spin = progress * (1 - uniforms.direct.value);
    uniforms.ink.value =
      document.documentElement.dataset.theme === "light" ? 0 : 1;
    cloud.rotation.set(
      -0.45 + rotation.y + 0.18 * Math.sin(t * 0.48) + spin * 1.4,
      0.23 + rotation.x + 0.22 * Math.sin(t * 0.32),
      -0.55 + t * 0.115 + spin * 1.8,
      "YXZ",
    );
    uniforms.burst.value = expanding
      ? Math.min(1, Math.max(0, (now - started) / 780))
      : releaseLevel * Math.max(0, 1 - (now - released) / 720);
    setFull(
      (progress > 0 && progress < 1) || expanding || uniforms.burst.value > 0,
    );
    if (full) {
      const r = art.getBoundingClientRect();
      uniforms.center.value.set(
        r.left + r.width / 2,
        innerHeight - r.top - r.height / 2,
      );
    }
    renderer.render(scene, camera);
    if (!art.classList.contains("ready")) art.classList.add("ready");
    frame = requestAnimationFrame(render);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !gl!.isContextLost())
      frame = requestAnimationFrame(render);
  }
  function lost() {
    cancelAnimationFrame(frame);
    art.classList.remove("ready");
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (!visible) stopBurst();
    refresh();
  });
  const sizing = new ResizeObserver(resize);
  resize();
  sizing.observe(art);
  const events = new AbortController();
  const opts = { signal: events.signal };
  trigger.addEventListener("click", explode, opts);
  window.addEventListener("pointermove", distance, opts);
  window.addEventListener("resize", resize, opts);
  window.addEventListener("scroll", release, opts);
  window.addEventListener("blur", release, opts);
  document.documentElement.addEventListener("pointerleave", release, opts);
  observer.observe(art);
  document.addEventListener("visibilitychange", refresh);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", refresh);
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", reset);
  window.addEventListener("blur", reset);
  return {
    scroll(p: number, direct = false) {
      returning = direct;
      progress = p;
    },
    dispose() {
      events.abort();
      sound.dispose();
      stopBurst();
      state(false);
      lost();
      observer.disconnect();
      sizing.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", refresh);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
