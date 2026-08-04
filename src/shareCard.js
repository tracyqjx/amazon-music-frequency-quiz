/**
 * Build a Stories-ready share card that matches the Frequency reveal:
 * framed card, vinyl + hub, soft multi-peak cyan glow (static), lean labels,
 * name / tagline / amazon music logo — over a zoomed blurred art wash.
 */

const WASH = {
  dreamer: "#3d5a80",
  philosopher: "#2b2d42",
  alchemist: "#6b3fa0",
  curator: "#1d3557",
  maverick: "#9b2226",
  igniter: "#e63946",
  anchor: "#264653",
  empath: "#7b2cbf"
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function shortName(name) {
  return String(name || "").replace(/^The\s+/i, "");
}

function getPeaks(archetype) {
  if (archetype.leans?.length) return archetype.leans;
  return [
    {
      id: archetype.id,
      shortName: shortName(archetype.name),
      angle: 0,
      intensity: 1
    }
  ];
}

/** Soft multi-peak cyan mist — static stand-in for FlowGlowWebGL. */
function drawRevealGlow(ctx, cx, cy, vinylR, peaks) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";

  // Ambient wash around the disc
  const ambient = ctx.createRadialGradient(cx, cy, vinylR * 0.2, cx, cy, vinylR * 1.35);
  ambient.addColorStop(0, "rgba(37, 209, 218, 0.12)");
  ambient.addColorStop(0.45, "rgba(37, 209, 218, 0.06)");
  ambient.addColorStop(1, "rgba(37, 209, 218, 0)");
  ctx.fillStyle = ambient;
  ctx.beginPath();
  ctx.arc(cx, cy, vinylR * 1.35, 0, Math.PI * 2);
  ctx.fill();

  for (const peak of peaks.slice(0, 3)) {
    const strength = Math.max(0.2, peak.intensity ?? 1);
    // Match FrequencyOrbit / WebGL: angle 0 = top, CSS-style -90 offset
    const rad = ((peak.angle - 90) * Math.PI) / 180;
    const ring = vinylR * 0.72;

    // Layered soft blooms along the lean direction
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      const spread = (t - 0.5) * 0.55;
      const a = rad + spread;
      const dist = ring * (0.78 + t * 0.28);
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist;
      const radius = vinylR * (0.42 + strength * 0.28) * (1.05 - Math.abs(t - 0.55) * 0.35);
      const alpha = (0.1 + strength * 0.38) * (1 - Math.abs(t - 0.6) * 0.55);

      const g = ctx.createRadialGradient(px, py, 0, px, py, radius);
      g.addColorStop(0, `rgba(180, 250, 245, ${alpha * 0.95})`);
      g.addColorStop(0.25, `rgba(37, 209, 218, ${alpha * 0.75})`);
      g.addColorStop(0.55, `rgba(20, 160, 170, ${alpha * 0.28})`);
      g.addColorStop(1, "rgba(37, 209, 218, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer mist plume past the vinyl edge
    const ox = cx + Math.cos(rad) * vinylR * 0.95;
    const oy = cy + Math.sin(rad) * vinylR * 0.95;
    const outer = ctx.createRadialGradient(ox, oy, 0, ox, oy, vinylR * 0.7 * strength);
    outer.addColorStop(0, `rgba(120, 240, 230, ${0.22 * strength})`);
    outer.addColorStop(0.45, `rgba(37, 209, 218, ${0.12 * strength})`);
    outer.addColorStop(1, "rgba(37, 209, 218, 0)");
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.arc(ox, oy, vinylR * 0.7 * strength, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawVinyl(ctx, cx, cy, vinylR) {
  const vinylGrad = ctx.createRadialGradient(cx - vinylR * 0.2, cy - vinylR * 0.25, vinylR * 0.05, cx, cy, vinylR);
  vinylGrad.addColorStop(0, "#2c2c2c");
  vinylGrad.addColorStop(0.45, "#141414");
  vinylGrad.addColorStop(1, "#070707");
  ctx.beginPath();
  ctx.arc(cx, cy, vinylR, 0, Math.PI * 2);
  ctx.fillStyle = vinylGrad;
  ctx.fill();

  // Groove rings only — no outer hairline stroke
  for (let i = 1; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy, (vinylR * i) / 16, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

async function drawHub(ctx, cx, cy, hubR, imageSrc) {
  // Cyan halo like reveal hub
  const halo = ctx.createRadialGradient(cx, cy, hubR * 0.7, cx, cy, hubR * 1.35);
  halo.addColorStop(0, "rgba(37, 209, 218, 0.35)");
  halo.addColorStop(0.55, "rgba(37, 209, 218, 0.12)");
  halo.addColorStop(1, "rgba(37, 209, 218, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR * 1.35, 0, Math.PI * 2);
  ctx.fill();

  const art = await loadImage(imageSrc);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(art, cx - hubR, cy - hubR, hubR * 2, hubR * 2);
  // Soft veil
  const veil = ctx.createRadialGradient(cx, cy, hubR * 0.2, cx, cy, hubR);
  veil.addColorStop(0, "rgba(0,0,0,0)");
  veil.addColorStop(1, "rgba(0,0,0,0.28)");
  ctx.fillStyle = veil;
  ctx.fillRect(cx - hubR, cy - hubR, hubR * 2, hubR * 2);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, hubR + 1.5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Spindle
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(4, hubR * 0.045), 0, Math.PI * 2);
  ctx.fillStyle = "#000";
  ctx.fill();
}

function drawLeanLabels(ctx, cx, cy, labelR, peaks) {
  const primary = peaks[0];
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const peak of peaks) {
    const rad = ((peak.angle - 90) * Math.PI) / 180;
    const x = cx + Math.cos(rad) * labelR;
    const y = cy + Math.sin(rad) * labelR;
    const active = peak.id === primary.id;
    ctx.font = active
      ? "700 28px 'Ember Modern', 'Amazon Ember', Arial, sans-serif"
      : "600 24px 'Ember Modern', 'Amazon Ember', Arial, sans-serif";
    ctx.fillStyle = active ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.45)";
    ctx.fillText(peak.shortName || shortName(peak.name), x, y);
  }
}

export async function buildFrequencyShareCard(archetype) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const peaks = getPeaks(archetype);
  const wash = WASH[archetype.id] || "#14191a";

  // Stage wash
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // Zoomed blurred art behind the framed card (Amazon Music pattern)
  try {
    const art = await loadImage(archetype.image);
    ctx.save();
    ctx.filter = "blur(42px) saturate(1.2)";
    const scale = 2.4;
    const iw = W * scale;
    const ih = W * scale;
    ctx.drawImage(art, (W - iw) / 2, H * 0.08 - ih * 0.15, iw, ih);
    ctx.restore();
    ctx.fillStyle = `${wash}99`;
    ctx.fillRect(0, 0, W, H);
  } catch {
    /* keep flat wash */
  }

  const cardW = 860;
  const inset = 36; // frame padding — art doesn't touch left/right/top edges
  const media = cardW - inset * 2;
  const metaH = 260;
  const cardH = inset + media + 24 + metaH;
  const cardX = (W - cardW) / 2;
  const cardY = (H - cardH) / 2 - 10;
  const radius = 44;
  const mediaRadius = 28;

  // Card shadow / frame lift
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 56;
  ctx.shadowOffsetY = 22;
  roundRect(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.fillStyle = "#0a0a0a";
  ctx.fill();
  ctx.restore();

  roundRect(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.fillStyle = "#0a0a0a";
  ctx.fill();

  // Inset media window — AM Stories: artwork sits inside the frame with side borders
  const mediaX = cardX + inset;
  const mediaY = cardY + inset;
  ctx.save();
  roundRect(ctx, mediaX, mediaY, media, media, mediaRadius);
  ctx.clip();
  ctx.fillStyle = "#000";
  ctx.fillRect(mediaX, mediaY, media, media);

  const cx = mediaX + media / 2;
  const cy = mediaY + media / 2;
  const vinylR = media * 0.38;
  const hubR = media * 0.21;
  const labelR = media * 0.34;

  drawRevealGlow(ctx, cx, cy, vinylR, peaks);
  drawVinyl(ctx, cx, cy, vinylR);
  await drawHub(ctx, cx, cy, hubR, archetype.image);
  drawLeanLabels(ctx, cx, cy, labelR, peaks);
  ctx.restore();

  // Meta — left-aligned with the inset artwork edge
  const textX = mediaX;
  const metaTop = mediaY + media + 22;

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 52px 'Ember Modern', 'Amazon Ember', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(archetype.name, textX, metaTop + 52);

  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = "400 28px 'Amazon Ember', Arial, sans-serif";
  const lines = wrapText(ctx, archetype.tagline, media - 8);
  let ty = metaTop + 96;
  for (const line of lines.slice(0, 2)) {
    ctx.fillText(line, textX, ty);
    ty += 36;
  }

  try {
    const logo = await loadImage("/assets/logos/logo-horizontal-white.svg");
    const logoH = 26;
    const logoW = (logo.width / logo.height) * logoH;
    ctx.globalAlpha = 0.92;
    ctx.drawImage(logo, textX, cardY + cardH - inset - logoH, logoW, logoH);
    ctx.globalAlpha = 1;
  } catch {
    ctx.fillStyle = "#ffffff";
    ctx.font = "400 24px 'Amazon Ember', Arial, sans-serif";
    ctx.fillText("amazon music", textX, cardY + cardH - inset - 8);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

export async function shareFrequencyCard(archetype) {
  const blob = await buildFrequencyShareCard(archetype);
  if (!blob) throw new Error("Could not build share card");

  const fileName = `my-frequency-${archetype.id || "card"}.png`;
  const file = new File([blob], fileName, { type: "image/png" });
  const text = `My Frequency is ${archetype.name} — ${archetype.tagline}`;

  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: `My Frequency is ${archetype.name}`,
      text
    });
    return "shared";
  }

  if (navigator.share) {
    try {
      await navigator.share({ title: `My Frequency is ${archetype.name}`, text });
      return "shared";
    } catch (err) {
      if (err?.name === "AbortError") return "cancelled";
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return "downloaded";
}
