import * as THREE from "three";

/**
 * Helper to construct realistic 3D procedural models when GLTF model is loading or offline/unreachable
 */
export function createProceduralModel(key: string): THREE.Group {
  const group = new THREE.Group();

  if (key === "office-chair" || key === "ergonomic-chair") {
    // Seat
    const seatGeom = new THREE.BoxGeometry(1.2, 0.15, 1.2);
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const seat = new THREE.Mesh(seatGeom, seatMat);
    seat.position.y = 0.8;
    group.add(seat);

    // Backrest
    const backGeom = new THREE.BoxGeometry(1.1, 1.2, 0.15);
    const back = new THREE.Mesh(backGeom, seatMat);
    back.position.set(0, 1.5, -0.5);
    group.add(back);

    // Stem
    const stemGeom = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 12);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.2 });
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.position.y = 0.4;
    group.add(stem);

    // Legs base
    const baseGeom = new THREE.BoxGeometry(1.4, 0.1, 0.15);
    const base1 = new THREE.Mesh(baseGeom, stemMat);
    base1.position.y = 0.05;
    const base2 = base1.clone();
    base2.rotation.y = Math.PI / 2;
    group.add(base1);
    group.add(base2);
  } else if (key === "desk-lamp") {
    // Base
    const baseGeom = new THREE.CylinderGeometry(0.4, 0.4, 0.08, 16);
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 });
    const base = new THREE.Mesh(baseGeom, metalMat);
    group.add(base);

    // Pole
    const poleGeom = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 12);
    const pole = new THREE.Mesh(poleGeom, metalMat);
    pole.position.set(0, 0.6, 0);
    group.add(pole);

    // Shade
    const shadeGeom = new THREE.ConeGeometry(0.35, 0.5, 16);
    const shade = new THREE.Mesh(shadeGeom, metalMat);
    shade.position.set(0.2, 1.2, 0);
    shade.rotation.z = -Math.PI / 6;
    group.add(shade);
  } else if (key === "gaming-laptop") {
    const baseGeom = new THREE.BoxGeometry(1.4, 0.08, 1.0);
    const lapMat = new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.5, roughness: 0.4 });
    const base = new THREE.Mesh(baseGeom, lapMat);
    base.position.y = 0.04;
    group.add(base);

    const screenGeom = new THREE.BoxGeometry(1.4, 0.9, 0.06);
    const screen = new THREE.Mesh(screenGeom, lapMat);
    screen.position.set(0, 0.49, -0.47);
    screen.rotation.x = Math.PI / 6;
    group.add(screen);
  } else if (key === "study-table" || key === "dining-table" || key === "portable-table") {
    // Table Top
    const topGeom = new THREE.BoxGeometry(2.2, 0.1, 1.4);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.7 });
    const top = new THREE.Mesh(topGeom, woodMat);
    top.position.y = 1.1;
    group.add(top);

    // Legs
    const legGeom = new THREE.CylinderGeometry(0.08, 0.08, 1.1, 12);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const legPositions = [
      [-1.0, -0.6],
      [1.0, -0.6],
      [-1.0, 0.6],
      [1.0, 0.6],
    ];
    legPositions.forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeom, legMat);
      leg.position.set(x, 0.55, z);
      group.add(leg);
    });
  } else if (key === "smart-tv") {
    // Screen frame
    const frameGeom = new THREE.BoxGeometry(2.4, 1.4, 0.1);
    const tvMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const frame = new THREE.Mesh(frameGeom, tvMat);
    group.add(frame);

    // Screen face
    const screenGeom = new THREE.BoxGeometry(2.3, 1.3, 0.02);
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.1 });
    const screen = new THREE.Mesh(screenGeom, screenMat);
    screen.position.z = 0.051;
    group.add(screen);
  } else if (key === "dove-poster" || key === "mars-poster" || key === "wall-picture") {
    // Frame
    const frameGeom = new THREE.BoxGeometry(1.2, 1.6, 0.08);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
    const frame = new THREE.Mesh(frameGeom, frameMat);
    group.add(frame);

    // Canvas
    const canvasGeom = new THREE.BoxGeometry(1.1, 1.5, 0.02);
    let color = 0x14b8a6;
    if (key === "mars-poster") color = 0xf97316;
    if (key === "wall-picture") color = 0xeab308;
    const canvasMat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
    const canvas = new THREE.Mesh(canvasGeom, canvasMat);
    canvas.position.z = 0.041;
    group.add(canvas);
  } else if (key === "wall-outlet") {
    const plateGeom = new THREE.BoxGeometry(0.4, 0.6, 0.04);
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.5 });
    const plate = new THREE.Mesh(plateGeom, plateMat);
    group.add(plate);

    const holeGeom = new THREE.BoxGeometry(0.06, 0.15, 0.02);
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x475569 });
    const hole1 = new THREE.Mesh(holeGeom, holeMat);
    hole1.position.set(-0.08, 0.12, 0.02);
    const hole2 = hole1.clone();
    hole2.position.x = 0.08;
    group.add(hole1);
    group.add(hole2);
  } else if (key === "refrigerator") {
    const bodyGeom = new THREE.BoxGeometry(1.4, 2.8, 1.4);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.y = 1.4;
    group.add(body);

    const lineGeom = new THREE.BoxGeometry(1.41, 0.02, 1.41);
    const lineMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
    const line = new THREE.Mesh(lineGeom, lineMat);
    line.position.y = 1.8;
    group.add(line);
  } else if (key === "modern-sofa") {
    const baseGeom = new THREE.BoxGeometry(2.4, 0.4, 1.4);
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.8 });
    const base = new THREE.Mesh(baseGeom, sofaMat);
    base.position.y = 0.3;
    group.add(base);

    const backGeom = new THREE.BoxGeometry(2.4, 0.9, 0.4);
    const back = new THREE.Mesh(backGeom, sofaMat);
    back.position.set(0, 0.85, -0.5);
    group.add(back);

    const armGeom = new THREE.BoxGeometry(0.4, 0.6, 1.4);
    const armL = new THREE.Mesh(armGeom, sofaMat);
    armL.position.set(-1.0, 0.6, 0);
    const armR = armL.clone();
    armR.position.x = 1.0;
    group.add(armL);
    group.add(armR);
  } else {
    // Fallback cube
    const geom = new THREE.BoxGeometry(1.0, 1.0, 1.0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x3b82f6 });
    const box = new THREE.Mesh(geom, mat);
    box.position.y = 0.5;
    group.add(box);
  }

  group.traverse((node) => {
    if ((node as any).isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });

  return group;
}
