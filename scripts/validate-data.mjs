import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, 'src', 'data', 'rods.json');
const PUBLIC_DIR = path.join(ROOT, 'public');

const PLACEHOLDER_RE = /\b(TBD|TBA|TODO|Lorem|FIXME|placeholder)\b|\.\.\.(?!$)/i;

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0 && !PLACEHOLDER_RE.test(v);
}

function isValidPngOrImage(buf) {
  if (!buf || buf.length < 500) return false;
  // PNG: 89 50 4E 47, JPEG: FF D8 FF, WEBP: 52 49 46 46 ... 57 45 42 50
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isWebp = buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
  return isPng || isJpg || isWebp;
}

async function verifyOembed(videoId) {
  const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'FischRodIndexValidator/1.0' },
  });
  if (!res.ok) return { ok: false, status: res.status };
  const data = await res.json();
  return { ok: true, title: data.title || '' };
}

async function main() {
  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  const rods = JSON.parse(raw);

  const errors = [];
  const seenIds = new Set();

  if (!Array.isArray(rods) || rods.length < 40) {
    errors.push(`Expected >= 40 rods, got ${Array.isArray(rods) ? rods.length : typeof rods}`);
  }

  const validStatuses = new Set(['Obtainable', 'Limited', 'Event Active', 'Unobtainable']);
  const validSlop = new Set(['None', 'Low', 'Medium', 'High']);
  const validTiers = new Set(['S+', 'S', 'A+', 'A', 'B']);

  let localImagesOk = 0;
  let ytVerifiedOk = 0;

  // Validate schema & local assets first
  for (const rod of rods) {
    const label = rod?.id || rod?.name || 'UNKNOWN';
    if (!isNonEmptyString(rod.id)) errors.push(`[${label}] Missing id`);
    if (seenIds.has(rod.id)) errors.push(`[${label}] Duplicate id`);
    seenIds.add(rod.id);

    if (!isNonEmptyString(rod.name)) errors.push(`[${label}] Missing name`);
    if (!isNonEmptyString(rod.category)) errors.push(`[${label}] Missing category`);

    // Obtainability
    if (!rod.obtainability || !validStatuses.has(rod.obtainability.status)) {
      errors.push(`[${label}] Invalid obtainability.status`);
    }
    if (!isNonEmptyString(rod.obtainability?.method)) errors.push(`[${label}] Missing obtainability.method`);
    if (typeof rod.obtainability?.levelRequirement !== 'number') errors.push(`[${label}] Invalid levelRequirement`);
    if (typeof rod.obtainability?.wishEligible !== 'boolean') errors.push(`[${label}] Invalid wishEligible`);
    if (!isNonEmptyString(rod.obtainability?.wishNote)) errors.push(`[${label}] Missing wishNote`);

    // Stats
    const st = rod.stats;
    if (!st || !isNonEmptyString(st.lureSpeed) || !isNonEmptyString(st.luck) || typeof st.control !== 'number' || !isNonEmptyString(st.resilience) || !isNonEmptyString(st.maxKg) || !isNonEmptyString(st.lineDistance)) {
      errors.push(`[${label}] Incomplete stats object`);
    }
    if (!Array.isArray(st?.specialFlags) || st.specialFlags.length === 0) {
      errors.push(`[${label}] Missing stats.specialFlags`);
    }

    // Passives, Mastery, Mutations, Enchants
    if (!Array.isArray(rod.passives) || rod.passives.length === 0 || rod.passives.some((p) => !isNonEmptyString(p))) {
      errors.push(`[${label}] Invalid passives`);
    }
    if (!rod.mastery || typeof rod.mastery.hasMastery !== 'boolean' || !isNonEmptyString(rod.mastery.summary) || !Array.isArray(rod.mastery.skins)) {
      errors.push(`[${label}] Invalid mastery`);
    }
    if (!Array.isArray(rod.mutations) || rod.mutations.length === 0) {
      errors.push(`[${label}] Missing mutations`);
    }
    for (const key of ['bossHunt', 'moneyEvent', 'afkMacro']) {
      if (!Array.isArray(rod.bestEnchants?.[key]) || rod.bestEnchants[key].length === 0) {
        errors.push(`[${label}] Missing bestEnchants.${key}`);
      }
    }

    // Aesthetics
    if (!rod.aesthetics || !isNonEmptyString(rod.aesthetics.theme) || !validSlop.has(rod.aesthetics.slopRisk) || !isNonEmptyString(rod.aesthetics.aestheticNotes) || !Array.isArray(rod.aesthetics.visualStyleTags) || rod.aesthetics.visualStyleTags.length === 0) {
      errors.push(`[${label}] Invalid aesthetics`);
    }

    // Scores
    const sc = rod.scores;
    for (const k of ['bossHunt', 'moneyEvent', 'afkMacro', 'aesthetics', 'wishValue', 'overall']) {
      if (typeof sc?.[k] !== 'number' || Number.isNaN(sc[k]) || sc[k] < 0 || sc[k] > 10) {
        errors.push(`[${label}] Invalid score scores.${k}=${sc?.[k]}`);
      }
    }
    if (!validTiers.has(sc?.tier)) errors.push(`[${label}] Invalid tier ${sc?.tier}`);

    // Community Verdict
    const cv = rod.communityVerdict;
    if (!cv || !isNonEmptyString(cv.approvalRating) || !isNonEmptyString(cv.summary) || !Array.isArray(cv.pros) || cv.pros.length < 2 || !Array.isArray(cv.cons) || cv.cons.length < 2) {
      errors.push(`[${label}] Incomplete communityVerdict`);
    }

    // Sources & Date
    if (!Array.isArray(rod.sources) || rod.sources.length === 0 || rod.sources.some((s) => !s.startsWith('https://'))) {
      errors.push(`[${label}] Invalid sources`);
    }
    if (!isNonEmptyString(rod.lastVerifiedDate)) errors.push(`[${label}] Missing lastVerifiedDate`);

    // Local image verification
    const imgRel = rod.media?.imageUrl;
    if (!isNonEmptyString(imgRel)) {
      errors.push(`[${label}] Missing media.imageUrl`);
    } else {
      const localPath = path.join(PUBLIC_DIR, imgRel.replace(/^\/+/, ''));
      if (!fs.existsSync(localPath)) {
        errors.push(`[${label}] Local image missing: ${localPath}`);
      } else {
        const buf = fs.readFileSync(localPath);
        if (!isValidPngOrImage(buf)) {
          errors.push(`[${label}] Local image invalid binary: ${localPath} (${buf.length}B)`);
        } else {
          localImagesOk++;
        }
      }
    }
  }

  // Concurrent YouTube oEmbed checks (batches of 8)
  console.log(`Checking ${rods.length} YouTube video IDs via live oEmbed API...`);
  for (let i = 0; i < rods.length; i += 8) {
    const chunk = rods.slice(i, i + 8);
    const checks = await Promise.all(
      chunk.map(async (rod) => {
        const vid = rod.media?.youtubeVideoId;
        if (!vid || !/^[A-Za-z0-9_-]{11}$/.test(vid)) {
          return { id: rod.id, ok: false, err: `Invalid videoId "${vid}"` };
        }
        try {
          const r = await verifyOembed(vid);
          if (!r.ok) return { id: rod.id, ok: false, err: `oEmbed HTTP ${r.status} for ${vid}` };
          return { id: rod.id, ok: true, title: r.title };
        } catch (e) {
          return { id: rod.id, ok: false, err: `oEmbed network error for ${vid}: ${e.message}` };
        }
      })
    );
    for (const c of checks) {
      if (c.ok) ytVerifiedOk++;
      else errors.push(`[${c.id}] ${c.err}`);
    }
  }

  console.log('===============================================');
  console.log(`TOTAL RODS:          ${rods.length}`);
  console.log(`LOCAL IMAGES VALID:  ${localImagesOk}/${rods.length}`);
  console.log(`YOUTUBE OEMBED 200:  ${ytVerifiedOk}/${rods.length}`);
  console.log(`ERRORS:              ${errors.length}`);
  console.log('===============================================');

  if (errors.length > 0) {
    for (const e of errors) console.error('ERROR:', e);
    process.exit(1);
  }
  console.log('PASS 100% — ALL DATA & MEDIA GATES VERIFIED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
