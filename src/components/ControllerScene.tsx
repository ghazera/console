import { controllerModel } from "../controllerIdentity";
import { shellOutline } from "../controllerModels";
import { useEffect, useRef, useState } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
interface Props {
  kind: string;
  name: string;
  axes: number[];
  buttons: number[];
  angle: number;
  color: string;
  deadzone: number;
  selectedButton?: number;
  onButtonSelect?: (index: number) => void;
}
/** Original geometry, using the physical layout of Xbox and Sony controllers. No remote assets. */
export default function ControllerScene(props: Props) {
  const root = useRef<HTMLDivElement>(null),
    live = useRef(props);
  useEffect(() => {
    live.current = props;
  }, [props]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = root.current!;
    const modelName = controllerModel(props.name);
    const sense = modelName === "DualSense";
    const sony = props.kind === "playstation";
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, -3, 8);
    camera.lookAt(0, -0.4, 0);
    scene.add(new THREE.HemisphereLight(0xdceaff, 0x1c2529, 2.4));
    const light = new THREE.DirectionalLight(0xffffff, 3.4);
    light.position.set(-3, 5, 8);
    scene.add(light);
    const rim = new THREE.DirectionalLight(0x9db8ff, 2);
    rim.position.set(5, -2, 2);
    scene.add(rim);
    const model = new THREE.Group();
    scene.add(model);
    const dark = new THREE.MeshStandardMaterial({
      color: 0x161a20,
      roughness: 0.55,
      metalness: 0.12,
    });
    const shell = new THREE.MeshStandardMaterial({
      color: sense ? 0xe0e3e5 : 0x292d31,
      roughness: 0.42,
      metalness: 0.08,
    });
    const rubber = new THREE.MeshStandardMaterial({
      color: 0x080a0c,
      roughness: 0.92,
    });
    function shape(
      points: number[][],
      depth: number,
      material: THREE.Material,
      z: number,
    ) {
      const s = new THREE.Shape();
      s.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 3) {
        if (points[i + 2])
          s.bezierCurveTo(
            points[i][0],
            points[i][1],
            points[i + 1][0],
            points[i + 1][1],
            points[i + 2][0],
            points[i + 2][1],
          );
      }
      s.closePath();
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(s, {
          depth,
          bevelEnabled: true,
          bevelSegments: 4,
          steps: 1,
          bevelSize: 0.12,
          bevelThickness: 0.12,
          curveSegments: 16,
        }),
        material,
      );
      mesh.position.z = z;
      model.add(mesh);
      return mesh;
    }
    const outline = shellOutline(modelName);
    shape(outline, 0.35, dark, -0.38);
    shape(outline, 0.16, shell, 0);
    function box(
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      material = dark,
    ) {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*.45), material);
      mesh.position.set(x, y, z);
      model.add(mesh);
      return mesh;
    }
    function disc(
      radius: number,
      depth: number,
      x: number,
      y: number,
      z: number,
      material: THREE.Material,
    ) {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, depth, 40),
        material,
      );
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z);
      model.add(mesh);
      return mesh;
    }
    function label(
      text: string,
      x: number,
      y: number,
      z: number,
      color: string,
      size = 0.26,
    ) {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const c = canvas.getContext("2d")!;
      c.font = "bold 76px Arial";
      c.fillStyle = color;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, 64, 67);
      const texture = new THREE.CanvasTexture(canvas);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
        }),
      );
      mesh.position.set(x, y, z);
      model.add(mesh);
      return mesh;
    }
    const buttons: {
      index: number;
      mesh: THREE.Mesh;
      label?: THREE.Mesh;
      z: number;
    }[] = [];
    // The palm swell tapers into the lower housing, below the control deck.
    for (const side of [-1,1]) {
      const grip = new THREE.Mesh(new THREE.SphereGeometry(1,32,20),shell);
      grip.scale.set(sense ? .45 : .56, sense ? 1.29 : 1.14,.36);
      grip.rotation.z = side * .34;
      grip.position.set(side*2.23,-.92,-.045);
      model.add(grip);
    }
    if (modelName === "DualShock 4") {
      for (const x of [-1.85,1.85]) {
        const well = disc(.69,.04,x,.30,.26,shell);
        well.scale.z = 1.08;
      }
    }
    if (sense) {
      shape([[-1.55,.88],[-1.26,.04],[-1.74,-.34],[-2.12,-1.83],
        [-1.61,-1.17],[-1.34,-.64],[-.75,-.72],[-.28,-.87],[.28,-.87],[.75,-.72],
        [1.34,-.64],[1.61,-1.17],[2.12,-1.83],[1.74,-.34],[1.26,.04],[1.55,.88],
        [.76,.68],[-.76,.68],[-1.55,.88]],.035,dark,.16);
    }
    if (sony) {
      for (let i=-2;i<=2;i++)
        disc(.027,.015,i*.1,-.09,.345,rubber);
      const touchpad = box(sense ? 1.97 : 1.65, .8, .12, 0, .53, .31, dark.clone());
      buttons.push({index:17,mesh:touchpad,z:.31});
      for (const x of [-.45,-.15,.15,.45])
        for (const y of [.43,.60]) disc(.018,.01,x,y,.377,rubber);

      box(
        sense ? 2 : 1.72,
        0.045,
        0.06,
        0,
        1,
        0.27,
        new THREE.MeshStandardMaterial({ color: 0x739dff, emissive: 0x2348aa }),
      );
    } else {
      disc(.55,.055,-.95,-.6,.245,rubber);
      for (const side of [-1,1]) {
        for (let row=0;row<5;row++)
          for (let col=0;col<3;col++)
            disc(.025,.018,side*(2.25+.08*col+.025*row),-1.15-row*.095,.29,dark);
      }
      const guide = disc(.23,.08,0,.7,.34,dark.clone());
      buttons.push({index:16,mesh:guide,label:label("X",0,.7,.42,"#ffffff",.32),z:.34});
    }
    const face = sony ? ["×", "○", "□", "△"] : ["A", "B", "X", "Y"];
    const colors = sony
      ? ["#85b7ff", "#ff8c9c", "#e9a4da", "#8fe3c3"]
      : ["#82cc4b", "#f15e53", "#61a9ff", "#f6d24b"];
    [
      [1.85, -0.1],
      [2.25, 0.3],
      [1.45, 0.3],
      [1.85, 0.7],
    ].forEach(([x, y], i) => {
      const mat = dark.clone();
      const mesh = disc(0.205, 0.13, x, y, 0.36, mat);
      const text = label(face[i], x, y, 0.44, colors[i], 0.29);
      buttons.push({ index: i, mesh, label: text, z: 0.36 });
    });
    const dx = sony ? -1.85 : -0.95,
      dy = sony ? 0.3 : -0.6;
    [
      [0, 0.28, 12],
      [0, -0.28, 13],
      [-0.28, 0, 14],
      [0.28, 0, 15],
    ].forEach(([x, y, i]) => {
      const m = box(0.25, 0.25, 0.12, dx + x, dy + y, 0.34, dark.clone());
      buttons.push({ index: i, mesh: m, z: 0.34 });
    });
    disc(0.19, 0.1, dx, dy, 0.32, dark);
    const sticks: THREE.Group[] = [];
    [
      [sony ? -0.88 : -1.8, sony ? -0.7 : 0.3],
      [0.88, -0.7],
    ].forEach(([x, y], i) => {
      disc(0.46, 0.08, x, y, 0.28, dark);
      const g = new THREE.Group();
      g.position.set(x, y, 0.3);
      model.add(g);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.22, 0.22, 32),
        dark,
      );
      stem.rotation.x = Math.PI / 2;
      stem.position.z = 0.12;
      g.add(stem);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.33, 0.3, 0.12, 48),
        rubber,
      );
      cap.rotation.x = Math.PI / 2;
      cap.position.z = 0.3;
      g.add(cap);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.27, 0.025, 8, 40),
        dark,
      );
      ring.position.z = 0.37;
      g.add(ring);
      g.traverse(part => { part.userData.buttonIndex = 10 + i; });
      sticks.push(g);
      label(i ? "R" : "L", x, y, 0.68, "#66717c", 0.13);
    });
    [
      [-0.4, sony ? -0.12 : 0.1, 8],
      [0.4, sony ? -0.12 : 0.1, 9],
    ].forEach(([x, y, i]) => {
      const mesh = disc(0.13, 0.08, x, y, 0.34, dark.clone());
      buttons.push({ index: i, mesh, z: 0.34 });
      label(i === 8 ? "▢" : "≡", x, y, 0.4, "#c4cbd0", 0.18);
    });
    if (sony) {
      const home = disc(.16,.06,0,-.48,.32,dark.clone());
      buttons.push({index:16,mesh:home,label:label("PS",0,-.48,.40,"#c6cbd4",.22),z:.32});
    }
    const triggers: THREE.Mesh[] = [];
    [-1.65, 1.65].forEach((x, i) => {
      const bumper = box(0.9, 0.25, 0.23, x, 1.18, 0.05, dark.clone());
      buttons.push({ index: 4 + i, mesh: bumper, z: 0.05 });
      label(
        sony ? (i ? "R1" : "L1") : i ? "RB" : "LB",
        x,
        1.18,
        0.19,
        "#c4cbd0",
        0.36,
      );
      const trigger = box(0.75, 0.45, 0.28, x, 1.43, -0.27, dark.clone());
      trigger.userData.buttonIndex = 6 + i;
      triggers.push(trigger);
      label(
        sony ? (i ? "R2" : "L2") : i ? "RT" : "LT",
        x,
        1.48,
        -0.1,
        "#c4cbd0",
        0.32,
      );
    });
    buttons.forEach(({index, mesh, label}) => {
      mesh.userData.buttonIndex = index;
      if (label) label.userData.buttonIndex = index;
    });
    const raycaster = new THREE.Raycaster();
    const pick = (event: PointerEvent) => {
      if (!live.current.onButtonSelect) return;
      const rect = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1, -(event.clientY-rect.top)/rect.height*2+1), camera);
      const hit = raycaster.intersectObjects(model.children,true).find(hit => Number.isInteger(hit.object.userData.buttonIndex));
      if (hit) live.current.onButtonSelect(hit.object.userData.buttonIndex);
    };
    renderer.domElement.addEventListener("pointerdown", pick);
    const resize = () => {
      const w = Math.max(1,el.clientWidth),
        h = Math.max(1,el.clientHeight);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.zoom = Math.min(1,camera.aspect / 1.55);
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    let previous = "";
    let visible = true;
    const draw = () => {
      if (!visible || document.hidden) return;
      const p = live.current;
      const signature = JSON.stringify([
        p.axes,
        p.buttons,
        p.angle,
        p.selectedButton,
        p.color,
        el.clientWidth, el.clientHeight,
      ]);
      if (signature === previous) return;
      previous = signature;
      model.rotation.y = (p.angle * Math.PI) / 180;
      model.rotation.x = -0.1;
      buttons.forEach(({ index, mesh, label, z }) => {
        const v = p.buttons[index] ?? 0;
        mesh.position.z = z - v * 0.055;
        if (label) label.position.z = z + 0.08 - v * 0.055;
        const m = mesh.material as THREE.MeshStandardMaterial;
        m.emissive.set(v > 0.1 ? p.color : p.selectedButton === index ? "#649bff" : 0);
        m.emissiveIntensity = v > 0.1 ? v * 0.65 : p.selectedButton === index ? .3 : 0;
      });
      sticks.forEach((g, i) => {
        g.position.z = .3 - (p.buttons[10 + i] ?? 0) * 0.055;
        g.rotation.y = (p.axes[i * 2] ?? 0) * 0.3;
        g.rotation.x = (p.axes[i * 2 + 1] ?? 0) * 0.3;
      });
      triggers.forEach(
        (t, i) => (t.rotation.x = (p.buttons[6 + i] ?? 0) * 0.35),
      );
      renderer.render(scene, camera);
    };
    draw();
    let timer: ReturnType<typeof setInterval> | undefined;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      clearInterval(timer);
      if (visible) { draw(); timer = setInterval(draw,50); }
    });
    visibility.observe(el);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      visibility.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        materials.forEach((m) => {
          if (m) {
            (m as THREE.MeshBasicMaterial).map?.dispose();
            m.dispose();
          }
        });
      });
      renderer.domElement.removeEventListener("pointerdown", pick);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [props.kind, props.name]);
  return (
    <div
      ref={root}
      className="controller-webgl"
      data-model={controllerModel(props.name)}
      role="img"
      aria-label={
        props.kind === "playstation"
          ? "Modèle 3D PlayStation, touches Croix Rond Carré Triangle"
          : "Modèle 3D Xbox, touches A B X Y"
      }
    >
      {failed && (
        <p>
          Rendu 3D indisponible. Les valeurs et réglages restent accessibles
          ci-dessous.
        </p>
      )}
    </div>
  );
}
