import { useEffect, useRef, useState } from "react";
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
      color: sony && !/dualshock|ps4|09cc|05c4/i.test(props.name) ? 0xe0e3e5 : 0x292d31,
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
    const outline = sony
      ? [
          [-2.05, 1.05],
          [-2.7, 0.85],
          [-2.7, -0.5],
          [-2.9, -1.65],
          [-3, -2.2],
          [-2.3, -2.4],
          [-1.85, -1.65],
          [-1.5, -1.05],
          [-1.4, -0.7],
          [-0.85, -0.75],
          [-0.3, -0.9],
          [0.3, -0.9],
          [0.85, -0.75],
          [1.4, -0.7],
          [1.5, -1.05],
          [1.85, -1.65],
          [2.3, -2.4],
          [3, -2.2],
          [2.9, -1.65],
          [2.7, -0.5],
          [2.7, 0.85],
          [2.05, 1.05],
          [1.1, 1.2],
          [-1.1, 1.2],
          [-2.05, 1.05],
        ]
      : [
          [-2, 1.12],
          [-2.65, 0.95],
          [-2.65, -0.8],
          [-2.8, -1.6],
          [-2.9, -2.2],
          [-2.05, -2.35],
          [-1.75, -1.7],
          [-1.45, -1],
          [-1.25, -0.8],
          [-0.65, -0.85],
          [-0.3, -0.92],
          [0.3, -0.92],
          [0.65, -0.85],
          [1.25, -0.8],
          [1.45, -1],
          [1.75, -1.7],
          [2.05, -2.35],
          [2.9, -2.2],
          [2.8, -1.6],
          [2.65, -0.8],
          [2.65, 0.95],
          [2, 1.12],
          [1, 1.25],
          [-1, 1.25],
          [-2, 1.12],
        ];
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
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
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
    if (sony) {
      box(1.65, 0.8, 0.1, 0, 0.53, 0.29).userData.buttonIndex = 17;
      label("····", 0, 0.55, 0.36, "#65707d", 1.1);
      box(
        1.72,
        0.045,
        0.06,
        0,
        1,
        0.27,
        new THREE.MeshStandardMaterial({ color: 0x739dff, emissive: 0x2348aa }),
      );
    } else {
      disc(0.23, 0.08, 0, 0.7, 0.34, dark).userData.buttonIndex = 16;
      label("X", 0, 0.7, 0.4, "#ffffff", 0.32);
    }
    const buttons: {
      index: number;
      mesh: THREE.Mesh;
      label?: THREE.Mesh;
      z: number;
    }[] = [];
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
    label(sony ? "PS" : "⌂", 0, -0.55, 0.32, "#adb7c1", 0.22).userData.buttonIndex = 16;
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
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    let previous = "";
    const draw = () => {
      const p = live.current;
      const signature = JSON.stringify([
        p.axes,
        p.buttons,
        p.angle,
        p.selectedButton,
        p.color,
        el.clientWidth,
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
    const timer = setInterval(draw, 50);
    return () => {
      clearInterval(timer);
      observer.disconnect();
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
