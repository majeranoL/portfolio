import { useRef, useEffect, useState } from "react";
import {
  BoxGeometry,
  Color,
  DirectionalLight,
  AmbientLight,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";
import type { Day } from "../lib/activity";
import { RotateCcw, RotateCw } from "lucide-react";

export function City({
  days,
  index,
  select,
}: {
  days: Day[];
  index: number;
  select: (i: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const highlight = useRef<(i: number) => void>(() => {});
  const turn = useRef<(delta: number) => void>(() => {});
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) {
      setMissing(true);
      return;
    }
    const renderer = new WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const scene = new Scene(),
      camera = new OrthographicCamera(-30, 30, 12, -12, 0.1, 200);
    const geometry = new BoxGeometry(0.85, 1, 0.85),
      material = new MeshLambertMaterial();
    const towers = new InstancedMesh(geometry, material, days.length);
    const obj = new Object3D(),
      color = new Color();
    const peak = Math.max(1, ...days.map((d) => d.count));
    const light = new DirectionalLight(0xffffff, 2.45);
    light.position.set(-18, 32, 15);
    scene.add(towers, light, new AmbientLight(0xffffff, 1.05));
    let angle = 0.35,
      height = 0.78,
      hover = -1;
    function draw() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const width = Math.max(
        56 * Math.abs(Math.cos(angle)) + 10,
        ((54 * Math.abs(Math.sin(angle)) * Math.sin(height) + 16) * w) / h,
      );
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = (width * h) / w / 2;
      camera.bottom = -camera.top;
      camera.position.set(
        70 * Math.sin(angle) * Math.cos(height),
        70 * Math.sin(height) + 2,
        70 * Math.cos(angle) * Math.cos(height),
      );
      camera.lookAt(0, 2, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    function paint() {
      const pale = document.documentElement.dataset.theme === "light";
      days.forEach((d, i) => {
        const y = d.count ? 0.55 + 7 * Math.sqrt(d.count / peak) : 0.12;
        obj.scale.y = y;
        obj.position.set(
          d.week - (days[days.length - 1]?.week ?? 0) / 2,
          y / 2,
          d.row - 3,
        );
        obj.updateMatrix();
        towers.setMatrixAt(i, obj.matrix);
        const value = d.count
          ? pale
            ? 0.48 - 0.09 * d.level
            : 0.32 + 0.16 * d.level
          : pale
            ? 0.74
            : 0.12;
        color.setRGB(value, value, value);
        if (i === hover) color.setHex(0x34d399);
        towers.setColorAt(i, color);
      });
      towers.instanceMatrix.needsUpdate = true;
      if (towers.instanceColor) towers.instanceColor.needsUpdate = true;
      draw();
    }
    const resize = new ResizeObserver(() => {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      draw();
    });
    resize.observe(canvas);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const ray = new Raycaster();
    function inspect(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new Vector2(
          (2 * (e.clientX - r.left)) / r.width - 1,
          1 - (2 * (e.clientY - r.top)) / r.height,
        ),
        camera,
      );
      const hit = ray.intersectObject(towers)[0]?.instanceId ?? -1;
      if (hit < 0 || hit === hover) return;
      hover = hit;
      if (hit >= 0) select(hit);
      paint();
    }
    let drag: PointerEvent | null = null;
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      drag = e;
      inspect(e);
    };
    canvas.onpointermove = (e) => {
      if (!drag) {
        inspect(e);
        return;
      }
      angle += (e.clientX - drag.clientX) * 0.009;
      height = Math.min(
        1.32,
        Math.max(0.25, height + (e.clientY - drag.clientY) * 0.007),
      );
      drag = e;
      draw();
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      drag = null;
    };
    highlight.current = (i) => {
      if (hover !== i) {
        hover = i;
        paint();
      }
    };
    turn.current = (delta) => {
      angle += delta;
      draw();
    };
    paint();
    return () => {
      resize.disconnect();
      theme.disconnect();
      canvas.onpointermove =
        canvas.onpointerdown =
        canvas.onpointerleave =
        canvas.onpointerup =
        canvas.onpointercancel =
          null;
      towers.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [days, select]);
  useEffect(() => highlight.current(index), [days, index]);
  return (
    <div className="city">
      <canvas
        ref={ref}
        aria-label="Contribution city. Drag to rotate or use the rotation buttons."
      />
      {missing ? (
        <p>WebGL is unavailable. Choose Heatmap to explore these days.</p>
      ) : (
        <div>
          <button aria-label="Rotate left" onClick={() => turn.current(-0.35)}>
            <RotateCcw />
          </button>
          Drag to rotate · Select a tower
          <button aria-label="Rotate right" onClick={() => turn.current(0.35)}>
            <RotateCw />
          </button>
        </div>
      )}
    </div>
  );
}
