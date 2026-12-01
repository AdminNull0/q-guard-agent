import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPath from 'ffmpeg-static';

const OUT_DIR = 'c:/Users/VAI/Github/hackathon-factory/submissions/qorechain-devfest';
const WORK_DIR = path.join(OUT_DIR, '_video_build');
fs.mkdirSync(WORK_DIR, { recursive: true });

const APP_URL = 'https://q-guard-agent.expo.app';
const CONFIRMED_TX = 'C251F55B28C5C406C8972682E7FE337AC444A3E1040A0A83DE8D0D211FA06C1E';
const EXPLORER_TX_URL = `https://dashboard.qorechain.io/explorer/tx/${CONFIRMED_TX}`;

const SCENES = [
  {
    id: '01_intro',
    text: "Hi, I'm excited to share Q-Guard Agent, built for the QoreChain Developer Fest. Let's look at how we protect autonomous AI treasuries against runaway spending and Q-Day attacks on QoreChain Diana.",
    type: 'slide',
    html: slideHtml({
      badge: 'BUILD BEFORE Q-DAY · QORECHAIN DEVELOPER FEST',
      title: 'Q-Guard Agent',
      subtitle: 'Post-Quantum Scoped AI Treasury & Q-Day Kill-Switch',
      bullets: [
        'Live App: https://q-guard-agent.expo.app',
        'Testnet: qorechain-diana (EVM Chain 9800)',
        'Verified Hybrid ML-DSA-87 Tx: C251F55B...1FA06C1E',
      ],
      footer: 'https://q-guard-agent.expo.app',
    }),
  },
  {
    id: '02_problem',
    text: "When AI agents manage on-chain funds, teams face two critical risks: unbounded spending from a bad prompt, and classical secp256k1 keys that will break on Q-Day.",
    type: 'slide',
    html: slideHtml({
      badge: '01 · THE PROBLEM',
      title: 'Two Fatal Risks in AI Treasuries',
      subtitle: 'Why standard wallets fail autonomous agents before Q-Day',
      cards: [
        {
          label: 'RISK 01 · UNBOUNDED AGENT SPEND',
          color: '#fbbf24',
          body: 'Without a fail-closed SpendingRule, a single hallucination or prompt injection can drain every token in the treasury.',
        },
        {
          label: 'RISK 02 · Q-DAY KEY COMPROMISE',
          color: '#fb7185',
          body: 'Classical secp256k1 signatures alone cannot survive Shor’s algorithm. Once broken, funds can be drained.',
        },
      ],
      footer: 'Defense in depth: policy guardrails + post-quantum signatures.',
    }),
  },
  {
    id: '03_architecture',
    text: "Q-Guard Agent solves both with two layers. Layer one enforces a fail-closed SpendingRule with per-transaction and daily caps. Layer two hashes each intent with SHAKE-256 and requires both secp256k1 and ML-DSA-87 signatures.",
    type: 'slide',
    html: slideHtml({
      badge: '02 · ARCHITECTURE',
      title: 'Two-Layer Post-Quantum Defense',
      subtitle: 'Powered by @qorechain/sdk, @qorechain/pqc, @qorechain/qoresign, and viem',
      cards: [
        {
          label: 'LAYER 1 · FAIL-CLOSED SPENDING RULE',
          color: '#34d399',
          body: 'Checks enabled state, maxPerTxQor, dailyLimitQor, and allowedDenoms (uqor) before any execution is permitted.',
        },
        {
          label: 'LAYER 2 · HYBRID ML-DSA-87 ATTESTATION',
          color: '#38bdf8',
          body: 'Hashes intent with SHAKE-256, signs with secp256k1 + ML-DSA-87 (Dilithium-5), and verifies both layers independently.',
        },
      ],
      footer: 'Live RPCs: api-testnet.qore.host & evm-testnet.qore.host (Chain 9800)',
    }),
  },
  {
    id: '03b_code',
    text: "Inside src/lib/qorechain.ts, we evaluate the fail-closed SpendingRule first, hash the intent with SHAKE-256, and verify both secp256k1 and ML-DSA-87 using QoreChain's official SDKs.",
    type: 'slide',
    html: codeSlideHtml(),
  },
  {
    id: '04_live_approved',
    text: "Here is the live app at q-guard-agent dot expo dot app. At the top, we read live qorechain-diana blocks, plus our funded testnet wallet and verified on-chain proof. Now we sign and verify a 15 QOR rebalance: both secp256k1 and ML-DSA-87 pass, and the intent is approved.",
    type: 'live_approved',
  },
  {
    id: '05_live_qday_and_cap',
    text: "Now for the Q-Day Drill. We simulate a compromised secp256k1 key. Even though the classical signature passes, ML-DSA-87 fails and blocks the attack. Next, raising the amount to 50 QOR triggers SpendingRule, rejecting it above our 25 QOR cap.",
    type: 'live_qday_and_cap',
  },
  {
    id: '06_explorer',
    text: "Finally, let's verify our real confirmed transaction in the QoreChain Explorer on Testnet: transaction C251F55B at block 11,074,215 shows Success, with our SHAKE-256 attestation memo and Quantum Secured PQC Verified badge.",
    type: 'explorer',
  },
  {
    id: '07_outro',
    text: "That's Q-Guard Agent: fail-closed AI guardrails, real ML-DSA-87 hybrid transactions, and live qorechain-diana verification. Try it at q-guard-agent dot expo dot app. Thanks for watching.",
    type: 'slide',
    html: slideHtml({
      badge: 'READY BEFORE Q-DAY',
      title: 'Q-Guard Agent',
      subtitle: 'Post-Quantum AI Treasury Security on QoreChain',
      bullets: [
        'Live App: https://q-guard-agent.expo.app',
        'Verified Tx: C251F55B...1FA06C1E (Block #11074215)',
        'Stack: @qorechain/sdk · @qorechain/pqc · @qorechain/qoresign · viem',
      ],
      footer: 'https://q-guard-agent.expo.app · Build Before Q-Day 2026',
    }),
  },
];

function slideHtml({ badge, title, subtitle, bullets = [], cards = [], footer }) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1440px; height: 900px;
    background: radial-gradient(circle at 18% 20%, #0f2922 0%, #0b1018 52%, #070a10 100%);
    color: #f1f5f9;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 72px 96px 96px 96px;
  }
  .badge {
    display: inline-block;
    border: 1px solid rgba(52, 211, 153, 0.35);
    background: rgba(16, 185, 129, 0.12);
    color: #6ee7b7;
    padding: 10px 18px;
    border-radius: 999px;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: 0.08em;
    width: fit-content;
  }
  .main { margin-top: 24px; flex: 1; display: flex; flex-direction: column; justify-content: center; }
  h1 { font-size: 66px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.08; color: #ffffff; }
  .subtitle { margin-top: 16px; font-size: 27px; color: #94a3b8; max-width: 1050px; line-height: 1.4; }
  .bullets { margin-top: 38px; display: flex; flex-direction: column; gap: 16px; }
  .bullet {
    display: flex; align-items: center; gap: 16px;
    font-size: 23px; color: #e2e8f0;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(148,163,184,0.16);
    padding: 16px 24px; border-radius: 14px;
  }
  .dot { width: 12px; height: 12px; border-radius: 50%; background: #34d399; flex-shrink: 0; }
  .cards { margin-top: 38px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
  .card {
    background: rgba(15, 23, 42, 0.72);
    border: 1px solid rgba(148, 163, 184, 0.2);
    border-radius: 18px;
    padding: 30px;
  }
  .card-label { font-size: 15px; font-weight: 700; letter-spacing: 0.08em; margin-bottom: 14px; }
  .card-body { font-size: 22px; line-height: 1.5; color: #cbd5e1; }
  .footer {
    border-top: 1px solid rgba(148,163,184,0.18);
    padding-top: 18px;
    font-size: 19px; color: #6ee7b7;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
</style>
</head>
<body>
  <div class="badge">${badge}</div>
  <div class="main">
    <h1>${title}</h1>
    <div class="subtitle">${subtitle}</div>
    ${bullets.length ? `<div class="bullets">${bullets.map((b) => `<div class="bullet"><span class="dot"></span><span>${b}</span></div>`).join('')}</div>` : ''}
    ${cards.length ? `<div class="cards">${cards.map((c) => `<div class="card"><div class="card-label" style="color:${c.color}">${c.label}</div><div class="card-body">${c.body}</div></div>`).join('')}</div>` : ''}
  </div>
  <div class="footer">${footer}</div>
</body>
</html>`;
}

function codeSlideHtml() {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1440px; height: 900px;
    background: radial-gradient(circle at 80% 18%, #0f2922 0%, #090d14 55%, #06090f 100%);
    color: #e2e8f0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
    padding: 56px 80px 88px 80px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .badge {
    border: 1px solid rgba(52, 211, 153, 0.35);
    background: rgba(16, 185, 129, 0.12);
    color: #6ee7b7; padding: 8px 16px; border-radius: 999px;
    font-size: 15px; font-weight: 600; letter-spacing: 0.08em;
  }
  .file { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 16px; color: #94a3b8; }
  .editor {
    margin-top: 22px; flex: 1;
    background: #0d1320;
    border: 1px solid #1e293b;
    border-radius: 16px;
    overflow: hidden;
    display: flex; flex-direction: column;
    box-shadow: 0 24px 60px rgba(0,0,0,0.45);
  }
  .tabbar {
    background: #11192a; border-bottom: 1px solid #1e293b;
    padding: 12px 20px; display: flex; align-items: center; gap: 10px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 14px; color: #6ee7b7;
  }
  pre {
    padding: 26px 32px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 19px; line-height: 1.56; color: #cbd5e1;
    overflow: hidden;
  }
  .kw { color: #c084fc; }
  .fn { color: #38bdf8; }
  .str { color: #34d399; }
  .cm { color: #64748b; }
  .hl { background: rgba(16, 185, 129, 0.12); display: inline-block; width: 100%; border-left: 3px solid #10b981; padding-left: 8px; margin-left: -11px; }
</style>
</head>
<body>
  <div class="top">
    <div class="badge">03 · CORE CRYPTO &amp; POLICY ENGINE</div>
    <div class="file">app/src/lib/qorechain.ts</div>
  </div>
  <div class="editor">
    <div class="tabbar">● qorechain.ts — @qorechain/pqc + @qorechain/qoresign</div>
    <pre><span class="kw">const</span> classical = <span class="fn">classicalKeyFromPrivate</span>(seed);
<span class="kw">const</span> pq = <span class="fn">pqKeyFromSeed</span>(seed); <span class="cm">// ML-DSA-87 (2592B pubkey)</span>

<span class="hl"><span class="kw">const</span> ruleCheck = <span class="fn">evaluateSpendingRule</span>(params.rule, params.amountQor, params.denom);</span>
<span class="kw">const</span> digest = <span class="fn">shake256</span>(payloadBytes, <span class="str">32</span>);

<span class="kw">const</span> classicalSig = <span class="fn">classicalSign</span>(classical, digest);
<span class="kw">const</span> pqSig = <span class="fn">pqSign</span>(pq.secretKey, digest); <span class="cm">// 4627B post-quantum sig</span>

<span class="kw">const</span> classicalValid = <span class="fn">classicalVerify</span>(classical.type, classical.publicKey, digest, classicalSig);
<span class="hl"><span class="kw">const</span> pqValid = <span class="fn">pqVerify</span>(pq.publicKey, digest, effectivePqSig);</span>
<span class="hl"><span class="kw">const</span> hybridApproved = ruleCheck.allowed &amp;&amp; classicalValid &amp;&amp; (!params.rule.requirePqcHybrid || pqValid);</span>
<span class="kw">const</span> qDayBlocked = <span class="fn">Boolean</span>(params.simulateQDayCompromise &amp;&amp; classicalValid &amp;&amp; !pqValid);</pre>
  </div>
</body>
</html>`;
}

async function injectUrlBar(page, urlText) {
  await page.evaluate((url) => {
    const existing = document.getElementById('__qguard_url_bar');
    if (existing) existing.remove();
    document.body.style.paddingTop = '44px';
    const bar = document.createElement('div');
    bar.id = '__qguard_url_bar';
    bar.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'height:44px',
      'z-index:2147483646',
      'background:#0b1220',
      'border-bottom:1px solid #1e293b',
      'display:flex',
      'align-items:center',
      'justify-content:space-between',
      'padding:0 18px',
      'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
      'font-size:13px',
      'color:#e2e8f0',
    ].join(';');
    bar.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;max-width:78%;overflow:hidden;">
        <span style="display:inline-flex;gap:6px;flex-shrink:0;">
          <span style="width:10px;height:10px;border-radius:50%;background:#ef4444;display:inline-block;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#f59e0b;display:inline-block;"></span>
          <span style="width:10px;height:10px;border-radius:50%;background:#10b981;display:inline-block;"></span>
        </span>
        <span style="background:#111c30;border:1px solid #26354f;border-radius:6px;padding:4px 14px;color:#6ee7b7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🔒 ${url}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;color:#94a3b8;font-size:12px;flex-shrink:0;">
        <span style="width:8px;height:8px;border-radius:50%;background:#10b981;display:inline-block;"></span>
        <span>qorechain-diana · EVM 9800</span>
      </div>
    `;
    document.documentElement.appendChild(bar);
  }, urlText);
}

async function injectCursor(page) {
  await page.evaluate(() => {
    if (document.getElementById('__qguard_cursor')) return;
    const style = document.createElement('style');
    style.textContent = `
      @keyframes __qguard_ripple {
        0% { transform: translate(-50%, -50%) scale(0.4); opacity: 0.95; }
        100% { transform: translate(-50%, -50%) scale(2.8); opacity: 0; }
      }
      .__qguard_ring {
        position: fixed;
        width: 24px; height: 24px;
        border: 2.5px solid #34d399;
        border-radius: 50%;
        pointer-events: none;
        z-index: 2147483647;
        animation: __qguard_ripple 0.55s ease-out forwards;
      }
    `;
    document.head.appendChild(style);

    const cursor = document.createElement('div');
    cursor.id = '__qguard_cursor';
    cursor.style.cssText = 'position:fixed;left:720px;top:450px;width:28px;height:28px;pointer-events:none;z-index:2147483647;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.7));';
    cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 3L22 13.5L13.5 16L10 24.5L4 3Z" fill="#ffffff" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/></svg>`;
    document.documentElement.appendChild(cursor);

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    }, { passive: true });

    window.addEventListener('mousedown', (e) => {
      const ring = document.createElement('div');
      ring.className = '__qguard_ring';
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.documentElement.appendChild(ring);
      setTimeout(() => ring.remove(), 600);
    }, { passive: true });
  });
}

async function smoothMoveTo(page, selector, steps = 26) {
  const loc = page.locator(selector).first();
  if (!(await loc.count())) return null;
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (!box) return null;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy, { steps });
  return { cx, cy };
}

async function smoothClick(page, selector, steps = 26) {
  const pos = await smoothMoveTo(page, selector, steps);
  await page.waitForTimeout(180);
  if (pos) {
    await page.mouse.click(pos.cx, pos.cy);
  } else {
    await page.click(selector);
  }
}

function getAudioDurationSec(mp3Path) {
  try {
    execFileSync(ffmpegPath, ['-i', mp3Path], { stdio: 'pipe' });
  } catch (err) {
    const stderr = err.stderr?.toString() || '';
    const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    if (m) {
      return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseFloat(m[3]);
    }
  }
  return 10;
}

async function generateAudioAndSubs(scene) {
  const mp3Path = path.join(WORK_DIR, `${scene.id}.mp3`);
  const srtPath = path.join(WORK_DIR, `${scene.id}.srt`);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      execFileSync('python', [
        '-m', 'edge_tts',
        '--voice', 'en-US-ChristopherNeural',
        '--rate=-3%',
        '--text', scene.text,
        '--write-media', mp3Path,
        '--write-subtitles', srtPath,
      ], { stdio: 'inherit' });
      break;
    } catch (err) {
      if (attempt === 3) throw err;
      console.warn(`[retry ${attempt}] edge-tts for ${scene.id}`);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  const duration = getAudioDurationSec(mp3Path);
  console.log(`[audio+srt] ${scene.id}: ${duration.toFixed(2)}s`);
  return { mp3Path, srtPath, duration };
}

async function recordScene(browser, scene, durationSec) {
  const rawDir = path.join(WORK_DIR, `raw_${scene.id}`);
  fs.mkdirSync(rawDir, { recursive: true });
  const targetMs = Math.ceil((durationSec + 0.5) * 1000);

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: rawDir, size: { width: 1440, height: 900 } },
  });
  const page = await context.newPage();

  if (scene.type === 'slide') {
    await page.setContent(scene.html, { waitUntil: 'load' });
    await page.waitForTimeout(targetMs);
  } else if (scene.type === 'live_approved') {
    const t0 = Date.now();
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await injectUrlBar(page, APP_URL);
    await injectCursor(page);
    await page.mouse.move(720, 450);
    await page.waitForTimeout(1200);
    await smoothMoveTo(page, 'text=EVM Block (Chain 9800)', 26);
    await page.waitForTimeout(1200);
    await smoothMoveTo(page, 'text=Verified On-Chain Proof', 26);
    await page.waitForTimeout(1200);
    await smoothClick(page, "button:has-text('Sign & Verify Hybrid')", 28);
    await page.waitForTimeout(1800);
    await page.evaluate(() => window.scrollTo({ top: 240, behavior: 'smooth' }));
    await page.waitForTimeout(900);
    await smoothMoveTo(page, 'text=Verification Attestation', 24);
    const remaining = Math.max(1500, targetMs - (Date.now() - t0));
    await page.waitForTimeout(remaining);
  } else if (scene.type === 'live_qday_and_cap') {
    const t0 = Date.now();
    await page.goto(APP_URL, { waitUntil: 'networkidle' });
    await injectUrlBar(page, APP_URL);
    await injectCursor(page);
    await page.mouse.move(720, 400);
    await page.waitForTimeout(900);
    await smoothClick(page, "button:has-text('Q-Day Drill')", 28);
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo({ top: 260, behavior: 'smooth' }));
    await page.waitForTimeout(800);
    await smoothMoveTo(page, 'text=Q-DAY ATTACK BLOCKED', 24);
    await page.waitForTimeout(4500);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await page.waitForTimeout(600);
    const amountLoc = page.locator('input[type="number"]').nth(3);
    const box = await amountLoc.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 26 });
      await page.waitForTimeout(150);
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.keyboard.press('Control+a');
      await page.keyboard.type('50', { delay: 90 });
    } else {
      await amountLoc.fill('50');
    }
    await page.waitForTimeout(500);
    await smoothClick(page, "button:has-text('Sign & Verify Hybrid')", 26);
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo({ top: 260, behavior: 'smooth' }));
    await smoothMoveTo(page, 'text=REJECTED', 22);
    const remaining = Math.max(1500, targetMs - (Date.now() - t0));
    await page.waitForTimeout(remaining);
  } else if (scene.type === 'explorer') {
    await page.goto(EXPLORER_TX_URL, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const acceptCookies = page.locator("button:has-text('Accept All')").first();
    if (await acceptCookies.count()) {
      await acceptCookies.click().catch(() => {});
      await page.waitForTimeout(300);
    }
    const testnetBtn = page.locator("button:has-text('Testnet')").first();
    if (await testnetBtn.count()) {
      await testnetBtn.click({ force: true }).catch(() => {});
    }
    await page.waitForSelector('text=SUCCESS', { timeout: 15000 }).catch(() => {});
    const t0 = Date.now();
    await injectUrlBar(page, EXPLORER_TX_URL);
    await injectCursor(page);
    await page.waitForTimeout(1200);
    await smoothMoveTo(page, 'text=SUCCESS', 24);
    await page.waitForTimeout(1500);
    await smoothMoveTo(page, 'text=#11074215', 24);
    await page.waitForTimeout(1500);
    await smoothMoveTo(page, 'text=PQC Verified', 24);
    const remaining = Math.max(1500, targetMs - (Date.now() - t0));
    await page.waitForTimeout(remaining);
  }

  const videoPath = await page.video().path();
  await context.close();
  return videoPath;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const segmentFiles = [];

  try {
    for (const scene of SCENES) {
      const { mp3Path, duration } = await generateAudioAndSubs(scene);
      const rawWebm = await recordScene(browser, scene, duration);
      const segMp4 = path.join(WORK_DIR, `${scene.id}.mp4`);

      const subStyle = 'FontName=Segoe UI,FontSize=17,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BackColour=&HA0000000,BorderStyle=4,Outline=1,Shadow=0,MarginV=24';
      execFileSync(ffmpegPath, [
        '-y',
        '-i', rawWebm,
        '-i', mp3Path,
        '-vf', `subtitles=${scene.id}.srt:force_style='${subStyle}'`,
        '-af', 'highpass=f=65,equalizer=f=120:width_type=h:width=80:g=3,loudnorm=I=-16:TP=-1.5:LRA=11',
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-r', '30',
        '-c:a', 'aac',
        '-ar', '44100',
        '-ac', '2',
        '-b:a', '192k',
        '-t', (duration + 0.35).toFixed(2),
        segMp4,
      ], { cwd: WORK_DIR, stdio: 'pipe' });

      console.log(`[muxed+subs+studio-audio] ${scene.id}.mp4`);
      segmentFiles.push(segMp4);
    }
  } finally {
    await browser.close();
  }

  const concatList = path.join(WORK_DIR, 'concat.txt');
  fs.writeFileSync(
    concatList,
    segmentFiles.map((f) => `file '${path.basename(f)}'`).join('\n')
  );

  const finalPath = path.join(OUT_DIR, 'demo_final.mp4');
  execFileSync(ffmpegPath, [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', 'concat.txt',
    '-c', 'copy',
    finalPath,
  ], { cwd: WORK_DIR, stdio: 'inherit' });

  console.log(`\nFINAL VIDEO READY: ${finalPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
