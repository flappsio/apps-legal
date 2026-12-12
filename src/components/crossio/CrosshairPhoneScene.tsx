import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Box3, BufferAttribute, Group, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader, Vector3, MathUtils, VideoTexture } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type Props = {
  pointer: MutableRefObject<{ x: number; y: number }>;
  onReady: () => void;
  active: boolean;
  video: HTMLVideoElement | null;
};

function Phone({ pointer, onReady, video }: Pick<Props, "pointer" | "onReady" | "video">) {
  const { scene } = useLoader(GLTFLoader, "/assets/models/crossio-s24.glb");
  const screenshot = useLoader(TextureLoader, "/assets/images/crossio-s24-screen.webp");
  const pivot = useRef<Group>(null);
  const time = useRef(0);
  const model = useMemo(() => {
    const phone = scene.clone(true);
    phone.updateMatrixWorld(true);

    const bounds = new Box3().setFromObject(phone);
    const center = bounds.getCenter(new Vector3());
    const scale = 2 / bounds.getSize(new Vector3()).y;
    const texture = screenshot.clone();
    texture.colorSpace = SRGBColorSpace;
    texture.flipY = false;
    texture.needsUpdate = true;

    const screenMaterial = new MeshBasicMaterial({ map: texture, toneMapped: false });
    const screenGeometries = [];
    for (const object of phone.getObjectsByProperty("isMesh", true)) {
      const mesh = object as Mesh;
      if (Array.isArray(mesh.material) || mesh.material.name !== "Screen") continue;

      const display = new Box3().setFromObject(mesh);
      const size = display.getSize(new Vector3());
      const geometry = mesh.geometry.clone();
      const positions = geometry.getAttribute("position");
      const uv = new Float32Array(positions.count * 2);
      const point = new Vector3();
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
        uv[i * 2] = (point.x - display.min.x) / size.x;
        uv[i * 2 + 1] = (display.max.y - point.y) / size.y;
      }
      geometry.setAttribute("uv", new BufferAttribute(uv, 2));
      mesh.geometry = geometry;
      mesh.material = screenMaterial;
      screenGeometries.push(geometry);
    }

    const group = new Group();
    phone.position.sub(center);
    group.add(phone);
    group.scale.setScalar(scale);
    return { group, texture, screenMaterial, screenGeometries };
  }, [scene, screenshot]);

  useEffect(() => {
    onReady();
    return () => {
      model.screenGeometries.forEach((geometry) => geometry.dispose());
      model.screenMaterial.dispose();
      model.texture.dispose();
    };
  }, [model, onReady]);

  useEffect(() => {
    if (!video) return;
    const texture = new VideoTexture(video);
    texture.flipY = false;
    texture.colorSpace = SRGBColorSpace;
    model.screenMaterial.map = texture;
    model.screenMaterial.needsUpdate = true;
    return () => {
      model.screenMaterial.map = model.texture;
      model.screenMaterial.needsUpdate = true;
      texture.dispose();
    };
  }, [model, video]);

  useFrame((_, delta) => {
    if (!pivot.current) return;
    time.current += Math.min(delta, 0.05);
    const phase = time.current;
    const { x, y } = pointer.current;
    const phone = pivot.current;
    phone.rotation.x = MathUtils.damp(phone.rotation.x, video ? 0 : -0.06 + y * 0.17, 6, delta);
    phone.rotation.y = MathUtils.damp(phone.rotation.y, video ? 0 : -0.22 + x * 0.33 + Math.sin(phase * 0.85) * 0.07, 6, delta);
    phone.rotation.z = MathUtils.damp(phone.rotation.z, video ? 0 : -0.1, 6, delta);
    phone.position.y = MathUtils.damp(phone.position.y, video ? 0 : Math.sin(phase * 1.15) * 0.035, 6, delta);
  });

  return (
    <group ref={pivot} rotation={[-0.06, -0.22, -0.1]}>
      <primitive object={model.group} dispose={null} />
    </group>
  );
}

export default function CrosshairPhoneScene({ pointer, onReady, active, video }: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.6], fov: 29 }}
      frameloop={active ? "always" : "demand"}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <hemisphereLight args={[0xffffff, 0x4c5161, 2.1]} />
      <directionalLight position={[-3, 4, 5]} intensity={2.4} />
      <directionalLight position={[4, 0, 2]} intensity={1.4} />
      <Phone pointer={pointer} onReady={onReady} video={video} />
    </Canvas>
  );
}
