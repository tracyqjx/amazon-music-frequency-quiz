import { ARCHETYPE_ORDER, ARCHETYPES } from "./data.js";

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

function shortName(name) {
  return name.replace(/^The\s+/i, "");
}

/** Build a 1080×1350 share card PNG blob for the archetype. */
export async function buildFrequencyShareCard(archetype) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, W, H);

  const activeIndex = Math.max(0, ARCHETYPE_ORDER.indexOf(archetype.id));
  const activeAngle = activeIndex * 45;
  const cx = W / 2;
  const cy = 520;
  const ringR = 280;

  // Flow glow (conic-like via many radial soft blobs)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(((activeAngle - 90) * Math.PI) / 180);
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const a = (t - 0.5) * Math.PI * 0.95;
    const intensity = Math.exp(-Math.pow((t - 0.72) * 3.2, 2));
    const px = Math.cos(a) * ringR;
    const py = Math.sin(a) * ringR;
    const g = ctx.createRadialGradient(px, py, 0, px, py, 70 + intensity * 90);
    g.addColorStop(0, `rgba(37, 209, 218, ${0.08 + intensity * 0.55})`);
    g.addColorStop(0.45, `rgba(140, 240, 220, ${0.04 + intensity * 0.2})`);
    g.addColorStop(1, "rgba(37, 209, 218, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, 120, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Track ring
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Nodes
  ctx.font = "600 20px 'Amazon Ember', Arial, sans-serif";
  ARCHETYPE_ORDER.forEach((id, i) => {
    const angle = i * 45;
    const rad = ((angle - 90) * Math.PI) / 180;
    const lx = cx + (ringR + 58) * Math.cos(rad);
    const ly = cy + (ringR + 58) * Math.sin(rad);
    const active = id === archetype.id;
    ctx.beginPath();
    ctx.arc(
      cx + ringR * Math.cos(rad),
      cy + ringR * Math.sin(rad),
      active ? 7 : 3.5,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = active ? "#25d1da" : "rgba(255,255,255,0.35)";
    ctx.fill();
    ctx.fillStyle = active ? "#ffffff" : "rgba(255,255,255,0.38)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(shortName(ARCHETYPES[id].name).toUpperCase(), lx, ly);
  });

  // Core image
  const art = await loadImage(archetype.image);
  const core = 360;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, core / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(art, cx - core / 2, cy - core / 2, core, core);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, core / 2 + 2, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand + copy
  ctx.textAlign = "center";
  ctx.fillStyle = "#25d1da";
  ctx.font = "700 24px 'Ember Modern', 'Amazon Ember', Arial, sans-serif";
  ctx.fillText("YOUR FREQUENCY", W / 2, 120);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 64px 'Ember Modern', 'Amazon Ember', Arial, sans-serif";
  ctx.fillText(archetype.name, W / 2, 980);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "400 28px 'Amazon Ember', Arial, sans-serif";
  const lines = wrapText(ctx, archetype.tagline, 820);
  let ty = 1040;
  for (const line of lines.slice(0, 3)) {
    ctx.fillText(line, W / 2, ty);
    ty += 40;
  }

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "400 22px 'Amazon Ember', Arial, sans-serif";
  ctx.fillText("amazon music", W / 2, H - 72);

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
