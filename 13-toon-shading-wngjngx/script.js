class Utils {
  static norm(value, min, max) {
    return (value - min) / (max - min);
  }
  static lerp(norm, min, max) {
    return (max - min) * norm + min;
  }
  static map(value, sourceMin, sourceMax, destMin, destMax) {
    return Utils.lerp(
    Utils.norm(value, sourceMin, sourceMax),
    destMin,
    destMax);

  }

  static clamp(value, min, max) {
    return Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
  }

  static distance(p0, p1) {
    var dx = p1.x - p0.x,
    dy = p1.y - p0.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  static distanceXY(x0, y0, x1, y1) {
    var dx = x1 - x0,
    dy = y1 - y0;
    return Math.sqrt(dx * dx + dy * dy);
  }

  static circleCollision(c0, c1) {
    return Utils.distance(c0, c1) <= c0.radius + c1.radius;
  }

  static circlePointCollision(x, y, circle) {
    return Utils.distanceXY(x, y, circle.x, circle.y) < circle.radius;
  }

  static pointInRect(x, y, rect) {
    return (
      Utils.inRange(x, rect.x, rect.x + rect.width) &&
      Utils.inRange(y, rect.y, rect.y + rect.height));

  }

  static inRange(value, min, max) {
    return value >= Math.min(min, max) && value <= Math.max(min, max);
  }

  static rangeIntersect(min0, max0, min1, max1) {
    return (
      Math.max(min0, max0) >= Math.min(min1, max1) &&
      Math.min(min0, max0) <= Math.max(min1, max1));

  }

  static rectIntersect(r0, r1) {
    return (
      Utils.rangeIntersect(r0.x, r0.x + r0.width, r1.x, r1.x + r1.width) &&
      Utils.rangeIntersect(r0.y, r0.y + r0.height, r1.y, r1.y + r1.height));

  }

  static degreesToRads(degrees) {
    return degrees / 180 * Math.PI;
  }

  static radsToDegrees(radians) {
    return radians * 180 / Math.PI;
  }

  static randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  static randomInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  static randomDist(min, max, iterations) {
    var total = 0;

    for (var i = 0; i < iterations; i += 1) {
      total += Utils.randomRange(min, max);
    }
    return total / iterations;
  }

  static randomColor(colors) {
    return colors[Math.floor(Math.random() * colors.length)];
  }

  static mod(x, y) {
    return x - y * Math.floor(x / y);
  }}


class stage {
  constructor() {
    this.renderParam = {
      clearColor: 0xfbd000,
      width: window.innerWidth,
      height: window.innerHeight };


    this.cameraParam = {
      fov: 45,
      near: 0.1,
      far: 100000,
      lookAt: new THREE.Vector3(0, 0, 0),
      x: 2000,
      y: 6000,
      z: 20000 };


    this.scene = null;
    this.sceneEdge = null;
    this.camera = null;
    this.renderer = null;
    this.geometry = null;
    this.material = null;
    this.mesh = null;
    this.isInitialized = false;

    this.orbitcontrols = null;
  }

  init() {
    this._setScene();
    this._setRender();
    this._setCamera();
    // this.scene.add(new THREE.GridHelper(5000, 100));
    // this.scene.add(new THREE.AxesHelper(500));
    this.orbitcontrols = new THREE.OrbitControls(
    this.camera,
    this.renderer.domElement);

    this.orbitcontrols.enableDamping = true;
    this.orbitcontrols.autoRotate = true;
    this.isInitialized = true;
  }

  _setScene() {
    this.scene = new THREE.Scene();
    this.sceneEdge = new THREE.Scene();
  }

  _setRender() {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
    this.renderer.setClearColor(new THREE.Color(this.renderParam.clearColor));
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.setSize(this.renderParam.width, this.renderParam.height);
    this.renderer.autoClear = false;
    const wrapper = document.querySelector("#webgl");
    wrapper.appendChild(this.renderer.domElement);
  }

  _setCamera() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    if (!this.isInitialized) {
      this.camera = new THREE.PerspectiveCamera(
      45,
      windowWidth / windowHeight,
      this.cameraParam.near,
      this.cameraParam.far);


      this.camera.position.set(
      this.cameraParam.x,
      this.cameraParam.y,
      this.cameraParam.z);

      this.camera.lookAt(this.cameraParam.lookAt);
    }

    this.camera.aspect = windowWidth / windowHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(windowWidth, windowHeight);
  }

  _render() {
    this.renderer.clear();
  }

  onResize() {
    this._setCamera();
  }

  onRaf() {
    this._render();
    this.orbitcontrols.update();
  }}


class Mesh {
  constructor(stage) {
    this.geometryParm = {
      radius: 200,
      tube: 110,
      radialSegments: 30,
      tubularSegment: 100 };


    this.materialParam = {
      useWireframe: false };


    this.stage = stage;

    this.meshArray = [];
    this.meshArrayEdge = [];

    this.windowWidth = 0;
    this.windowHeight = 0;

    this.windowWidthHalf = 0;
    this.windowHeightHalf = 0;
  }

  init() {
    this._setMesh();
    this._setGui();
    this._setWindowSize();
  }

  _setWindowSize() {
    this.windowWidth = window.innerWidth;
    this.windowHeight = window.innerHeight;

    this.uniforms.u_resolution.value.x = this.windowWidth;
    this.uniforms.u_resolution.value.y = this.windowHeight;

    this.windowWidthHalf = this.windowWidth * 0.5;
    this.windowHeightHalf = this.windowHeight * 0.5;
  }

  _setMesh() {
    const originalGeometry = new THREE.TorusBufferGeometry(
    this.geometryParm.radius,
    this.geometryParm.tube,
    this.geometryParm.radialSegments,
    this.geometryParm.tubularSegment);

    const geometry = new THREE.InstancedBufferGeometry();

    const vertice = originalGeometry.attributes.position.clone();
    geometry.setAttribute("position", vertice);

    const normal = originalGeometry.attributes.normal.clone();
    geometry.setAttribute("normals", normal);

    const uv = originalGeometry.attributes.uv.clone();
    geometry.setAttribute("uv", uv);

    const indices = originalGeometry.index.clone();
    geometry.setIndex(indices);

    this.objColorParam = {
      color_01: 0xf8759d,
      color_02: 0xfda64a,
      color_03: 0x8cc919,
      color_04: 0x00b88e };

    this.color = [
    this.objColorParam.color_01,
    this.objColorParam.color_02,
    this.objColorParam.color_03,
    this.objColorParam.color_04];

    this.u_ColorArray = [];
    const offsetPosition = [];
    const index = [];
    const objNum = 140;
    const range = 4000;

    for (let i = 0; i < objNum; i++) {
      const x = Math.random() * range - range / 2.0;
      const y = Math.random() * range - range / 2.0;
      const z = Math.random() * range - range / 2.0;
      offsetPosition.push(x, y, z);
      index.push(i);

      this.u_ColorArray.push(
      new THREE.Color(this.color[Utils.mod(i, this.color.length)]));

    }

    const offsetPositions = new THREE.InstancedBufferAttribute(
    new Float32Array(offsetPosition),
    3.0);

    const indexs = new THREE.InstancedBufferAttribute(
    new Float32Array(index),
    1.0);

    geometry.setAttribute("offsetPosition", offsetPositions);
    geometry.setAttribute("index", indexs);

    this.uniforms = {
      u_resolution: { type: "v3", value: new THREE.Vector2() },
      u_mouse: { type: "v2", value: new THREE.Vector2() },
      u_lightDirection: { type: "v3", value: new THREE.Vector3(0.4, 0.4, 0.4) },
      u_gradient: { type: "f,", value: 5.0 },
      u_inflate: { type: "f", value: 16.0 },
      u_time: { type: "f", value: 0.0 },
      u_isEdge: { type: "i", value: true },
      u_ColorArray: { type: "v3v", value: this.u_ColorArray } };


    const material = new THREE.RawShaderMaterial({
      vertexShader: document.querySelector("#js-vertex-shader").textContent,
      fragmentShader: document.querySelector("#js-fragment-shader").textContent,
      wireframe: this.materialParam.useWireframe,
      transparent: true,
      uniforms: this.uniforms,
      flatShading: true,
      side: THREE.DoubleSide });


    console.log(this.uniforms.u_ColorArray);

    this.mesh = new THREE.Mesh(geometry, material);
    this.meshEdge = new THREE.Mesh(geometry, material);
    this.stage.scene.add(this.mesh);
    this.stage.sceneEdge.add(this.meshEdge);
  }

  _render() {
    // カリング面を反転させる
    this.meshEdge.material.side = THREE.FrontSide;
    this.mesh.material.uniforms.u_isEdge.value = false;
    this.stage.renderer.render(this.stage.scene, this.stage.camera);

    //エッジライン
    this.meshEdge.material.side = THREE.BackSide;
    this.meshEdge.material.uniforms.u_isEdge.value = true;
    this.stage.renderer.render(this.stage.sceneEdge, this.stage.camera);

    this.uniforms.u_time.value += 0.003;
  }

  _setGui() {
    const parameter = {
      stageColor: this.stage.renderParam.clearColor,
      objColor_01: this.objColorParam.color_01,
      objColor_02: this.objColorParam.color_02,
      objColor_03: this.objColorParam.color_03,
      objColor_04: this.objColorParam.color_04 };

    const gui = new dat.GUI();
    gui.
    addColor(parameter, "stageColor").
    name("bg color").
    onChange(value => {
      const color = new THREE.Color(value);
      this.stage.renderer.setClearColor(color);
    });
    gui.
    addColor(parameter, "objColor_01").
    name("obj color 1").
    onChange(value => {
      this._colorChange(value, 0);
    });
    gui.
    addColor(parameter, "objColor_02").
    name("obj color 2").
    onChange(value => {
      this._colorChange(value, 1);
    });
    gui.
    addColor(parameter, "objColor_03").
    name("obj color 3").
    onChange(value => {
      this._colorChange(value, 2);
    });
    gui.
    addColor(parameter, "objColor_04").
    name("obj color 4").
    onChange(value => {
      this._colorChange(value, 3);
    });
  }

  _colorChange(value, index) {
    const color = new THREE.Color(value);
    this.mesh.material.uniforms.u_ColorArray.value[index] = color;
  }

  onResize() {
    this._setWindowSize();
  }

  onMouseMove(e) {
    this.uniforms.u_mouse.value.x = e.clientX;
    this.uniforms.u_mouse.value.y = e.clientY;
  }

  onRaf() {
    this._render();
  }}


(() => {
  const STAGE = new stage();
  STAGE.init();

  const mesh = new Mesh(STAGE);
  mesh.init();

  window.addEventListener("mousemove", e => {
    mesh.onMouseMove(e);
  });

  window.addEventListener("resize", () => {
    STAGE.onResize();
    mesh.onResize();
  });

  const _raf = () => {
    window.requestAnimationFrame(() => {
      STAGE.onRaf();
      mesh.onRaf();

      _raf();
    });
  };

  _raf();
})();
//# sourceURL=pen.js
