import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, OrbitControls } from "@react-three/drei";

const MyElement3D = (props) => {
  const ref = useRef();
  const { scene } = useGLTF("/images/react_logo.glb"); // public/images/react_logo.glb 경로

  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y += 0.003;
      ref.current.rotation.x += 0.003;
      ref.current.rotation.z += 0.003; // 회전 효과
    }
  });

  return (
    <>
      <directionalLight position={[1, 1, 1]} intensity={1} />

      <primitive ref={ref} object={scene} {...props} />
      <OrbitControls />
    </>
  );
};

export default MyElement3D;
