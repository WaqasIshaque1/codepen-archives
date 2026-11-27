class Stage {
  constructor() {
    this.renderParam = {
      clearColor: 0xff0000,
      width: window.innerWidth,
      height: window.innerHeight };

    this.cameraParam = {
      fov: 45,
      near: 0.1,
      far: 100,
      lookAt: new THREE.Vector3(0, 0, 0),
      x: 0,
      y: 0,
      z: 30 };


    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.geometry = null;
    this.material = null;
    this.mesh = null;
    this.isInitialized = false;
  }

  init() {
    this._setScene();
    this._setRender();
    this._setCamera();
    this.isInitialized = true;
  }

  _setScene() {
    this.scene = new THREE.Scene();
    // this.scene.add(new THREE.GridHelper(1000, 100));
    // this.scene.add(new THREE.AxesHelper(100));
  }

  _setRender() {
    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setClearColor(new THREE.Color(this.renderParam.clearColor));
    this.renderer.setSize(this.renderParam.width, this.renderParam.height);
    const wrapper = document.querySelector("#webgl");
    wrapper.appendChild(this.renderer.domElement);
  }

  _setCamera() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    if (!this.isInitialized) {
      this.camera = new THREE.PerspectiveCamera(
      this.cameraParam.fov,
      windowWidth / windowHeight,
      this.cameraParam.near,
      this.cameraParam.far);


      this.camera.position.set(
      this.cameraParam.x,
      this.cameraParam.y,
      this.cameraParam.z);

      this.camera.lookAt(this.cameraParam.lookAt);

      this.orbitcontrols = new THREE.OrbitControls(
      this.camera,
      this.renderer.domElement);

      this.orbitcontrols.enableDamping = true;
    }

    this.camera.aspect = windowWidth / windowHeight;

    this.camera.fov = this.cameraParam.fov;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(windowWidth, windowHeight);
  }

  _render() {
    this.renderer.render(this.scene, this.camera);
    this.orbitcontrols.update();
  }

  onResize() {
    this._setCamera();
  }

  onRaf() {
    this._render();
  }}


class Mesh {
  constructor(stage) {
    // ジオメトリー生成用のパラメータ
    this.geometryParm = {};

    // マテリアル生成用のパラメータ
    this.materialParam = {
      useWireframe: false };


    // マテリアル（シェーダの中）で使用するユニフォーム変数
    this.uniforms = {
      u_mouse: { type: "v2", value: [0.0, 0.0] },
      u_time: { type: "f", value: 0.0 },
      u_resolution: {
        type: "v2",
        value: [window.innerWidth, window.innerHeight] } };



    this.stage = stage;

    this.mesh = null; // mesh

    // スクリーンサイズ
    this.windowWidth = 0;
    this.windowHeight = 0;

    // スクリーンサイズの半分
    this.windowWidthHalf = 0;
    this.windowHeightHalf = 0;

    this.composer = null;
    this.customPass = null;
  }

  init() {
    this._setMesh(); // meshの生成
    this._setPostEffect();
    this._setGui();
  }

  _setMesh() {
    // ジオメトリーを生成
    const vertexCount = 100;
    const vertexRadius = 4.0;
    const vertexWidth = 4.0;
    const position = [];
    const planePosition = [];
    const color = [];

    for (let i = 0; i < vertexCount; i++) {
      const iRatio = i / vertexCount * Math.PI * 2.0;
      const px = i / vertexCount * vertexWidth - (vertexWidth - 2.0);
      const sx = Math.sin(iRatio);
      const sz = Math.cos(iRatio);
      for (let j = 0; j < vertexCount; j++) {
        const jRatio = j / vertexCount * Math.PI;
        const py = j / vertexCount * vertexWidth - (vertexWidth - 2.0);
        const radius = Math.sin(-jRatio);
        const sy = Math.cos(jRatio);
        planePosition.push(px, py, 0);
        position.push(
        sx * radius * vertexRadius,
        -sy * vertexRadius,
        sz * radius * vertexRadius);

        color.push(i / vertexCount, j / vertexCount, 0.5, 1.0);
      }
    }

    const planePositions = new THREE.BufferAttribute(
    new Float32Array(planePosition),
    3);

    const positions = new THREE.BufferAttribute(new Float32Array(position), 3);
    const colors = new THREE.BufferAttribute(new Float32Array(color), 4);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("planePosition", planePositions);
    geometry.setAttribute("position", positions);
    geometry.setAttribute("color", colors);

    // マテリアルを生成
    const material = new THREE.RawShaderMaterial({
      vertexShader: document.querySelector("#js-vertex-shader").textContent,
      fragmentShader: document.querySelector("#js-fragment-shader").textContent,
      wireframe: this.materialParam.useWireframe,
      transparent: true,
      uniforms: this.uniforms });


    this.mesh = new THREE.Points(geometry, material);

    this.stage.scene.add(this.mesh);
  }

  _setPostEffect() {
    this.effectUniforms = {
      tDiffuse: { value: null },
      u_time: { type: "f", value: 0.0 },
      u_noiseTypeOne: { type: "b", value: true },
      u_noiseStrength: { type: "f", value: 1.0 },
      u_saturation: { type: "f", value: 1.0 },
      u_vignette: { type: "f", value: 1.8 },
      u_vignette: { type: "f", value: 1.8 },
      u_sinWave: { type: "f", value: 475.0 },
      u_sinWaveStrength: { type: "f", value: 0.85 },
      u_glitchThreshold: { type: "f", value: 0.50 },
      u_glitchStrength: { type: "f", value: 0.50 },
      color: { value: new THREE.Color(0x88CCFF) } };


    this.composer = new THREE.EffectComposer(this.stage.renderer);
    this.composer.addPass(
    new THREE.RenderPass(this.stage.scene, this.stage.camera));


    this.customPass = new THREE.ShaderPass({
      uniforms: this.effectUniforms,
      vertexShader: document.querySelector("#js-effect-vertex-shader").
      textContent,
      fragmentShader: document.querySelector("#js-effect-fragment-shader").
      textContent });


    this.customPass.renderToScreen = true;
    this.composer.addPass(this.customPass);
  }

  _setGui() {
    const parameter = {
      stageColor: this.stage.renderParam.clearColor,
      noiseStrength: this.customPass.material.uniforms.u_noiseStrength.value,
      saturation: this.customPass.material.uniforms.u_saturation.value,
      vignette: this.customPass.material.uniforms.u_vignette.value,
      noiseTypeOne: this.customPass.material.uniforms.u_noiseTypeOne.value,
      sinWave: this.customPass.material.uniforms.u_sinWave.value,
      sinWaveStrength: this.customPass.material.uniforms.u_sinWaveStrength.value,
      glitchThreshold: this.customPass.material.uniforms.u_glitchThreshold.value,
      glitchStrength: this.customPass.material.uniforms.u_glitchStrength.value };

    const gui = new dat.GUI();
    gui.addColor(parameter, 'stageColor').name('bg color').onChange(value => {
      const color = new THREE.Color(value);
      this.stage.renderer.setClearColor(color);
    });
    gui.add(parameter, 'noiseStrength', 0.0, 2.0, 0.01).name('noise strength').onChange(value => {
      this.customPass.material.uniforms.u_noiseStrength.value = value;
    });
    gui.add(parameter, 'saturation', 0.0, 1.0, 0.01).name('saturation').onChange(value => {
      this.customPass.material.uniforms.u_saturation.value = value;
    });
    gui.add(parameter, 'vignette', 0.0, 2.0, 0.01).name('vignette').onChange(value => {
      this.customPass.material.uniforms.u_vignette.value = value;
    });
    gui.add(parameter, 'sinWave', 0.0, 1000.0, 1).name('sinWave').onChange(value => {
      this.customPass.material.uniforms.u_sinWave.value = value;
    });
    gui.add(parameter, 'sinWaveStrength', 0.0, 1.0, 0.01).name('sinWaveStrength').onChange(value => {
      this.customPass.material.uniforms.u_sinWaveStrength.value = value;
    });
    gui.add(parameter, 'sinWaveStrength', 0.0, 1.0, 0.01).name('sinWaveStrength').onChange(value => {
      this.customPass.material.uniforms.u_sinWaveStrength.value = value;
    });
    gui.add(parameter, 'glitchThreshold', 0.0, 1.0, 0.01).name('glitchThreshold').onChange(value => {
      this.customPass.material.uniforms.u_glitchThreshold.value = value;
    });
    gui.add(parameter, 'glitchStrength', 0.0, 1.0, 0.01).name('glitchStrength').onChange(value => {
      this.customPass.material.uniforms.u_glitchStrength.value = value;
    });
    gui.add(parameter, 'noiseTypeOne').name('noiseTypeOne').onChange(value => {
      this.customPass.material.uniforms.u_noiseTypeOne.value = value;
    });
  }

  _render() {
    this.uniforms.u_time.value += 0.05;
    this.customPass.uniforms.u_time.value += 0.05;
    this.composer.render();
  }

  onMouseMove(e) {
    // this.uniforms.u_mouse.value.x = e.clientX;
    // this.uniforms.u_mouse.value.y = e.clientY;
  }

  onRaf() {
    this._render();
  }}


(() => {
  const stage = new Stage();
  stage.init();

  const mesh = new Mesh(stage);
  mesh.init();

  window.addEventListener("mousemove", e => {
    mesh.onMouseMove(e);
  });

  window.addEventListener("resize", () => {
    stage.onResize();
    // mesh.onResize();
  });

  const _raf = () => {
    window.requestAnimationFrame(() => {
      stage.onRaf();
      mesh.onRaf();

      _raf();
    });
  };

  _raf();
})();
//# sourceURL=pen.js
