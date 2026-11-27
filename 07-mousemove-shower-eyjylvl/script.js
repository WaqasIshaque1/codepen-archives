class Utils {
  static norm(value, min, max) {
    return (value - min) / (max - min);
  }
  static lerp(norm, min, max) {
    return (max - min) * norm + min;
  }
  static map(value, sourceMin, sourceMax, destMin, destMax) {
    return Utils.lerp(Utils.norm(value, sourceMin, sourceMax), destMin, destMax);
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
    return Utils.inRange(x, rect.x, rect.x + rect.width) &&
    Utils.inRange(y, rect.y, rect.y + rect.height);
  }

  static inRange(value, min, max) {
    return value >= Math.min(min, max) && value <= Math.max(min, max);
  }

  static rangeIntersect(min0, max0, min1, max1) {
    return Math.max(min0, max0) >= Math.min(min1, max1) &&
    Math.min(min0, max0) <= Math.max(min1, max1);
  }

  static rectIntersect(r0, r1) {
    return Utils.rangeIntersect(r0.x, r0.x + r0.width, r1.x, r1.x + r1.width) &&
    Utils.rangeIntersect(r0.y, r0.y + r0.height, r1.y, r1.y + r1.height);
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
  }}


class Mouse {
  constructor() {
    this.mouse = {
      x: 0,
      y: 0 };

    this.dpr = window.devicePixelRatio || 1;
  }
  mousemove(e) {
    this.mouse.x = e.clientX * this.dpr;
    this.mouse.y = e.clientY * this.dpr;
  }}


class Particle {
  constructor(canvas, ctx, x, y, radius, color) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.color = color;
    this.x = x;
    this.y = y;
    this.vx = Utils.randomInt(-12, 12);
    this.vy = -3;
    this.friction = .8;
    this.grav = 1;
    this.maxLife = 80;
    this.life = 80;
    this.radius = radius;
    this.scale = this.life / this.maxLife * this.radius;
    this.type = Math.floor(Math.random() * 7);
    this.opacity = .6;
  }
  draw() {
    this.scale = this.life / this.maxLife * this.radius;
    this.ctx.beginPath();
    switch (this.type) {
      case 0:
        this.ctx.save();
        this.ctx.arc(this.x, this.y, this.scale, 0, Math.PI * 2, false);
        this.ctx.fillStyle = this.color;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.fill();
        this.ctx.restore();
        break;
      case 1:
        this.ctx.save();
        this.ctx.arc(this.x, this.y, this.scale, 0, Math.PI * 2, false);
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = 5;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.stroke();
        this.ctx.restore();
        break;
      case 2:
        this.trianglex = 48;
        this.triangley = 80;
        this.ctx.save();
        this.ctx.translate(-this.trianglex / 2, -this.triangley / 2);
        this.ctx.moveTo(this.x, this.y);
        this.ctx.lineTo(this.x - this.trianglex, this.y + this.triangley);
        this.ctx.lineTo(this.x + this.trianglex, this.y + this.triangley);
        this.ctx.lineTo(this.x, this.y);
        this.ctx.fillStyle = this.color;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.fill();
        this.ctx.restore();
        break;
      case 3:
        this.trianglex = 48;
        this.triangley = 80;
        this.ctx.save();
        this.ctx.translate(-this.trianglex / 2, -this.triangley / 2);
        this.ctx.moveTo(this.x, this.y);
        this.ctx.lineTo(this.x - this.trianglex, this.y + this.triangley);
        this.ctx.lineTo(this.x + this.trianglex, this.y + this.triangley);
        this.ctx.lineTo(this.x, this.y);
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = 5;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.stroke();
        this.ctx.restore();
        break;
      case 4:
        this.ctx.save();
        function drawStar(context, xCenter, yCenter, nPoints, outerRadius, innerRadius) {
          for (var ixVertex = 0; ixVertex <= 2 * nPoints; ++ixVertex) {
            var angle = ixVertex * Math.PI / nPoints - Math.PI / 2;
            var radius = ixVertex % 2 == 0 ? outerRadius : innerRadius;
            context.lineTo(xCenter + radius * Math.cos(angle), yCenter + radius * Math.sin(angle));
          }
        }
        drawStar(this.ctx, this.x, this.y, 5, 60, 25);
        this.ctx.fillStyle = this.color;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.fill();
        this.ctx.restore();
        break;
      case 5:
        this.rectx = 90;
        this.recty = 90;
        this.ctx.save();
        this.ctx.translate(-this.rectx / 2, -this.recty / 2);
        this.ctx.rect(this.x, this.y, this.rectx, this.recty);
        this.ctx.fillStyle = this.color;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.fill();
        this.ctx.restore();
        break;
      case 6:
        this.rectx = 90;
        this.recty = 90;
        this.ctx.save();
        this.ctx.translate(-this.rectx / 2, -this.recty / 2);
        this.ctx.rect(this.x, this.y, this.rectx, this.recty);
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = 5;
        this.ctx.shadowColor = this.color;
        this.ctx.shadowBlur = 30;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        this.ctx.globalAlpha = this.opacity;
        this.ctx.stroke();
        this.ctx.restore();
        break;}

    this.ctx.closePath();
  }
  update() {
    if (this.y + this.scale + this.vy > this.canvas.height && (this.type === 0 || this.type === 1)) {
      this.vy = -this.vy * this.friction;
      this.life += -20;
      this.shatter();
    } else
    if (!(this.type === 0 || this.type === 1) && this.y + this.scale + this.vy > this.canvas.height) {
      this.life = 0;
    } else
    {
      this.vy += this.grav;
    }
    this.x += this.vx;
    this.y += this.vy;
  }
  shatter() {}}


class MiniParticle extends Particle {
  constructor(canvas, ctx, x, y, radius, color) {
    super(canvas, ctx, x, y, radius, color);
    this.vx = Utils.randomInt(-5, 5);
    this.vy = Utils.randomInt(-15, 15);
    this.friction = .8;
    this.grav = .1;
    this.life = 100;
    this.opacity = 1;
    this.maxOpacity = 100;
  }
  draw() {
    this.scale = this.life / this.maxLife * this.radius;
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.arc(this.x, this.y, this.scale, 0, Math.PI * 2, false);
    this.ctx.shadowColor = this.color;
    this.ctx.shadowBlur = 30;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;
    this.ctx.fillStyle = this.color;
    this.ctx.globalAlpha = this.opacity;
    this.ctx.fill();
    this.ctx.closePath();
    this.ctx.restore();
  }
  update() {
    if (this.y + this.radius + this.vy > this.canvas.height) {
      this.vy = -this.vy * this.friction;
    } else
    {
      this.vy += this.grav;
    }
    this.x += this.vx;
    this.y += this.vy;

    this.life += -1;
    this.maxOpacity += -1;
    if (this.opacity >= 0) {
      this.opacity += -1 / this.maxOpacity;
    }
  }}


(() => {

  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const particlesArray = [];
  const miniParticlesArray = [];
  const colors = ['#D24136', '#EB8A3E', '#EBB582', '#785A46'];
  let width = window.innerWidth;
  let height = window.innerHeight;
  let stats = null;

  //リサイズ
  reseize();
  function reseize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.restore();
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
  }

  //リサイズイベント
  window.onresize = () => {
    reseize();
  };

  //stat.jsの処理
  initStats();
  function initStats() {
    stats = new Stats();
    stats.domElement.style.position = 'absolute';
    stats.domElement.style.left = '0px';
    stats.domElement.style.right = '0px';
    document.getElementById('stats').appendChild(stats.domElement);
    return stats;
  }

  //マウスイベント
  const cursor = new Mouse();
  cursor.mouse.x = canvas.width / 2;
  cursor.mouse.y = canvas.height / 2;
  window.addEventListener('mousemove', e => {
    cursor.mousemove(e);
    //パーティクルインスタンスの作成
    particlesArray.push(new Particle(canvas, ctx, cursor.mouse.x, cursor.mouse.y, 50, Utils.randomColor(colors)));
    particlesArray.forEach(elm => {
      elm.shatter = () => {
        for (let i = 0; i < 1; i++) {
          miniParticlesArray.push(new MiniParticle(canvas, ctx, elm.x, elm.y, 10, Utils.randomColor(colors)));
        }
      };
    });
  });

  // window.addEventListener('ontouchmove', (e) => {
  //     cursor.mousemove(e);
  //     //パーティクルインスタンスの作成
  //     particlesArray.push(new Particle(canvas, ctx, cursor.mouse.x, cursor.mouse.y, 50, Utils.randomColor(colors)));
  //     particlesArray.forEach((elm) => {
  //         elm.shatter = () => {
  //             for (let i = 0; i < 1; i++) {
  //                 miniParticlesArray.push(new MiniParticle(canvas, ctx, elm.x, elm.y, 10, Utils.randomColor(colors)));
  //             }
  //         }
  //     })
  // })

  // window.addEventListener('click', () => {

  // })

  //ウェーブインスタンスの作成
  // const wave = new Wave(canvas, ctx, .01, 76, .032);

  //再帰呼び出し
  render();
  function render() {
    stats.update();
    ctx.fillStyle = '#333333';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      let p = particlesArray[i];
      p.update();
      p.draw();
      if (p.life <= 0) {
        particlesArray.splice(i, 1);
        i += -1;
      }
    }
    for (let i = 0; i < miniParticlesArray.length; i++) {
      let minip = miniParticlesArray[i];
      minip.update();
      minip.draw();
      if (minip.life <= 0) {
        miniParticlesArray.splice(i, 1);
        i += -1;
      }
    }
    // wave.draw();
    requestAnimationFrame(render);
  }
})();
//# sourceURL=pen.js
