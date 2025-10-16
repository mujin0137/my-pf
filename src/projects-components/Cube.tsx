import React, { useRef, useState } from "react";
import { Canvas, useThree, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Physics, useBox, usePlane } from "@react-three/cannon";
import * as THREE from "three";
import CubeModal from "./CubeModal";
import "../CSS/cube.css";

const Cube = ({
  onFaceClick,
}: {
  onFaceClick?: (faceIndex: number) => void;
}) => {
  // 큐브를 화면 위쪽(0, 20, 0)에 위치시키고, 한쪽 모서리가 아래를 향하도록 45도씩 기울여서 떨어뜨림
  const [ref, api] = useBox(() => ({
    mass: 1,
    position: [0, 30, 0], // 더 높은 위치에서 시작
    args: [16, 16, 16], // 크기를 두 배로
    rotation: [Math.PI / 4, Math.PI / 4, 0],
  }));

  const { camera } = useThree();
  const isZoomed = useRef(false);
  const initialDistance = 40;
  const zoomedDistance = 15;
  const lerpSpeed = 0.1;

  useFrame(() => {
    if (!camera) return;

    const targetZ = isZoomed.current ? zoomedDistance : initialDistance;
    const currentPosition = camera.position;

    // 부드러운 카메라 이동
    currentPosition.z = THREE.MathUtils.lerp(
      currentPosition.z,
      targetZ,
      lerpSpeed
    );

    // 항상 큐브의 중심을 바라보도록 설정
    camera.lookAt(0, 16, 0);
  });

  // 우클릭 시 위로 튀어오르기
  const handleContextMenu = (e: any) => {
    // ThreeJS 이벤트에서는 preventDefault 대신 e.stopPropagation 사용
    if (e.stopPropagation) e.stopPropagation();
    const y = 35 + Math.random() * 10;
    api.applyImpulse([0, y, 0], [0, 0, 0]);
    const ax = (Math.random() - 0.5) * 4;
    const az = (Math.random() - 0.5) * 4;
    api.angularVelocity.set(ax, 0, az);
  };

  // 좌클릭 시 줌인/아웃 + 모달 오픈
  const handleClick = (e: any) => {
    e.stopPropagation();
    isZoomed.current = !isZoomed.current; // 줌 상태 토글
    if (onFaceClick && typeof e.faceIndex === "number")
      onFaceClick(e.faceIndex);
  };

  // 이미지 로드
  const textures = useLoader(THREE.TextureLoader, [
    process.env.PUBLIC_URL + "/images/one.png",
    process.env.PUBLIC_URL + "/images/two.png",
    process.env.PUBLIC_URL + "/images/three.png",
    process.env.PUBLIC_URL + "/images/four.png",
    process.env.PUBLIC_URL + "/images/five.png",
    process.env.PUBLIC_URL + "/images/six.png",
  ]);

  // one.png만 비율 조정
  textures[0].repeat.set(1, 1); // 필요시 값 조정
  textures[0].offset.set(0, 0); // 중앙 정렬

  textures.forEach((tex) => {
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  });

  return (
    <mesh
      ref={ref}
      castShadow
      receiveShadow
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      <boxGeometry args={[16, 16, 16]} />
      {textures.map((tex, i) => (
        <meshStandardMaterial key={i} map={tex} attach={`material-${i}`} />
      ))}
    </mesh>
  );
};

function Plane() {
  // 바닥을 y=0에 두고 넓게 펼침
  const [ref] = usePlane(() => ({
    position: [0, 0, 0],
    rotation: [-Math.PI / 2, 0, 0],
  }));
  // 텍스처 로드 (샘플: public/images/mui.png)
  const texture = useLoader(
    THREE.TextureLoader,
    process.env.PUBLIC_URL + "/images/kmj.png"
  );
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1); // 바닥에 반복 타일링
  return (
    <mesh ref={ref} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

function App1() {
  // 6면 포트폴리오 정보 예시
  const portfolioData = [
    { title: "포트폴리오 1번", desc: "React 기반 웹 프로젝트" },
    { title: "포트폴리오 2번", desc: "Three.js 3D 인터랙션" },
    { title: "포트폴리오 3번", desc: "Node.js 백엔드 API" },
    { title: "포트폴리오 4번", desc: "AI 챗봇 서비스" },
    { title: "포트폴리오 5번", desc: "모바일 앱 개발" },
    {
      title: "6. MUI 라이브러리를 활용한 디자인 시스템 구축",
      desc: "MUI, Figma, TypeScript 기반의 컴포넌트 시스템 설계 및 문서화 경험MUI, Storybook, Figma, TypeScript 기반의 컴포넌트 시스템 설계 및 문서화 경험",

      img: process.env.PUBLIC_URL + "/images/mui.png",
      img2: process.env.PUBLIC_URL + "/images/mui2.png",
      link: "https://anwls5928.mycafe24.com/mui",
    },
  ];
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFace, setSelectedFace] = useState<number | null>(null);

  // faceIndex(0~11) → 면 번호(0~5)로 변환 (boxGeometry는 각 면마다 2개의 삼각형)
  const getFaceNumber = (faceIndex: number) => Math.floor(faceIndex / 2);
  const handleFaceClick = (faceIndex: number) => {
    setSelectedFace(getFaceNumber(faceIndex));
    setModalOpen(true);
  };

  return (
    <div className="cube-container" style={{ position: "relative" }}>
      <Canvas
        shadows
        camera={{
          position: [0, 30, 60],
          fov: 50,
          rotation: [0, 0, Math.PI / 6],
        }}
        style={{ width: "100vw", height: "100vh", background: "#c3a8f5" }} // 배경색 변경 로직
        onContextMenu={(e) => e.preventDefault()}
      >
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <Physics gravity={[0, -30, 0]}>
          <Cube onFaceClick={handleFaceClick} />
          <Plane />
        </Physics>
        <OrbitControls enableZoom={false} />
      </Canvas>
      <div className="cube-hint-left"></div>
      <CubeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        content={
          selectedFace !== null && portfolioData[selectedFace] ? (
            <div style={{ width: "800px", height: "400px" }}>
              <h2>{portfolioData[selectedFace].title}</h2>
              {portfolioData[selectedFace].img && (
                <img
                  src={portfolioData[selectedFace].img}
                  alt={portfolioData[selectedFace].title}
                  style={{ width: "400px", borderRadius: 8, marginTop: 16 }}
                />
              )}
              {portfolioData[selectedFace].img2 && (
                <img
                  src={portfolioData[selectedFace].img2}
                  alt={portfolioData[selectedFace].title}
                  style={{ width: "400px", borderRadius: 8, marginTop: 16 }}
                />
              )}
              <p>{portfolioData[selectedFace].desc}</p>
              {portfolioData[selectedFace].link && (
                <a
                  href={portfolioData[selectedFace].link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-block",
                    marginTop: 16,
                    padding: "8px 20px",
                    background: "#61dafb",
                    color: "#111",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                >
                  자세히 보기
                </a>
              )}
            </div>
          ) : null
        }
      />
    </div>
  );
}

export default App1;
