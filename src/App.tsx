// App.tsx
import * as THREE from "three";
import React, { useMemo, useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGLTF, OrbitControls } from "@react-three/drei";
import Header from "./Header";
import "./CSS/App.css";
import LoadingScreen from "./main-components/LoadingScreen";
import GlassBubble from "./main-components/GlassBubble";
import ReactLogoModal from "./main-components/ReactLogoModal";
import { Routes, Route, useLocation } from "react-router-dom";
import App1 from "./projects-components/Cube";
import Contact from "./contact-components/Contact"; // Contact 페이지 임포트
import AdminLoginEasterEgg from "./contact-components/AdminLoginEasterEgg";

// GLB 파일 미리 로드
const REACT_LOGO_PATH = `${process.env.PUBLIC_URL}/images/react_logo.glb`;
useGLTF.preload(REACT_LOGO_PATH);

/** ===== 파라미터 ===== */
const RADIUS = 5;
const WIDTH_SEG = 96;
const HEIGHT_SEG = 48;
const POINT_SIZE = 20;
const BLINK_SPEED = 0.9;

// 휠 → 각속도 주입/감쇠/기본 자전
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
function CenterModel({
  onLoad,
  onClick,
}: {
  onLoad?: () => void;
  onClick?: () => void;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  const { scene } = useGLTF(REACT_LOGO_PATH);

  // scene을 복제해서 사용 (원본 보호)
  const clonedScene = useMemo(() => {
    if (scene) {
      return scene.clone();
    }
    return null;
  }, [scene]);

  useEffect(() => {
    if (scene && onLoad) {
      // 모델 로드 완료 후 약간의 지연
      const timer = setTimeout(() => {
        onLoad();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [scene, onLoad]);

  // 호버와 클릭 애니메이션
  useFrame(() => {
    if (meshRef.current) {
      const targetScale = hovered ? 0.35 : 0.3;
      const currentScale = meshRef.current.scale.x;
      const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1);
      meshRef.current.scale.setScalar(newScale);

      // 클릭 효과 - 빠른 펄스
      if (clicked) {
        const pulse = Math.sin(Date.now() * 0.02) * 0.05 + 1;
        meshRef.current.scale.setScalar(newScale * pulse);
      }
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    setClicked(true);
    setTimeout(() => setClicked(false), 300);
    if (onClick) onClick();
  };

  if (!clonedScene) return null;

  return (
    <primitive
      ref={meshRef}
      object={clonedScene}
      scale={0.3}
      rotation={[Math.PI / 2, 2, 11]}
      onClick={handleClick}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    />
  );
}

// WheelController 제거 (페이지 스크롤 방해)

/** 장면 */
function Scene({
  onCanvasReady,
  onModelLoad,
  onLogoClick,
}: {
  onCanvasReady?: (el: HTMLCanvasElement) => void;
  onModelLoad?: () => void;
  onLogoClick?: () => void;
}) {
  const globe = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const angularVel = useRef(0);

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
      <CenterModel onLoad={onModelLoad} onClick={onLogoClick} />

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
  const location = useLocation();
  const controlsRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 최소 로딩 시간과 모델 로딩 완료를 모두 기다림
  useEffect(() => {
    const minLoadingTime = 2000; // 최소 2초 로딩
    const startTime = Date.now();

    const checkLoadingComplete = () => {
      const elapsedTime = Date.now() - startTime;
      if (modelLoaded && elapsedTime >= minLoadingTime) {
        setIsLoading(false);
      } else {
        // 아직 조건이 만족되지 않으면 100ms 후 다시 체크
        setTimeout(checkLoadingComplete, 100);
      }
    };

    if (modelLoaded) {
      checkLoadingComplete();
    }
  }, [modelLoaded]);

  const handleModelLoad = () => {
    setModelLoaded(true);
  };

  const handleLogoClick = () => {
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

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

  // 라우트에 따라 body에 hide-cursor 클래스 토글

  React.useEffect(() => {
    // 메인: 커서 숨김, 다크모드 / 프로젝트: 커서 보임, 라이트모드
    if (location.pathname === "/") {
      document.body.classList.add("hide-cursor");
      document.body.classList.remove("light-mode");
      document.body.style.background = "#000";
    } else if (location.pathname.startsWith("/projects")) {
      document.body.classList.remove("hide-cursor");
      document.body.classList.add("light-mode");
      document.body.style.background = "#fff";
    } else {
      document.body.classList.remove("hide-cursor");
      document.body.classList.remove("light-mode");
      document.body.style.background = "#000";
    }
    // 언마운트 시 정리
    return () => {
      document.body.classList.remove("hide-cursor");
      document.body.classList.remove("light-mode");
      document.body.style.background = "#000";
    };
  }, [location.pathname]);

  return (
    <>
      <Header />
      <Routes>
        <Route /* 메인 페이지 */
          path="/"
          element={
            <>
              <LoadingScreen isLoading={isLoading} />
              <GlassBubble />

              {!isLoading && (
                <>
                  <div
                    className="canvas-container"
                    style={{
                      marginTop: 20,
                      width: "100%",
                      height: "auto",
                      overflowY: "auto",
                    }}
                  >
                    <Canvas
                      camera={{
                        position: [13, 0, 0], // 위
                        fov: 55,
                        near: 0.1,
                        far: 50,
                      }}
                      style={{
                        background: "#111",
                        width: "80%",
                        height: "850px",
                        marginLeft: "auto",
                        marginRight: "auto",
                      }}
                      gl={{ antialias: true }}
                      ref={canvasRef}
                    >
                      <hemisphereLight intensity={0.6} />
                      <directionalLight position={[4, 6, 8]} intensity={1.1} />
                      <Scene
                        onModelLoad={handleModelLoad}
                        onLogoClick={handleLogoClick}
                      />
                      <OrbitControls ref={controlsRef} makeDefault={true} />
                    </Canvas>
                  </div>
                </>
              )}
              {/* 백그라운드에서 모델 프리로드 */}
              {isLoading && (
                <div
                  style={{
                    position: "absolute",
                    left: "-9999px",
                    top: "-9999px",
                  }}
                >
                  <Canvas>
                    <Scene
                      onModelLoad={handleModelLoad}
                      onLogoClick={handleLogoClick}
                    />
                  </Canvas>
                </div>
              )}

              {/* React 로고 모달 */}
              <ReactLogoModal isOpen={isModalOpen} onClose={handleModalClose} />
            </>
          }
        />
        <Route path="/App1" element={<App1 />} /> {/* 프로젝트 페이지 */}
        <Route path="/Contact" element={<Contact />} /> {/* Contact 페이지 */}
      </Routes>
      <AdminLoginEasterEgg />
    </>
  );
}
