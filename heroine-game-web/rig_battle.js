// ---- 骨架角色渲染（米菈 10 骨 + 隊友 6 骨）----
const RIG_DEFS = {
  mira: { order:["legL","legR","armL","skirt","scroll","torso","braid","staff","armR","head"],
    parts:{ legL:"assets/rig2_mira_legL.png", legR:"assets/rig2_mira_legR.png",
      armL:"assets/rig2_mira_armL.png", skirt:"assets/rig2_mira_skirt.png",
      scroll:"assets/rig2_mira_scroll.png", torso:"assets/rig2_mira_torso.png",
      braid:"assets/rig2_mira_braid.png", staff:"assets/rig2_mira_staff.png",
      armR:"assets/rig2_mira_armR.png", head:"assets/rig2_mira_head.png" },
    bbox:{ legL:[179,1083,484,1432], legR:[457,1083,698,1430], armL:[206,703,358,1038],
      skirt:[230,903,698,1138], scroll:[179,858,379,1404], torso:[283,663,678,978],
      braid:[343,603,578,1018], staff:[686,263,967,1209], armR:[563,713,778,948],
      head:[101,111,763,785] },
    pivot:{ legL:[400,1100], legR:[545,1100], armL:[305,765], skirt:[470,950],
      scroll:[255,905], torso:[470,985], braid:[435,690], staff:[705,880],
      armR:[615,795], head:[465,745] },
    frame:[60,80,1010,1460] },
};
["knight","archer","priest","mage"].forEach(h => {
  RIG_DEFS[h] = { order:["legL","legR","armL","armR","torso","head"], parts:{}, bbox:{}, pivot:{},
    frame:null };
});
const RIG_FRAME = { knight:[75,195,1007,1345], archer:[40,113,880,1411],
  priest:[58,78,958,1375], mage:[30,82,923,1449] };
const RIG_BBOX = __TEAM_BBOX__;
Object.entries(RIG_FRAME).forEach(([h,f]) => {
  const d = RIG_DEFS[h]; d.frame = f;
  const [x0,y0,x1,y1] = f, cx = (x0+x1)/2;
  d.pivot = { legL:[cx-(x1-x0)*0.10, y0+(y1-y0)*0.70], legR:[cx+(x1-x0)*0.10, y0+(y1-y0)*0.70],
    armL:[x0+(x1-x0)*0.28, y0+(y1-y0)*0.46], armR:[x0+(x1-x0)*0.72, y0+(y1-y0)*0.46],
    torso:[cx, y0+(y1-y0)*0.66], head:[cx, y0+(y1-y0)*0.47] };
  d.order.forEach(n => { d.parts[n] = {knight:{legL:"assets/rig_knight_legL.png",legR:"assets/rig_knight_legR.png",armL:"assets/rig_knight_armL.png",armR:"assets/rig_knight_armR.png",torso:"assets/rig_knight_torso.png",head:"assets/rig_knight_head.png"},
    archer:{legL:"assets/rig_archer_legL.png",legR:"assets/rig_archer_legR.png",armL:"assets/rig_archer_armL.png",armR:"assets/rig_archer_armR.png",torso:"assets/rig_archer_torso.png",head:"assets/rig_archer_head.png"},
    priest:{legL:"assets/rig_priest_legL.png",legR:"assets/rig_priest_legR.png",armL:"assets/rig_priest_armL.png",armR:"assets/rig_priest_armR.png",torso:"assets/rig_priest_torso.png",head:"assets/rig_priest_head.png"},
    mage:{legL:"assets/rig_mage_legL.png",legR:"assets/rig_mage_legR.png",armL:"assets/rig_mage_armL.png",armR:"assets/rig_mage_armR.png",torso:"assets/rig_mage_torso.png",head:"assets/rig_mage_head.png"}}[h][n];
    d.bbox[n] = RIG_BBOX[h][n]; });
});
const rigImgs = {};
Object.values(RIG_DEFS).forEach(d => Object.values(d.parts).forEach(src => {
  if (!rigImgs[src]) { const i = new Image(); i.src = src; rigImgs[src] = i; }
}));
function rigPose(u, t) {
  const p = { root:{x:0,y:0} };
  ["legL","legR","armL","armR","torso","head","skirt","scroll","braid","staff"]
    .forEach(n => p[n] = {rot:0});
  const ph = t + (u.x*0.013 + u.y*0.007);
  if (u.pose === "victory") {
    const b = Math.abs(Math.sin(ph*6));
    p.root.y = -b*90; p.armR.rot = -95; p.staff.rot = -110; p.armL.rot = 60;
    p.head.rot = Math.sin(ph*6)*6; p.braid.rot = Math.sin(ph*6-1)*14;
    p.legL.rot = 14; p.legR.rot = -12; p.skirt.rot = Math.sin(ph*6-1.2)*8;
    p.scroll.rot = Math.sin(ph*6-1.6)*16;
  } else if (u.ultFx > 0) {
    const k = 1 - u.ultFx/0.7, raise = Math.sin(Math.min(k*1.4,1)*Math.PI/2);
    p.armR.rot = -105*raise; p.staff.rot = -132*raise; p.armL.rot = 55*raise;
    p.root.y = -Math.sin(raise*Math.PI)*80; p.torso.rot = -7*raise;
    p.head.rot = 9*raise; p.braid.rot = 16*raise; p.skirt.rot = 8*raise;
    p.legL.rot = 14*raise; p.legR.rot = -10*raise; p.scroll.rot = 18*raise;
  } else if (u.atkT > 0) {
    const k = 1 - u.atkT/0.45;
    const swing = k<0.3 ? -42*(k/0.3) : k<0.5 ? -42+105*((k-0.3)/0.2) : 63*(1-(k-0.5)/0.5);
    p.armR.rot = swing*0.75; p.staff.rot = swing;
    p.root.x = k<0.3 ? -18*(k/0.3) : k<0.5 ? -18+96*((k-0.3)/0.2) : 78*(1-(k-0.5)/0.5);
    p.torso.rot = k<0.3 ? -8*(k/0.3) : k<0.5 ? 14 : 14*(1-(k-0.5)/0.5);
    p.head.rot = -p.torso.rot*0.55; p.braid.rot = -p.torso.rot*1.6;
    p.armL.rot = -p.torso.rot*1.4;
    p.legL.rot = 12*Math.sin(k*Math.PI); p.legR.rot = -14*Math.sin(k*Math.PI);
    p.skirt.rot = -10*Math.sin(k*Math.PI); p.scroll.rot = -18*Math.sin(k*Math.PI);
    p.root.y = -Math.sin(Math.min(k*1.6,1)*Math.PI)*18;
  } else if (u.hitT > 0) {
    const k = 1 - u.hitT/0.32, d = Math.exp(-k*4)*Math.sin(k*18);
    p.root.x = -34*Math.exp(-k*3.5); p.torso.rot = -11*d - 6*Math.exp(-k*3.5);
    p.head.rot = 13*d; p.braid.rot = 19*d; p.armR.rot = 15*d;
    p.staff.rot = 19*d; p.armL.rot = -17*d; p.skirt.rot = 8*d; p.scroll.rot = 14*d;
  } else if (u.moving) {
    const b = Math.sin(ph*11);
    p.root.y = -Math.abs(Math.cos(ph*11))*26; p.root.x = 14;
    p.torso.rot = 8 + b*3; p.head.rot = -6 + Math.sin(ph*11-0.8)*4.5;
    p.legL.rot = b*26; p.legR.rot = -b*26;
    p.armL.rot = -b*22; p.armR.rot = b*10 - 8; p.staff.rot = -18 + b*12;
    p.braid.rot = -14 + Math.sin(ph*11-1.4)*11;
    p.skirt.rot = Math.sin(ph*11-1.2)*6; p.scroll.rot = -10 + Math.sin(ph*11-1.8)*13;
  } else {
    const b = Math.sin(ph*2.6);
    p.root.y = -Math.abs(b)*10; p.torso.rot = b*1.6;
    p.head.rot = Math.sin(ph*2.6-0.7)*3.2; p.braid.rot = Math.sin(ph*2.6-1.3)*5;
    p.armR.rot = Math.sin(ph*2.6-1.0)*3; p.staff.rot = Math.sin(ph*2.6-1.2)*4.5;
    p.armL.rot = Math.sin(ph*2.6-0.9)*3.5; p.skirt.rot = Math.sin(ph*2.6-1.5)*2.5;
    p.scroll.rot = Math.sin(ph*2.6-1.9)*6;
    p.legL.rot = b*0.8; p.legR.rot = -b*0.8;
  }
  return p;
}
function drawRig(u, t) {
  const cv = u.rigCanvas; if (!cv) return;
  const def = RIG_DEFS[u.kind]; if (!def) return;
  const ctx = cv.getContext("2d");
  const [fx0, fy0, fx1, fy1] = def.frame;
  const S = 132 / (fy1 - fy0), OX = 75 - (fx0+fx1)/2 * S, OY = 146 - fy1 * S;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0, 0, 150, 150);
  const p = rigPose(u, t);
  def.order.forEach(name => {
    const img = rigImgs[def.parts[name]];
    if (!img || !img.complete || !img.naturalWidth) return;
    const [bx, by, bx2, by2] = def.bbox[name];
    const [px, py] = def.pivot[name];
    const parentRot = ["head","braid","armR","armL","staff"].includes(name) ? p.torso.rot : 0;
    ctx.save();
    ctx.translate(OX + (px + p.root.x) * S, OY + (py + p.root.y) * S);
    ctx.rotate((parentRot + p[name].rot) * Math.PI / 180);
    ctx.drawImage(img, (bx-px)*S, (by-py)*S, (bx2-bx)*S, (by2-by)*S);
    ctx.restore();
  });
}
