import * as THREE from "three";
import "./App.css";
import { useEffect } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import fragmentShader from "./shaders/fragmentShader.glsl";
import vertexShader from "./shaders/vertexShader.glsl";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

function App() {
  useEffect(() => {
    const canvas = document.querySelector("canvas.webgl");
    const scene = new THREE.Scene();

    const sizes = {
      width: window.innerWidth,
      height: window.innerHeight,
    };

    const textureLoader = new THREE.TextureLoader();

    const perlinNoiseTexture = textureLoader.load(
      "/textures/noiseTexture.png"
    );
    perlinNoiseTexture.wrapS = THREE.RepeatWrapping
    perlinNoiseTexture.wrapT = THREE.RepeatWrapping

    const gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    gltfLoader.setDRACOLoader(dracoLoader);

    const smokeGeomtery = new THREE.PlaneGeometry(1, 1, 256, 1024);
    smokeGeomtery.scale(1.5, 6, 1.5);
    smokeGeomtery.translate(0, 3.4, 0);

    const smokeMaterial = new THREE.ShaderMaterial({
      fragmentShader,
      vertexShader,
      side: THREE.DoubleSide,
      depthWrite: false,
      // wireframe : true,
      transparent : true,
      uniforms: {
        uTime : new THREE.Uniform(0),
        uPerlinTexture: {
          value: perlinNoiseTexture,
        },
      },
    });

    gltfLoader.load('/models/bakedModel.glb', (gltf)=>{
      const mesh = gltf.scene
      mesh.scale.set(0.8, 0.8, 0.8)
      mesh.position.set(0, -1, 0)
      scene.add(mesh)
    })

    //? mehses
    const plane = new THREE.Mesh(smokeGeomtery, smokeMaterial);
    scene.add(plane);

    const light = new THREE.AmbientLight(0xffffff, 2);
    scene.add(light);

    //? camera
    const camera = new THREE.PerspectiveCamera(
      75,
      sizes.width / sizes.height,
      0.01,
      100
    );
    camera.position.z = 4;
    camera.position.y = 3;
    scene.add(camera);

    //? renderer
    const renderer = new THREE.WebGLRenderer({ canvas });
    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // Resize handler
    const onResize = () => {
      sizes.width = window.innerWidth;
      sizes.height = window.innerHeight;

      camera.aspect = sizes.width / sizes.height;
      camera.updateProjectionMatrix();

      renderer.setSize(sizes.width, sizes.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener("resize", onResize);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // smooth camera motion

    let animationId;
    const clock = new THREE.Clock();
    function tick() {
      renderer.render(scene, camera);
      smokeMaterial.uniforms.uTime.value = clock.getElapsedTime()
      animationId = requestAnimationFrame(tick);
    }
    tick();

    // cleanup on unmount
    return () => {
      // stop animation
      if (animationId) cancelAnimationFrame(animationId);

      // remove event listeners
      window.removeEventListener("resize", onResize);

      // dispose controls and GUI
      controls.dispose();

      // dispose renderer
      renderer.dispose();
    };
  }, []);

  return <canvas className="webgl"></canvas>;
}

export default App;
