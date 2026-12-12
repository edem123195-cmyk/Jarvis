/* Сфера ядра — как на главном экране Джарвиса: «Отключено» → касание → «На связи». */
(function () {
  "use strict";

  var DIALOG = [
    ["Включи фонарик", "Фонарик активирован."],
    ["Позвони маме и скажи, что я задержусь", "Звоню маме. Передам, что вы задерживаетесь."],
    ["Сколько я потратил на еду за неделю?", "4 870 ₽ — на 12% меньше, чем на прошлой неделе."],
    ["Напомни купить хлеб, когда буду у магазина", "Напомню, как только окажетесь рядом с магазином."],
    ["Включи режим «Дорога»", "Готово: читаю входящие вслух, звонки — на громкую."],
    ["Таймер на пять минут", "Таймер на 5 минут запущен."],
    ["Что у меня на экране?", "Прогноз погоды: завтра +3, без осадков."]
  ];

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function Core(root) {
    var canvas = root.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var stateEl = root.querySelector(".core-state");
    var subEl = root.querySelector(".core-sub");
    var dialogEl = document.querySelector(root.getAttribute("data-dialog") || "#none");
    var auto = root.hasAttribute("data-autowake");
    var small = window.innerWidth < 700;
    var N = root.hasAttribute("data-mini") ? 360 : (small ? 560 : 960);

    var pts = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(1 - y * y);
      var t = golden * i;
      pts.push({ x: Math.cos(t) * r, y: y, z: Math.sin(t) * r, ph: Math.random() * Math.PI * 2, j: 0.96 + Math.random() * 0.08 });
    }

    var W = 0, H = 0, dpr = 1;
    function resize() {
      var rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(rect.width * dpr));
      H = Math.max(1, Math.round(rect.height * dpr));
      canvas.width = W; canvas.height = H;
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);

    var on = false, touched = false;
    var energy = 0, energyV = 0;          // 0 — отключено, 1 — на связи (пружина с перелётом)
    var rotY = 0, rotX = -0.42, velY = reduce ? 0 : 0.0028, velX = 0;
    var startedAt = 0, visible = true, raf = 0, last = 0;
    var drag = null;

    function fmt(ms) {
      var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
      s = s % 60;
      return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    }

    function setOn(v) {
      on = v;
      root.classList.toggle("on", on);
      canvas.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) {
        startedAt = performance.now();
        energyV += reduce ? 0 : 0.09;
        if (reduce) energy = 1;
        stateEl.textContent = "На связи";
        subEl.textContent = "00:00:00";
        startDialog();
      } else {
        stateEl.textContent = "Отключено";
        subEl.textContent = "Коснитесь сферы, чтобы запустить";
        stopDialog();
      }
    }

    // ---------- диалог под сферой
    var dIdx = 0, dTimer = 0;
    function stopDialog() { clearTimeout(dTimer); if (dialogEl) dialogEl.innerHTML = ""; }
    function startDialog() {
      if (!dialogEl) return;
      stopDialog();
      dTimer = setTimeout(step, 700);
    }
    function bubble(text, who) {
      var b = document.createElement("div");
      b.className = "bubble " + who;
      b.textContent = text;
      dialogEl.appendChild(b);
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add("show"); }); });
    }
    function step() {
      if (!on) return;
      var pair = DIALOG[dIdx % DIALOG.length];
      dIdx++;
      dialogEl.innerHTML = "";
      bubble(pair[0], "me");
      dTimer = setTimeout(function () {
        if (!on) return;
        bubble(pair[1], "ai");
        energyV += reduce ? 0 : 0.025;   // сфера «отвечает» лёгким толчком
        dTimer = setTimeout(step, 3400);
      }, 1100);
    }

    // ---------- ввод: тап включает/выключает, перетаскивание крутит
    canvas.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.0016; velX = dy * 0.0012;
      rotY += dx * 0.006; rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.004));
      drag.x = e.clientX; drag.y = e.clientY;
    });
    function up() {
      if (!drag) return;
      var tap = drag.moved < 8;
      drag = null;
      if (tap) { touched = true; setOn(!on); }
      if (!reduce && Math.abs(velY) < 0.0028) velY = 0.0028 * (velY < 0 ? -1 : 1);
    }
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", function () { drag = null; });
    canvas.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); touched = true; setOn(!on); }
    });

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && visible && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    });

    function frame(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      var dt = last ? Math.min(48, now - last) / 16.67 : 1;
      last = now;

      // пружина энергии: цель 1 или 0, лёгкий перелёт при запуске
      var target = on ? 1 : 0;
      energyV += (target - energy) * 0.045 * dt;
      energyV *= Math.pow(0.86, dt);
      energy += energyV * dt;

      if (!drag) {
        rotY += velY * dt;
        rotX += velX * dt;
        velX *= Math.pow(0.94, dt);
        if (!reduce) {
          var base = on ? 0.0042 : 0.0022;
          velY += ((velY < 0 ? -base : base) - velY) * 0.02 * dt;
        }
      }
      if (on) subEl.textContent = fmt(now - startedAt);

      draw(now);
      raf = requestAnimationFrame(frame);
    }

    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H * 0.46;
      var e = Math.max(0, energy);
      var R = Math.min(W, H) * (0.27 + 0.13 * e);
      var sY = Math.sin(rotY), cY = Math.cos(rotY), sX = Math.sin(rotX), cX = Math.cos(rotX);

      // свечение ядра
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
      g.addColorStop(0, "rgba(46,230,230," + (0.05 + 0.2 * Math.min(1.2, e)) + ")");
      g.addColorStop(1, "rgba(46,230,230,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();

      var t = now * 0.001;
      var dot = Math.max(1, W / 420) * (small ? 1.25 : 1);
      var list = [];
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var x = p.x * cY + p.z * sY;
        var z = -p.x * sY + p.z * cY;
        var y = p.y * cX - z * sX;
        z = p.y * sX + z * cX;
        var wob = 1 + 0.018 * Math.sin(t * 1.6 + p.ph) * (0.4 + e);
        list.push([x * p.j * wob, y * p.j * wob, z, p.ph]);
      }
      list.sort(function (a, b) { return a[2] - b[2]; });
      for (var k = 0; k < list.length; k++) {
        var q = list[k];
        var depth = (q[2] + 1) / 2;
        var px = cx + q[0] * R, py = cy + q[1] * R;
        var size = dot * (0.55 + depth * 1.15) * (0.85 + 0.3 * e);
        var a = (0.12 + 0.75 * Math.pow(depth, 1.5)) * (0.45 + 0.55 * Math.min(1, e));
        var tw = 0.75 + 0.25 * Math.sin(t * 2.2 + q[3] * 3);
        var lr = Math.round(110 + (46 - 110) * Math.min(1, e) + 150 * depth * depth * Math.min(1, e) * 0.6);
        var lg = Math.round(150 + (230 - 150) * Math.min(1, e));
        var lb = Math.round(158 + (230 - 158) * Math.min(1, e));
        ctx.fillStyle = "rgba(" + lr + "," + lg + "," + lb + "," + (a * tw).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(px, py, size, 0, Math.PI * 2); ctx.fill();
      }
    }

    setOn(false);
    raf = requestAnimationFrame(frame);
    if (auto && !reduce) setTimeout(function () { if (!touched) setOn(true); }, 2600);
  }

  document.querySelectorAll("[data-core]").forEach(function (el) { try { Core(el); } catch (e) { } });
})();
