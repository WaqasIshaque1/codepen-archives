class Utility {
  // パスを引数にリソースを取得して値を返すメソッド
  static loadResource(srcPath) {
    return new Promise((resolve, reject) => {
      fetch(srcPath).
      then(res => {
        return res.text();
      }).
      then(text => {
        // 成功
        resolve(text);
      }).
      catch(err => {
        // 失敗
        reject(err);
      });
    });
  }

  // lerpの計算結果を返す。
  // lerpはstartとendを線形補間（Linear Interpolatep）すること。結果はstartからendへイージングを伴う動きを作りたいときに使う。
  static lerp(start, end, multiplier) {
    return (1 - multiplier) * start + multiplier * end;
  }

  // 引数のhtmlエレメントのオフセット値を返す
  static offset($target) {
    const rect = $target.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft =
    window.pageXOffset || document.documentElement.scrollLeft;

    return {
      top: rect.top + scrollTop,
      left: rect.left + scrollLeft };

  }}


class GlElements {
  constructor(targetName) {
    this.targetName = targetName || ".js-scroll-el";
    this.optionList = [];
  }

  /**
   * 初期化メソッド
   */
  init() {
    this._initOptionList();
  }

  /**
   * 初期化時のセットメソッド
   */
  _initOptionList() {
    // 対象の要素を取得
    const $targetAll = document.querySelectorAll(this.targetName);

    // 要素のもつ情報を配列に代入
    for (let i = 0; i < $targetAll.length; i++) {
      this.optionList[i] = {};
      this.optionList[i].$target = $targetAll[i];
      this.optionList[i].width = $targetAll[i].getBoundingClientRect().width;
      this.optionList[i].height = $targetAll[i].getBoundingClientRect().height;
      this.optionList[i].color = getComputedStyle(
      $targetAll[i]).
      getPropertyValue("background-color");
      this.optionList[i].img = getComputedStyle($targetAll[i]).getPropertyValue(
      "background-image");

      this.optionList[i].img = this.optionList[i].img.
      replace(/^url\(["']?/, "").
      replace(/["']?\)$/, "");
      this.optionList[i].offset = Utility.offset($targetAll[i]);

      this.optionList[i].$target.style.opacity = 0;
    }
  }

  /**
   * 初期化時、リサイズ時のセットメソッド
   */
  _setOptionList() {
    this.optionList.forEach(item => {
      item.width = item.$target.getBoundingClientRect().width;
      item.height = item.$target.getBoundingClientRect().height;
      item.offset = Utility.offset(item.$target);
    });
  }

  /**
   * リサイズの度に呼び出すメソッド
   */
  onResize() {
    this._setOptionList();
  }}


class Stage {
  constructor() {
    this.renderParam = {
      clearColor: 0xffffff,
      width: window.innerWidth,
      height: window.innerHeight };

    this.cameraParam = {
      fov: 45,
      near: 0.1,
      far: 100,
      lookAt: new THREE.Vector3(0, 0, 0),
      x: 0,
      y: 0,
      z: 10 };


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
    if (!this.isInitialized) {
      this.camera = new THREE.PerspectiveCamera(
      0,
      0,
      this.cameraParam.near,
      this.cameraParam.far);


      this.camera.position.set(
      this.cameraParam.x,
      this.cameraParam.y,
      this.cameraParam.z);

      this.camera.lookAt(this.cameraParam.lookAt);
    }

    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    this.camera.aspect = windowWidth / windowHeight;

    // ちょうどスクリーンいっぱいになる視野角を計算する
    this.camera.fov =
    THREE.MathUtils.radToDeg(
    Math.atan(
    windowWidth / this.camera.aspect / (2 * this.camera.position.z))) *

    2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(windowWidth, windowHeight);
  }

  _render() {
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    this._setCamera();
  }

  onRaf() {
    this._render();
  }}


class Mesh {
  constructor(stage, elementOption) {
    // スクリーンサイズに下記のサイズを乗算したサイズがスクリーンに描画されるMeshのサイズとなる
    this.meshWindowSizeRatio = { x: 1.0, y: 1.0 };

    // ジオメトリー生成用のパラメータ
    this.geometryParm = {
      width: 1.0, // ジオメトリ生成後、リサイズによるmeshのサイズ変更を見越して、1で固定、サイズの変更はmeshのscaleプロパティを変更して行う
      height: 1.0, // ジオメトリ生成後、リサイズによるmeshのサイズ変更を見越して、1で固定、サイズの変更はmeshのscaleプロパティを変更して行う
      widthSegments: 32.0, // 板ポリゴン内のセルの数（X軸）
      heightSegments: 32.0 // 板ポリゴン内のセルの数（Y軸）
    };

    // マテリアル生成用のパラメータ
    this.materialParam = {
      useWireframe: false };


    this.path =
    "./assets/images/noise.webp";

    // マテリアル（シェーダの中）で使用するユニフォーム変数
    this.uniforms = {
      u_time: { type: "f", value: 0.0 },
      u_angle: { type: "f", value: 0.0 },
      u_mouse: { type: "v2", value: { x: 0, y: 0 } },
      u_diffmouse: { type: "v2", value: { x: 0, y: 0 } },
      u_diffscroll: { type: "f", value: 0 },
      u_texture: {
        type: "t",
        value: new THREE.TextureLoader().load(elementOption.img) },

      u_noise_texture: {
        type: "t",
        value: new THREE.TextureLoader().load(this.path) },

      u_meshsize: {
        type: "v2",
        value: { x: elementOption.width, y: elementOption.height } },

      u_texturesize: { type: "v2", value: { x: 1024, y: 512 } },
      u_scale_inner: { type: "f", value: 0.0 },
      u_scale_outer: { type: "f", value: 0.0 } };


    this.stage = stage;

    this.mesh = null; // mesh

    // スクリーンサイズ
    this.windowWidth = 0;
    this.windowHeight = 0;

    // スクリーンサイズの半分
    this.windowWidthHalf = 0;
    this.windowHeightHalf = 0;

    // メッシュサイズの半分（今回は、たまたまスクリーンサイズと同じなので同様の値になる）
    this.meshWidthHalf = 0;
    this.meshHeightHalf = 0;

    this.elementOption = elementOption;
  }

  init() {
    this._setWindowSize();
    this._setMesh();
    this._setMeshScale();
    // this._setPostEffect();
    this._setGui();
  }

  _setWindowSize() {
    // スクリーンサイズ
    this.windowWidth = window.innerWidth;
    this.windowHeight = window.innerHeight;

    // スクリーンサイズの半分
    this.windowWidthHalf = this.windowWidth * 0.5;
    this.windowHeightHalf = this.windowHeight * 0.5;
  }

  _setMesh() {
    // ジオメトリーを生成
    const geometry = new THREE.PlaneBufferGeometry(
    this.geometryParm.width,
    this.geometryParm.height,
    this.geometryParm.widthSegments,
    this.geometryParm.heightSegments);


    // マテリアルを生成
    const material = new THREE.RawShaderMaterial({
      vertexShader: document.querySelector("#js-vertex-shader").textContent,
      fragmentShader: document.querySelector("#js-fragment-shader").textContent,
      wireframe: this.materialParam.useWireframe,
      transparent: true,
      uniforms: this.uniforms });


    this.mesh = new THREE.Mesh(geometry, material);

    this.stage.scene.add(this.mesh);
  }

  //     _setPostEffect() {
  //         this.effectUniforms = {
  //             tDiffuse: { value: null },
  //             u_grayscale: { type: "f", value: 0.0 },
  //             u_diffmouse: { type: "v2", value: { x: 0, y: 0 } },
  //         };

  //         this.composer = new EffectComposer(this.stage.renderer);
  //         this.composer.addPass(new RenderPass(this.stage.scene, this.stage.camera));

  //         this.customPass = new ShaderPass({
  //             vertexShader: effectVertexShader,
  //             fragmentShader: effectFragmentShader,
  //             uniforms: this.effectUniforms,
  //         });

  //         this.customPass.renderToScreen = true;
  //         this.composer.addPass(this.customPass);
  //     }

  _setMeshScale() {
    this.mesh.scale.x = this.elementOption.width;
    this.mesh.scale.y = this.elementOption.height;

    this.uniforms.u_meshsize.value.x = this.mesh.scale.x;
    this.uniforms.u_meshsize.value.y = this.mesh.scale.y;

    this.meshWidthHalf = this.mesh.scale.x * 0.5;
    this.meshHeightHalf = this.mesh.scale.y * 0.5;
  }

  _setMeshPosition(scrollTop) {
    // ポジションを計算して、three.jsのobject3d classがもつpositionプロパティでメッシュの座標を変更する
    this.mesh.position.y =
    this.windowHeightHalf -
    this.meshHeightHalf -
    this.elementOption.offset.top +
    scrollTop;
    this.mesh.position.x =
    -this.windowWidthHalf +
    this.meshWidthHalf +
    this.elementOption.offset.left;
  }

  _setGui() {
    // const parameter = {
    //     angle: this.uniforms.u_angle.value,
    // };
    // const gui = new dat.GUI();
    // gui.add(parameter, 'angle', 0.0, 10.0, 0.1).name('angle').onChange((value) => {
    //     this.uniforms.u_angle.value = value;
    // });
  }

  onResize() {
    this._setWindowSize(); // windowのサイズをセット
    this._setMeshScale(); // meshのサイズをセット
  }

  onMouseEnter() {
    // gsap.to( this.customPass.material.uniforms.u_grayscale,{
    //     duration: 1.0,
    //     value: 1.0,
    //     ease: "cubic.out"
    // } );

    gsap.to(this.uniforms.u_scale_inner, {
      duration: 0.5,
      ease: "cubic.out",
      value: 1 });


    gsap.to(this.uniforms.u_scale_outer, {
      duration: 0.5,
      value: 1,
      ease: "cubic.out" });

  }

  onMouseLeave() {
    // gsap.to( this.customPass.material.uniforms.u_grayscale,{
    //     duration: 1.0,
    //     value: 0.0,
    //     ease: "cubic.out"
    // } );

    gsap.to(this.uniforms.u_scale_inner, {
      duration: 0.5,
      ease: "cubic.inOut",
      value: 0 });


    gsap.to(this.uniforms.u_scale_outer, {
      duration: 0.5,
      ease: "cubic.inOut",
      value: 0 });

  }

  _render() {
    this.uniforms.u_time.value += 0.005;
    // this.composer.render();
  }

  onRaf(scrollTop, scrollTopDiff) {
    if (this.mesh) {
      this._setMeshPosition(scrollTop);
    }
    this.uniforms.u_diffscroll.value = scrollTopDiff;
    this._render();
  }}


class MomentumScroll {
  constructor(selector) {
    this.container = document.querySelector(selector);
    this.scrollY = 0;
    this.translateY = 0;
    this.speed = 0.1;
    this.rafId = null;
    this.isActive = false;

    this.scrollHandler = this.scroll.bind(this);
    this.resizeHandler = this.resize.bind(this);

    this.run();
  }

  run() {
    if (this.isActive) {
      return;
    }

    this.isActive = true;

    this.on();
    this.setStyles();
  }

  destroy() {
    if (!this.isActive) {
      return;
    }

    this.isActive = false;

    this.off();
    this.clearStyles();

    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }

    this.rafId = null;
  }

  resize() {
    document.body.style.height = `${this.container.clientHeight}px`;
  }

  scroll() {
    this.scrollY = window.scrollY || window.pageYOffset;

    if (!this.rafId) {
      this.container.style.willChange = "transform";
      this.rafId = requestAnimationFrame(() => this.render());
    }
  }

  on() {
    this.resize();
    this.scroll();
    window.addEventListener("scroll", this.scrollHandler, { passive: true });
    window.addEventListener("resize", this.resizeHandler);
    window.addEventListener("load", this.resizeHandler);
  }

  off() {
    window.removeEventListener("scroll", this.scrollHandler);
    window.removeEventListener("resize", this.resizeHandler);
    window.removeEventListener("load", this.resizeHandler);
  }

  setStyles() {
    this.container.style.position = "fixed";
    this.container.style.width = "100%";
    this.container.style.top = 0;
    this.container.style.left = 0;
  }

  clearStyles() {
    document.body.style.height = "";
    this.container.style.position = "";
    this.container.style.width = "";
    this.container.style.top = "";
    this.container.style.left = "";
    this.container.style.transform = "";
    this.container.style.willChange = "";
  }

  render() {
    const nextY =
    this.translateY + (this.scrollY - this.translateY) * this.speed;
    const isNear = Math.abs(this.scrollY - nextY) <= 0.1;

    this.translateY = isNear ? this.scrollY : nextY;

    const roundedY = Math.round(this.translateY * 100) / 100;

    this.container.style.transform = `translate3d(0, -${roundedY}px, 0)`;

    if (isNear) {
      this.rafId = null;
      this.container.style.willChange = "";
    } else {
      this.rafId = requestAnimationFrame(() => this.render());
    }
  }}


(() => {
  let scrollTop = 0;
  let scrollTopPrev = 0;
  let scrollTopDiff = 0;

  window.addEventListener("load", () => {
    new MomentumScroll("#container");
  });

  const stage = new Stage();
  stage.init();

  const meshArray = [];

  const glElements = new GlElements();
  glElements.init();

  glElements.optionList.forEach((item, i) => {
    meshArray[i] = new Mesh(stage, item);
    meshArray[i].init();
  });

  for (let i = 0; i < glElements.optionList.length; i++) {
    glElements.optionList[i].$target.addEventListener("mouseenter", () => {
      meshArray[i].onMouseEnter();
    });
  }

  for (let i = 0; i < glElements.optionList.length; i++) {
    glElements.optionList[i].$target.addEventListener("mouseleave", () => {
      meshArray[i].onMouseLeave();
    });
  }

  window.addEventListener("resize", () => {
    stage.onResize();
    glElements.onResize();
    for (let i = 0; i < glElements.optionList.length; i++) {
      meshArray[i].onResize();
    }
  });

  const _raf = () => {
    window.requestAnimationFrame(() => {
      stage.onRaf();

      scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
      scrollTopDiff = Utility.lerp(
      scrollTopDiff,
      scrollTop - scrollTopPrev,
      0.1);


      for (let i = 0; i < glElements.optionList.length; i++) {
        meshArray[i].onRaf(scrollTop, scrollTopDiff);
      }

      scrollTopPrev = scrollTop;

      _raf();
    });
  };

  _raf();
})();
//# sourceURL=pen.js
