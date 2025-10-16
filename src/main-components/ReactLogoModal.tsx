import React, { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import "./ReactLogoModal.css";

// GLB 파일 경로 상수
const REACT_LOGO_PATH = `${process.env.PUBLIC_URL}/images/react_logo.glb`;

// 작은 3D React 로고 컴포넌트
const MiniReactLogo: React.FC = () => {
  const { scene } = useGLTF(REACT_LOGO_PATH);
  const meshRef = useRef<any>(null);

  // scene을 복제해서 사용 (원본 보호)
  const clonedScene = useMemo(() => {
    if (scene) {
      return scene.clone();
    }
    return null;
  }, [scene]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  if (!clonedScene) return null;

  return (
    <primitive
      ref={meshRef}
      object={clonedScene}
      scale={[0.8, 0.8, 0.8]}
      position={[0, 0, 0]}
      rotation={[0, 2, 0]}
    />
  );
};

// Skills 컨텐츠 컴포넌트
const SkillsContent: React.FC = () => (
  <div className="modal-info">
    <h3>⚛️ React 개발자 김무진</h3>
    <p>
      이 포트폴리오는 React, Three.js, React Three Fiber로 제작되었습니다.
      <br />
      3D 인터랙션과 모던 UI/UX를 직접 설계·구현했습니다.
      <br />
      최신 웹 기술과 창의적 아이디어를 담았습니다.
    </p>

    <div className="tech-stack">
      <h4>🛠️ 기술 스택</h4>

      <div className="tech-category">
        <h5>📚 라이브러리 (Library)</h5>
        <ul>
          <li>
            <strong>React</strong> - UI 라이브러리
          </li>
          <li>
            <strong>Redux</strong> - 상태 관리 라이브러리
          </li>
          <li>
            <strong>Axios</strong> - HTTP 통신 라이브러리
          </li>
          <li>
            <strong>MUI (Material-UI)</strong> - 리액트 UI 컴포넌트 라이브러리
          </li>
          <li>
            <strong>styled-components</strong> - CSS-in-JS 라이브러리
          </li>
          <li>
            <strong>Framer Motion</strong> - 애니메이션 라이브러리
          </li>
          <li>
            <strong>Three.js</strong> - 3D 그래픽 라이브러리
          </li>
          <li>
            <strong>React Router</strong> - 라우팅 라이브러리
          </li>
        </ul>
      </div>

      <div className="tech-category">
        <h5>🔧 도구 (Tool)</h5>
        <ul>
          <li>
            <strong>NPM</strong> - 패키지 매니저
          </li>
          <li>
            <strong>Tailwind CSS</strong> - 유틸리티 기반 CSS 프레임워크
          </li>
        </ul>
      </div>

      <div className="tech-category">
        <h5>🌐 플랫폼 (Platform)</h5>
        <ul>
          <li>
            <strong>GitHub</strong> - 버전 관리 및 협업 플랫폼
          </li>
          <li>
            <strong>Figma</strong> - UI/UX 디자인 협업 플랫폼
          </li>
        </ul>
      </div>

      <div className="tech-category">
        <h5>💻 언어 (Language)</h5>
        <ul>
          <li>
            <strong>HTML</strong> - 마크업 언어
          </li>
          <li>
            <strong>CSS</strong> - 스타일링 언어
          </li>
          <li>
            <strong>JavaScript</strong> - 프로그래밍 언어
          </li>
          <li>
            <strong>TypeScript</strong> - 자바스크립트에 타입을 추가한
            프로그래밍 언어
          </li>
        </ul>
      </div>
    </div>

    <div className="features">
      <h4>✨ 주요 기능 & 프로젝트 경험</h4>

      <div className="feature-category">
        <h5>🎨 프론트엔드 개발</h5>
        <ul>
          <li>React Hooks를 활용한 모던 컴포넌트 설계</li>
          <li>TypeScript로 타입 안전한 개발 환경 구축</li>
          <li>Redux를 통한 복잡한 상태 관리</li>
          <li>반응형 웹 디자인 및 모바일 최적화</li>
          <li>CSS-in-JS 및 Styled Components 활용</li>
          <li>Tailwind CSS를 통한 유틸리티 기반 스타일링</li>
        </ul>
      </div>

      <div className="feature-category">
        <h5>🎬 인터랙션 & 애니메이션</h5>
        <ul>
          <li>Three.js를 활용한 3D 그래픽 구현</li>
          <li>GLSL Shaders를 통한 커스텀 시각 효과</li>
          <li>Framer Motion으로 부드러운 페이지 전환</li>
          <li>실시간 파티클 시스템 및 물리 효과</li>
          <li>마우스 인터랙션 기반 동적 애니메이션</li>
          <li>글래스모피즘 및 네오모피즘 UI 디자인</li>
        </ul>
      </div>

      <div className="feature-category">
        <h5>🔧 개발 도구 & 최적화</h5>
        <ul>
          <li>GitHub을 통한 버전 관리 및 협업</li>
          <li>Figma 기반 디자인 시스템 구축</li>
          <li>웹팩 번들링 최적화 및 성능 튜닝</li>
          <li>브라우저 호환성 및 크로스 플랫폼 대응</li>
          <li>NPM 패키지 관리 및 의존성 최적화</li>
          <li>ESLint 및 Prettier를 통한 코드 품질 관리</li>
        </ul>
      </div>

      <div className="feature-category">
        <h5>🌐 웹 기술 & API</h5>
        <ul>
          <li>RESTful API 설계 및 Axios 통신</li>
          <li>React Router를 통한 SPA 라우팅</li>
          <li>로컬 스토리지 및 세션 관리</li>
          <li>웹 표준 준수 및 시맨틱 HTML</li>
          <li>웹 접근성(a11y) 고려한 사용자 친화적 UI</li>
        </ul>
      </div>
    </div>
  </div>
);

// About Me 컨텐츠 컴포넌트
const AboutContent: React.FC = () => (
  <div className="modal-info">
    <h3>안녕하세요, FE 개발자 김무진입니다!</h3>
    <p>게으르고 혁신적인 웹 경험을 만드는 프론트엔드 개발자 김무진입니다.</p>

    <div className="about-section">
      <h4>🎯 개발 철학</h4>
      <p style={{ fontSize: "1.14rem" }}>
        사람들은 항상 말합니다. 게으르면 안 된다고 게으르면 뒤쳐진다고 저는
        다르게 생각합니다. 세상은 게으른 사람들이 바꾸는 것이라고 빌 게이츠는
        말했습니다. 게으른 사람들은 항상 더 쉬운 방법을 찾고 더 효율적인 방법을
        찾기 때문에 결국 세상을 바꾸는 혁신을 만들어낸다고 생각합니다.
      </p>

      <h4>📚 학습 & 성장</h4>
      <ul>
        <li>끊임없는 기술 탐구와 최신 트렌드 학습</li>
        <li>Three.js와 WebGL을 활용한 3D 웹 개발</li>
        <li>사용자 경험(UX) 중심의 인터페이스 설계</li>
        <li>성능 최적화와 웹 표준 준수</li>
        <li>MUI를 활용한 시스템 디자인</li>
      </ul>

      <h4>🎨 관심 분야</h4>
      <ul>
        <li>시스템 디자인 개발</li>
        <li>프론트엔드 개발</li>
        <li>UI/UX 디자인 분석</li>
        <li>3D 웹 인터랙션</li>
      </ul>

      <h4>💡 목표</h4>
      <p style={{ fontSize: "1.2rem" }}>
        기술적 전문성과 창의적 아이디어를 바탕으로 사용자에게 감동을 주는 웹
        애플리케이션을 개발하는 것이 목표입니다.
      </p>
    </div>
  </div>
);

interface ReactLogoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ReactLogoModal: React.FC<ReactLogoModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<"skills" | "about">("skills");

  if (!isOpen) return null;

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackgroundClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <div className="modal-header">
          <div className="mini-logo-container">
            <Canvas camera={{ position: [0, 0, 6] }}>
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 10, 5]} intensity={1} />
              <MiniReactLogo />
            </Canvas>
          </div>
          <div className="tab-navigation">
            <button
              style={{ fontSize: "1.2rem" }}
              className={`tab-button ${activeTab === "about" ? "active" : ""}`}
              onClick={() => setActiveTab("about")}
            >
              About Me
            </button>
            <button
              style={{ fontSize: "1.2rem" }}
              className={`tab-button ${activeTab === "skills" ? "active" : ""}`}
              onClick={() => setActiveTab("skills")}
            >
              My Skills
            </button>
          </div>
        </div>

        <div className="modal-body">
          {activeTab === "skills" ? <SkillsContent /> : <AboutContent />}
        </div>
      </div>
    </div>
  );
};

export default ReactLogoModal;
