// import React, { useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import MyElement3D from "./MyElement3D";
import "./CSS/main.css";
// import * as THREE from "three";
// import { GLTFLoader } from "three/examples/jsm/Addons.js";
// import { OrbitControls } from "@react-three/drei";

const Main = () => {
  return (
    <>
      <Canvas style={{ display: "none" }}>
        <MyElement3D />
      </Canvas>
    </>
  );
};

export default Main;
