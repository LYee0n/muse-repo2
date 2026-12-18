// ---- 臉部圖層（座標為原圖 0~1 比例）----
const FACE = {
  eyeL: {x:.508, y:.115, w:.043, h:.022},
  eyeR: {x:.436, y:.125, w:.041, h:.022},
  mouth:{x:.481, y:.155, w:.041, h:.018},
  cheekL:{x:.526, y:.142}, cheekR:{x:.438, y:.151}
};
const SKIN = "#fbdbb7";
let expr = "normal", talk = false, nextBlink = 2.2;
function headOff(t) {
  let dx = 0, dy = 0;
  if (opt.mouse) { dx += mouse.x * 15; dy += mouse.y * 9; }
  if (opt.breath) dy += Math.sin(t * 1.6) * 1.6;
  if (bounce !== 0) dy += bounce * 16 * .85;
  return [dx, dy];
}
function P(fx, fy, t) { const [dx, dy] = headOff(t);
  return [RX + fx * RW + dx, RY + fy * RH + dy]; }
function drawFace(t) {
  let lid = 0;
  if (t > nextBlink) { const ph = (t - nextBlink) / .22;
    if (ph >= 1) { nextBlink = t + 2.4 + Math.random() * 2.2; }
    else lid = Math.sin(ph * Math.PI); }
  const winkL = expr === "wink" ? 1 : 0;
  [ [FACE.eyeR, lid], [FACE.eyeL, Math.max(lid, winkL)] ].forEach(([e, close]) => {
    if (close <= .02) return;
    const [x, y] = P(e.x, e.y, t);
    const w = e.w * RW * .62, h = e.h * RH * .75 * close;
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.ellipse(x, y - h * .15, w, h, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#5a3a28"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y - h * .55, w * .92, .25 * Math.PI, .75 * Math.PI); ctx.stroke();
  });
  if (expr === "blush" || expr === "smile") {
    ctx.fillStyle = expr === "blush" ? "rgba(255,130,150,.55)" : "rgba(255,150,160,.32)";
    [FACE.cheekL, FACE.cheekR].forEach(c => { const [x, y] = P(c.x, c.y, t);
      ctx.beginPath(); ctx.ellipse(x, y, 17, 9, -.15, 0, 6.29); ctx.fill(); });
  }
  if (expr === "angry") {
    ctx.strokeStyle = "#6a4226"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    const [lx, ly] = P(FACE.eyeL.x, FACE.eyeL.y - .022, t);
    const [rx, ry] = P(FACE.eyeR.x, FACE.eyeR.y - .022, t);
    ctx.beginPath(); ctx.moveTo(lx - 13, ly - 5); ctx.lineTo(lx + 11, ly + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx + 13, ry - 5); ctx.lineTo(rx - 11, ry + 4); ctx.stroke();
  }
  const talkOpen = talk ? (Math.sin(t * 11) * .5 + .5) : 0;
  if (expr !== "normal" || talk) {
    const [mx, my] = P(FACE.mouth.x, FACE.mouth.y, t);
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.ellipse(mx, my, 15, 11, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#a85a4a"; ctx.fillStyle = "#b45a52"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    if (talk) {
      const oh = 3 + talkOpen * 8;
      ctx.beginPath(); ctx.ellipse(mx, my + 1, 7, oh, 0, 0, 6.29); ctx.fill();
    } else if (expr === "smile" || expr === "wink" || expr === "blush") {
      ctx.beginPath(); ctx.arc(mx, my - 4, 10, .15 * Math.PI, .85 * Math.PI); ctx.stroke();
      if (expr === "smile") { ctx.beginPath(); ctx.ellipse(mx, my + 2, 8, 5, 0, 0, Math.PI); ctx.fill(); }
    } else if (expr === "surprise") {
      ctx.beginPath(); ctx.ellipse(mx, my + 1, 6, 8, 0, 0, 6.29); ctx.fill();
    } else if (expr === "angry") {
      ctx.beginPath(); ctx.arc(mx, my + 7, 8, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    }
  }
}
document.querySelectorAll(".expr").forEach(b => b.onclick = () => {
  expr = b.dataset.e;
  document.querySelectorAll(".expr").forEach(c => c.classList.toggle("on", c === b));
  if (expr !== "normal") bounceV = -4;
});
document.getElementById("bTalk").onclick = e => {
  talk = !talk; e.target.classList.toggle("on", talk); };
