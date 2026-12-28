"use client";

import * as THREE from "three";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Canvas,
  useFrame,
} from "@react-three/fiber";

import {
  Environment,
  Lightformer,
  useGLTF,
  useTexture,
} from "@react-three/drei";

import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier";

const GLTF_PATH = "/assets/cards.glb";
const TEXTURE_PATH = "/assets/new.jpeg";

useGLTF.preload(GLTF_PATH);
useTexture.preload(TEXTURE_PATH);

export default function BandCard({ onReady, onFailure }: { onReady: () => void; onFailure: () => void }) {
  const canvasElement = useRef<HTMLCanvasElement | null>(null);
  const canvasFailure = useCallback(() => {
    // Context creation is asynchronous inside R3F; the outer card can recover
    // independently even when the browser reports an unavailable/lost context.
    queueMicrotask(onFailure);
  }, [onFailure]);
  const attachCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasElement.current?.removeEventListener("webglcontextcreationerror", canvasFailure);
    canvasElement.current?.removeEventListener("webglcontextlost", canvasFailure);
    canvasElement.current = canvas;
    canvas?.addEventListener("webglcontextcreationerror", canvasFailure);
    canvas?.addEventListener("webglcontextlost", canvasFailure);
  }, [canvasFailure]);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();

    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener(
        "resize",
        checkMobile
      );
    };
  }, []);

  return (
    <div
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: "none" }}
    >
      <Suspense fallback={null}>
        <Canvas
          ref={attachCanvas}
          gl={{
            alpha: true,
            antialias: true,
          }}
          dpr={[1, 2]}
          camera={{
            position: isMobile
              ? [0, 0, 10]
              : [0, 0, 13],
            fov: 25,
          }}
          style={{
            background: "transparent",
            width: "100%",
            height: "100%",
            pointerEvents: "auto",
            touchAction: "none",
          }}
        >
          <ambientLight intensity={1.5} />

          <Physics
            interpolate
            gravity={[0, -25, 0]}
            timeStep={1 / 60}
          >
            <Band isMobile={isMobile} onReady={onReady} />
          </Physics>

          <Environment blur={0.75}>
            <Lightformer
              intensity={2}
              color="white"
              position={[0, -1, 5]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />

            <Lightformer
              intensity={3}
              color="white"
              position={[-1, -1, 1]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />

            <Lightformer
              intensity={3}
              color="white"
              position={[1, 1, 1]}
              rotation={[0, 0, Math.PI / 3]}
              scale={[100, 0.1, 1]}
            />

            <Lightformer
              intensity={10}
              color="white"
              position={[-10, 0, 14]}
              rotation={[
                0,
                Math.PI / 2,
                Math.PI / 3,
              ]}
              scale={[100, 10, 1]}
            />
          </Environment>
        </Canvas>
      </Suspense>
    </div>
  );
}

const STRAP_SEGMENTS = 32;

function createStrapGeometry() {
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array((STRAP_SEGMENTS + 1) * 6), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  const uv = new Float32Array((STRAP_SEGMENTS + 1) * 4);
  const indices: number[] = [];
  for (let i = 0; i <= STRAP_SEGMENTS; i++) {
    const u = 4 * (1 - i / STRAP_SEGMENTS);
    uv.set([u, 0, u, 1], i * 4);
    if (i < STRAP_SEGMENTS) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  geometry.setAttribute("position", positions);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  return geometry;
}

function updateStrapGeometry(geometry: THREE.BufferGeometry, points: THREE.Vector3[], width: number) {
  const positions = geometry.getAttribute("position");
  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    const previous = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - previous.x;
    const dy = next.y - previous.y;
    const length = Math.hypot(dx, dy);
    const x = length > 0.0001 ? -dy / length * width / 2 : width / 2;
    const y = length > 0.0001 ? dx / length * width / 2 : 0;
    positions.setXYZ(i * 2, point.x + x, point.y + y, point.z);
    positions.setXYZ(i * 2 + 1, point.x - x, point.y - y, point.z);
  }
  positions.needsUpdate = true;
}

function Band({
  isMobile,
  onReady,
  maxSpeed = 50,
  minSpeed = 10,
}: {
  isMobile: boolean;
  onReady: () => void;
  maxSpeed?: number;
  minSpeed?: number;
}) {
  const strap = useMemo(createStrapGeometry, []);
  const strapEdge = useMemo(createStrapGeometry, []);
  useEffect(() => () => { strap.dispose(); strapEdge.dispose(); }, [strap, strapEdge]);

  const fixed = useRef<any>(null);
  const j1 = useRef<any>(null);
  const j2 = useRef<any>(null);
  const j3 = useRef<any>(null);

  const card = useRef<any>(null);

  const vec = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const rot = new THREE.Vector3();
  const dir = new THREE.Vector3();

  const segmentProps: any = {
    type: "dynamic",
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  };

  const gltf = useGLTF(GLTF_PATH) as any;

  const nodes = gltf?.nodes || {};
  const materials = gltf?.materials || {};

  const texture = useTexture(TEXTURE_PATH);

  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ])
  );

  const [dragged, drag] = useState<THREE.Vector3 | null>(null);
  const sceneReady = useRef(false);

  const [hovered, hover] =
    useState(false);

  const canDrag = true;

  useRopeJoint(
    fixed,
    j1,
    [[0, 0, 0], [0, 0, 0], 1] as any
  );

  useRopeJoint(
    j1,
    j2,
    [[0, 0, 0], [0, 0, 0], 1] as any
  );

  useRopeJoint(
    j2,
    j3,
    [[0, 0, 0], [0, 0, 0], 1] as any
  );

  useSphericalJoint(
    j3,
    card,
    [[0, 0, 0], [0, 1.45, 0]] as any
  );

  useEffect(() => {
    if (hovered && canDrag) {
      document.body.style.cursor =
        dragged ? "grabbing" : "grab";

      return () => {
        document.body.style.cursor = "auto";
      };
    }
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (
      dragged !== null &&
      card.current &&
      canDrag
    ) {
      vec
        .set(
          state.pointer.x,
          state.pointer.y,
          0.5
        )
        .unproject(state.camera);

      dir
        .copy(vec)
        .sub(state.camera.position)
        .normalize();

      vec.add(
        dir.multiplyScalar(
          state.camera.position.length()
        )
      );

      [
        card,
        j1,
        j2,
        j3,
        fixed,
      ].forEach((r) =>
        r.current?.wakeUp()
      );

      const newX = vec.x - dragged.x;

      let newY = vec.y - dragged.y;

      const newZ = 0;

      if (isMobile) {
        vec.multiplyScalar(0.92);
      }

      const limit = isMobile
        ? -0.05
        : -0.2;

      if (state.pointer.y < limit) {
        newY =
          card.current.translation().y;
      }

      card.current.setNextKinematicTranslation(
        {
          x: newX,
          y: newY,
          z: newZ,
        }
      );
    }

    if (
      fixed.current &&
      j1.current &&
      j2.current &&
      j3.current &&
      card.current
    ) {
      [j1, j2].forEach((ref) => {
        if (!ref.current.lerped) {
          ref.current.lerped =
            new THREE.Vector3().copy(
              ref.current.translation()
            );
        }

        const d = Math.max(
          0.1,
          Math.min(
            1,
            ref.current.lerped.distanceTo(
              ref.current.translation()
            )
          )
        );

        ref.current.lerped.lerp(
          ref.current.translation(),
          Math.min(1, Math.max(0, delta *
          (minSpeed +
            d *
            (maxSpeed - minSpeed))))
        );
      });

      curve.points[0].copy(
        j3.current.translation()
      );

      curve.points[1].copy(
        j2.current.lerped
      );

      curve.points[2].copy(
        j1.current.lerped
      );

      curve.points[3].copy(
        fixed.current.translation()
      );

      const points = curve.getPoints(STRAP_SEGMENTS);
      const width = isMobile ? 0.18 : 0.20;
      updateStrapGeometry(strapEdge, points, width + 0.025);
      updateStrapGeometry(strap, points, width);
      if (!sceneReady.current) {
        sceneReady.current = true;
        onReady();
      }

      ang.copy(card.current.angvel());

      rot.copy(card.current.rotation());

      card.current.setAngvel({
        x: ang.x,
        y: ang.y - rot.y * 0.25,
        z: ang.z,
      });
    }
  });

  curve.curveType = "chordal";

  return (
    <>
      <group
        position={
          isMobile
            ? [0, 4, 0]
            : [3, 4, 0]
        }
      >
        <RigidBody
          ref={fixed}
          {...segmentProps}
          type="fixed"
        />

        <RigidBody
          position={[0.5, 0, 0]}
          ref={j1}
          {...segmentProps}
        >
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[1, 0, 0]}
          ref={j2}
          {...segmentProps}
        >
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[1.5, 0, 0]}
          ref={j3}
          {...segmentProps}
        >
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={
            dragged
              ? "kinematicPosition"
              : "dynamic"
          }
        >
          <CuboidCollider
            args={[0.8, 1.125, 0.01]}
          />

          <group
            scale={
              isMobile ? 1.7 : 2.25
            }
            position={isMobile ? [0, -0.64, -0.05] : [0, -1.2, -0.05]}
            onPointerOver={() =>
              canDrag && hover(true)
            }
            onPointerOut={() =>
              canDrag && hover(false)
            }
            onPointerUp={(e: any) => {
              if (!canDrag) return;

              e.stopPropagation();

              if (e.target.hasPointerCapture?.(e.pointerId)) {
                e.target.releasePointerCapture(e.pointerId);
              }
              drag(null);
            }}
            onPointerCancel={() => drag(null)}
            onLostPointerCapture={() => drag(null)}
            onPointerDown={(e: any) => {
              if (!canDrag) return;

              e.target.setPointerCapture(
                e.pointerId
              );

              drag(
                new THREE.Vector3()
                  .copy(e.point)
                  .sub(
                    vec.copy(
                      card.current.translation()
                    )
                  )
              );
            }}
          >
            {nodes?.card?.geometry && (
              <mesh
                geometry={
                  nodes.card.geometry
                }
              >
                <meshPhysicalMaterial
                  map={materials.base?.map}
                  roughness={0.35}
                  metalness={0.1}
                  clearcoat={1}
                  clearcoatRoughness={0.15}
                />
              </mesh>
            )}

            {nodes?.clip?.geometry && (
              <mesh
                geometry={
                  nodes.clip.geometry
                }
                material={materials.metal}
              />
            )}

            {nodes?.clamp?.geometry && (
              <mesh
                geometry={
                  nodes.clamp.geometry
                }
                material={materials.metal}
              />
            )}
          </group>
        </RigidBody>
      </group>

      {/* Use an ordinary dynamic Three.js ribbon. Unlike the previous line
          shader, this clearly shows the actual branded rope on dark backgrounds. */}
      <mesh geometry={strapEdge} frustumCulled={false} renderOrder={1}>
        <meshBasicMaterial color="#88898d" side={THREE.DoubleSide} depthTest={false} depthWrite={false} />
      </mesh>
      <mesh geometry={strap} frustumCulled={false} renderOrder={2}>
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} depthTest={false} depthWrite={false} />
      </mesh>
    </>
  );
}