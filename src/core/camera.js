/**
 * camera.js — 相机与轨道控制器
 *
 * 交互：鼠标左键拖拽旋转、滚轮缩放、右键平移
 * 碰撞限制：相机高度始终不低于地面高度 + 余量（沿地形高度函数采样），避免穿入地面
 * 初始机位：斜向全景，可同时看到木屋与小河
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createCamera(renderer, opt = {}) {
  const terrainHeight = opt.terrainHeight || (() => 0);

  const camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / window.innerHeight,
    0.1,
    700,
  );

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.panSpeed = 0.6;
  controls.minDistance = 8;
  controls.maxDistance = 130;
  controls.maxPolarAngle = 1.46;      // 不允许转到地平线以下
  controls.enablePan = true;
  controls.screenSpacePanning = false;

  /** 初始机位：斜向全景 */
  const HOME = {
    position: new THREE.Vector3(19.5, 12.5, 24.5),
    target: new THREE.Vector3(-0.5, 2.2, -1.0),
  };

  function applyHome() {
    camera.position.copy(HOME.position);
    controls.target.copy(HOME.target);
    controls.update();
  }
  applyHome();

  const _v = new THREE.Vector3();

  function update() {
    controls.update();

    // —— 地面碰撞：把相机抬到地面之上 ——
    const gh = terrainHeight(camera.position.x, camera.position.z);
    const minY = gh + 1.6;
    if (camera.position.y < minY) camera.position.y = minY;

    // 目标点也限制在地形上方，避免镜头贴地
    _v.copy(controls.target);
    _v.y = Math.max(_v.y, terrainHeight(_v.x, _v.z) + 1.0);
    controls.target.copy(_v);
  }

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);

  return { camera, controls, update, resize, home: applyHome, HOME };
}
