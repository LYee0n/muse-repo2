// ---- 米菈多圖層擬 Live2D（旅店主畫面）----
(function(){
  const imgEl = document.getElementById("heroineImg");
  if (!imgEl) return;
  const cv = document.createElement("canvas");
  cv.width = 380; cv.height = 470; cv.id = "miraLive2d";
  cv.style.cssText = "height:460px;max-width:100%;cursor:pointer";
  imgEl.style.display = "none";
  imgEl.parentNode.insertBefore(cv, imgEl);
  const ctx = cv.getContext("2d");
  const TEX = { normal:"assets/heroine_mira_full.png", closed:"assets/mira_expr_closed.png",
    smile:"assets/mira_expr_smile.png", headL:"assets/mira_head_l.png", headR:"assets/mira_head_r.png",
    nobangs:"assets/mira_nobangs.png", bangs:"assets/mira_bangs.png",
    attack:"assets/mira_attack.png", ult:"assets/mira_ult.png", victory:"assets/mira_victory.png" };
  const tex = {};
  Object.entries(TEX).forEach(([k,v]) => { const i = new Image(); i.src = v; tex[k] = i; });
  let pose = "normal", mouse = {x:0,y:0}, bounce = 0, bounceV = 0;
  let nextBlink = 2.2, blinkUntil = 0, smileUntil = 0;
  // 攔截既有程式的立繪切換（攻擊／大招／勝利）
  new MutationObserver(() => {
    const s = imgEl.getAttribute("src") || "";
    pose = s.includes("mira_ult") ? "ult" : s.includes("mira_attack") ? "attack"
         : s.includes("mira_victory") ? "victory" : "normal";
    if (pose !== "normal") bounceV = -5;
  }).observe(imgEl, { attributes:true, attributeFilter:["src"] });
  cv.addEventListener("mousemove", e => { const r = cv.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width - .5) * 2;
    mouse.y = ((e.clientY - r.top) / r.height - .5) * 2; });
  cv.addEventListener("click", () => { bounceV = -7; smileUntil = performance.now()/1000 + 1.6; });
  const COLS = 16, ROWS = 24, RX = 35, RY = 6, RW = 310, RH = 452;
  function vertex(cx, cy, t, extra) {
    const fx = cx / COLS, fy = cy / ROWS;
    let x = RX + fx * RW, y = RY + fy * RH;
    const side = Math.abs(fx - .5) * 2;
    const chest = Math.exp(-Math.pow((fy - .30) / .13, 2));
    y -= Math.sin(t * 1.6) * 2.2 * chest;
    x += (fx - .5) * Math.sin(t * 1.6) * 3 * chest;
    y += Math.sin(t * 1.6) * 1.2;
    const hair = Math.max(0, 1 - fy / .5) * (.35 + .65 * side);
    x += Math.sin(t * 1.15 + fy * 7) * 4.5 * hair;
    const skirt = Math.exp(-Math.pow((fy - .68) / .16, 2)) * (.3 + .7 * side);
    x += Math.sin(t * .95 + 2 + fy * 5) * 3.5 * skirt;
    const head = Math.max(0, 1 - fy / .34);
    x += mouse.x * 10 * head * head;
    y += mouse.y * 6 * head * head;
    if (extra) { const w = Math.max(0, 1 - fy / .3); x += extra * w * w; }
    if (bounce !== 0) { const w = Math.max(0, 1 - fy / .8);
      y += bounce * 12 * w; x += (fx - .5) * bounce * 7 * w; }
    return [x, y];
  }
  function tri(im, p0, p1, p2, u0, v0, u1, v1, u2, v2) {
    const den = (u1-u0)*(v2-v0) - (u2-u0)*(v1-v0); if (!den) return;
    const a = ((p1[0]-p0[0])*(v2-v0) - (p2[0]-p0[0])*(v1-v0)) / den;
    const b = ((p2[0]-p0[0])*(u1-u0) - (p1[0]-p0[0])*(u2-u0)) / den;
    const c = ((p1[1]-p0[1])*(v2-v0) - (p2[1]-p0[1])*(v1-v0)) / den;
    const d = ((p2[1]-p0[1])*(u1-u0) - (p1[1]-p0[1])*(u2-u0)) / den;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(p0[0],p0[1]); ctx.lineTo(p1[0],p1[1]); ctx.lineTo(p2[0],p2[1]);
    ctx.closePath(); ctx.clip();
    ctx.setTransform(a,c,b,d, p0[0]-a*u0-b*v0, p0[1]-c*u0-d*v0);
    ctx.drawImage(im, 0, 0);
    ctx.restore();
  }
  function drawMesh(im, t, extra) {
    if (!im || !im.complete || !im.naturalWidth) return;
    const pts = [];
    for (let cy = 0; cy <= ROWS; cy++) { pts.push([]);
      for (let cx = 0; cx <= COLS; cx++) pts[cy].push(vertex(cx, cy, t, extra)); }
    const iw = im.naturalWidth, ih = im.naturalHeight;
    for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
      const u0=cx/COLS*iw, u1=(cx+1)/COLS*iw, v0=cy/ROWS*ih, v1=(cy+1)/ROWS*ih;
      tri(im, pts[cy][cx], pts[cy][cx+1], pts[cy+1][cx], u0,v0,u1,v0,u0,v1);
      tri(im, pts[cy][cx+1], pts[cy+1][cx+1], pts[cy+1][cx], u1,v0,u1,v1,u0,v1);
    }
    ctx.setTransform(1,0,0,1,0,0);
  }
  function frame(now) {
    const t = now / 1000;
    bounceV += (-bounce * 90 - bounceV * 7) * .016;
    bounce += bounceV * .016;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0, 0, 380, 470);
    if (t > nextBlink) { blinkUntil = t + .13; nextBlink = t + 2.4 + Math.random() * 2.2; }
    let want = pose;
    if (pose === "normal") {
      if (t < blinkUntil) want = "closed";
      else if (t < smileUntil) want = "smile";
      else if (mouse.x < -.5) want = "headL";
      else if (mouse.x > .5) want = "headR";
      else want = "nobangs";
    }
    drawMesh(tex[want], t, 0);
    if (want === "nobangs")
      drawMesh(tex.bangs, t, Math.sin(t * 1.7) * 5 + mouse.x * 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
