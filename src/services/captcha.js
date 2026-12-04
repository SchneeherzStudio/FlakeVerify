let createCanvas;
try {
  createCanvas = require('@napi-rs/canvas').createCanvas;
} catch {
  createCanvas = require('canvas').createCanvas;
}

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars

/**
 * Generate a random CAPTCHA code
 * @param {number} length
 * @returns {string}
 */
function generateCode(length = 5) {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

/**
 * Render CAPTCHA code to a PNG Buffer
 * @param {string} code
 * @returns {Buffer}
 */
function renderCaptcha(code) {
  const width = 240;
  const height = 80;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#1e1e2e';
  ctx.fillRect(0, 0, width, height);

  // Noise lines
  for (let i = 0; i < 8; i++) {
    ctx.strokeStyle = randomColor(0.3);
    ctx.lineWidth = Math.random() * 2 + 0.5;
    ctx.beginPath();
    ctx.moveTo(Math.random() * width, Math.random() * height);
    ctx.lineTo(Math.random() * width, Math.random() * height);
    ctx.stroke();
  }

  // Noise dots
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = randomColor(0.4);
    ctx.beginPath();
    ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw each character with slight rotation and offset
  const charWidth = (width - 30) / code.length;
  for (let i = 0; i < code.length; i++) {
    ctx.save();
    const x = 18 + i * charWidth + charWidth / 2;
    const y = height / 2 + 10;
    ctx.translate(x, y);
    ctx.rotate((Math.random() - 0.5) * 0.5);
    ctx.font = `bold ${28 + Math.floor(Math.random() * 8)}px monospace`;
    ctx.fillStyle = randomColor(1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }

  // Overlay grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 20) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 20) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  return canvas.toBuffer('image/png');
}

function randomColor(alpha) {
  const r = Math.floor(Math.random() * 156) + 100;
  const g = Math.floor(Math.random() * 156) + 100;
  const b = Math.floor(Math.random() * 156) + 100;
  return `rgba(${r},${g},${b},${alpha})`;
}

module.exports = { generateCode, renderCaptcha };
