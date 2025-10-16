import React from "react";
import "./CSS/header.css";
import { Link, useLocation } from "react-router-dom";
import { Canvas } from "react-three-fiber";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, OrbitControls } from "@react-three/drei";

const Header = () => {
  const location = useLocation();
  const isProjectPage = location.pathname.startsWith("/App1");
  const isContactPage = location.pathname === "/Contact";

  function Logo3D() {
    const { scene } = useGLTF("/images/logo.glb");
    const ref = useRef<any>(null);

    // 매 프레임마다 y축으로 회전
    useFrame(() => {
      if (ref.current) {
        ref.current.rotation.y += 0.01; // 숫자를 키우면 더 빠르게 회전
      }
    });

    return <primitive ref={ref} object={scene} scale={2} />;
  }

  return (
    <header
      className={`header${isProjectPage ? " project-mode" : ""}${
        isContactPage ? " contact-mode" : ""
      }`}
    >
      <h1>
        <Link
          to="/"
          style={{ display: "inline-block", width: "auto", height: 96 }}
          aria-label="홈으로 이동"
        >
          <Canvas
            camera={{ position: [0, 0, 3], fov: 50 }}
            style={{
              width: 200,
              height: 96,
              background: "transparent",
              position: "absolute",
              top: -25,
            }}
          >
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 5, 5]} />
            <Logo3D />
            <OrbitControls enableZoom={false} />
          </Canvas>
        </Link>
      </h1>
      <ul className="nav-right">
        <li>
          <span>01.</span> ABOUT ME
        </li>
        <li>
          <span>02.</span> SKILLS
        </li>
        <li>
          <span>03.</span>{" "}
          <Link
            to="/App1"
            style={{ color: isContactPage ? "black" : "inherit" }}
          >
            PROJECTS
          </Link>
        </li>
        <li>
          <span>04.</span>{" "}
          <Link
            to="/Contact"
            style={{ color: isContactPage ? "black" : "inherit" }}
          >
            CONTACT
          </Link>
        </li>
      </ul>
    </header>
  );
};

export default Header;
