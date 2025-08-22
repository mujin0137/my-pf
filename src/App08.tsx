// App.tsx
import * as THREE from "three";
import React, { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGLTF, OrbitControls } from "@react-three/drei";
import Header from "./Header";
// import Main from "./Main";
import "./CSS/App.css";

/** ===== 파라미터 ===== */
const RADIUS = 5;
const WIDTH_SEG = 96;
const HEIGHT_SEG = 48;
const POINT_SIZE = 12;
const BLINK_SPEED = 0.9;

// 휠 → 각속도 주입/감쇠/기본 자전
const WHEEL_TO_VEL = 0.001;
const DAMP_PER_SEC = 0.995;
const BASE_SPIN = 0.025;
const EARTH_TILT = THREE.MathUtils.degToRad(23.4);

/** 정점만 점으로 렌더(깜빡임 포함) */
function VertexSpherePoints() {
  const geom = useMemo(() => {
    const g = new THREE.SphereGeometry(RADIUS, WIDTH_SEG, HEIGHT_SEG);
    const merged = BufferGeometryUtils.mergeVertices(g, 1e-5);
    merged.computeBoundingSphere();
    const count = (merged.attributes.position as THREE.BufferAttribute).count;
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) phase[i] = Math.random() * Math.PI * 2;
    merged.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    return merged;
  }, []);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#ceec29") },
      uSize: { value: POINT_SIZE },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uTime: { value: 0 },
      uBlinkSpeed: { value: BLINK_SPEED },
    }),
    []
  );

  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
  });

  return (
    <points geometry={geom}>
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={
          /* glsl */ `
          uniform float uSize, uPixelRatio, uTime, uBlinkSpeed;
          attribute float aPhase;
          varying float vBlink, vDepth;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mv.z;
            float osc = 0.5 + 0.5 * sin(uTime * uBlinkSpeed + aPhase);
            vBlink = mix(0.35, 1.0, osc);
            gl_PointSize = uSize * uPixelRatio * (1.0 / max(0.0001, -mv.z));
            gl_Position = projectionMatrix * mv;
          }
        `
        }
        fragmentShader={
          /* glsl */ `
          uniform vec3 uColor;
          varying float vBlink, vDepth;
          void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float r = length(uv);
            float alpha = smoothstep(0.5, 0.47, r);
            float depthFade = clamp(1.0 - vDepth * 0.02, 0.0, 1.0);
            vec3 col = uColor * depthFade * vBlink;
            gl_FragColor = vec4(col, alpha);
            if (gl_FragColor.a < 0.01) discard;
          }
        `
        }
      />
    </points>
  );
}

/** GLB 모델 (구 중앙에 고정) */
function CenterModel() {
  const { scene } = useGLTF("/images/react_logo.glb"); // public/aa.glb
  return (
    <primitive object={scene} scale={0.3} rotation={[Math.PI / 2, 2, 11]} />
  );
}

// WheelController 제거 (페이지 스크롤 방해)

/** 장면 */
function Scene({
  onCanvasReady,
}: {
  onCanvasReady?: (el: HTMLCanvasElement) => void;
}) {
  const globe = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const angularVel = useRef(0);

  const addAngularVelocity = (dv: number) => {
    angularVel.current += dv;
  };

  useFrame((_, dt) => {
    if (!globe.current || !tilt.current) return;
    const damping = Math.exp(Math.log(DAMP_PER_SEC) * dt);
    angularVel.current *= damping;
    globe.current.rotation.y += BASE_SPIN * dt + angularVel.current;
    tilt.current.rotation.z = EARTH_TILT;
  });

  return (
    <>
      {/* 중앙 고정된 GLB 모델 */}
      <CenterModel />

      {/* 회전하는 점 구 */}
      <group ref={tilt}>
        <group ref={globe}>
          <VertexSpherePoints />
        </group>
      </group>

      {/* OrbitControls는 Canvas에서 직접 사용 */}
      <OrbitControls makeDefault={true} />
    </>
  );
}

export default function App() {
  const controlsRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !controlsRef.current) return;
    const controls = controlsRef.current;
    // 최초에는 줌 비활성화
    controls.enableZoom = false;
    const handleEnter = () => {
      controls.enableZoom = true;
    };
    const handleLeave = () => {
      controls.enableZoom = false;
    };
    canvas.addEventListener("mouseenter", handleEnter);
    canvas.addEventListener("mouseleave", handleLeave);
    return () => {
      canvas.removeEventListener("mouseenter", handleEnter);
      canvas.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <>
      <Header />
      {/* <Main /> */}

      <div style={{ width: "100%", height: "1500px", overflowY: "auto" }}>
        <Canvas
          camera={{ position: [3, 0, 0], fov: 55, near: 0.1, far: 50 }}
          style={{
            background: "#000",
            width: "90%",
            height: "800px",
            marginLeft: "auto",
            marginRight: "auto",
          }}
          gl={{ antialias: true }}
          ref={canvasRef}
        >
          <hemisphereLight intensity={0.6} />
          <directionalLight position={[4, 6, 8]} intensity={1.1} />
          <Scene />
          <OrbitControls ref={controlsRef} makeDefault={true} />
        </Canvas>

        {/* 아래에 다른 컨텐츠 */}
      </div>
    </>
  );
}
