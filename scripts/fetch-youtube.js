const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const THUMBNAIL_DIR = path.join(DATA_DIR, 'youtube-thumbnails');
const AVATAR_DIR = path.join(DATA_DIR, 'youtube-avatars');
const ENV_PATH = path.join(ROOT, '.env');

const CHANNELS = [
  ['hardwood-hank', 'Hardwood Hank', 'https://www.youtube.com/@hardwoodhankyt/videos'],
  ['dale-oakfield', 'Dale Oakfield', 'https://youtube.com/@daleoakfieldwoodworking'],
  ['roger-the-pipeguy', 'Roger the Pipeguy', 'https://youtube.com/@rogerthepipeguy'],
  ['diane-de-chambray', 'Diane de Chambray', 'https://youtube.com/@dianedechambray'],
  ['scarlet-starling', 'Scarlet Starling', 'https://youtube.com/@scarletsterlingyt'],
  ['frederick-barnes', 'Frederick Barnes', 'https://youtube.com/@frederickbarnesyt'],
  ['sawdust-sam', 'Sawdust Sam', 'https://youtube.com/@sawdustsamyt'],
  ['luca-marino', 'Luca Marino', 'https://youtube.com/@lucamarinoyt'],
  ['beau-carter', 'Beau Carter', 'https://youtube.com/@carterbeauyt'],
  ['backyard-brenda', 'Backyard Brenda', 'https://youtube.com/@backyardbrendayt'],
  ['walter-wren', 'Walter Wren', 'https://youtube.com/@walterwrenyt'],
  ['norbert-daniels', 'Norbert Daniels', 'https://youtube.com/@norbertdanielsyt1'],
  ['lance-kavanaugh', 'Lance Kavanaugh', 'https://youtube.com/@lancekavanaughyt'],
  ['the-untamed-north', 'The Untamed North', 'https://youtube.com/@northuntamed'],
  ['confirmed-contact', 'Confirmed Contact', 'https://youtube.com/@confirmedcontact'],
  ['sabariin-mohamd', 'Sabariin Mohamd', 'https://youtube.com/@sabariinmohamd'],
  ['malcolmverse', 'Malcolmverse', 'https://youtube.com/@malcolmverse'],
  ['futurama-files', 'Futurama Files', 'https://youtube.com/@futuramafiles'],
  ['pop-playback', 'Pop Playback', 'https://youtube.com/@popplayback00'],
  ['frank-does-construction', 'Frank Does Construction', 'https://youtube.com/@frankdoesconstruction'],
  ['franks-land-report', "Frank's Land Report", 'https://youtube.com/@frankslandreport'],
  ['toms-time-machine', "Tom's Time Machine", 'https://youtube.com/@tomstimemachineyoutube'],
  ['ranger-reids-report', "Ranger Reid's Report", 'https://youtube.com/@rangerreidsreport'],
  ['toms-bbq-breakdown', "Tom's BBQ Breakdown", 'https://youtube.com/@tomsbbqbreakdown'],
  ['rashad-abdulrahmaan', 'Rashad Abdul-Rahmaan', 'https://youtube.com/@rashadabdulrahmaan']
];

const COLLECTIONS = [
  ['01', 'Hardwood Hank', ['se6nDVFmyHk', 'wows_Cy-7JM', 'KLit5xVATG4', 'bkyYCWgPpMw'], 'https://www.youtube.com/@hardwoodhankyt/videos'],
  ['02', 'Dale Oakfield', ['k4U6Vhv7Luo', '_9LE-RzHNz8', 'Pdm4mNFDh8M', 'AEo_NuEw3Os', 'QEX_WfvrSTU'], 'https://youtube.com/@daleoakfieldwoodworking'],
  ['03', 'Roger the Pipeguy', ['Rkm2BnFL9FA', 'wCOLbhXroM0', 'EQyyiAnRg0o', 'CLiGOyCFpZU'], 'https://youtube.com/@rogerthepipeguy'],
  ['04', 'Diane de Chambray', ['Rba36JLtcYY', 'egJ5B6d879c', 'xMXB-fpKngM', 'qmYPg0L3qZU'], 'https://youtube.com/@dianedechambray'],
  ['05', 'Scarlet Starling', ['w6w_ktMBHXM', 'yl-Vq9WyLzY', 'XGBMW0cEggI', 'EVFmbo51Ou0', 'LOva6FKrS8U'], 'https://youtube.com/@scarletsterlingyt'],
  ['06', 'Frederick Barnes', ['5pQAWcEsr3Q', '5iX1Jdj52O4', 'eMF6UqMj8ic', 'zMShSjbfnfc', '7cQ1XRh42Ks'], 'https://youtube.com/@frederickbarnesyt'],
  ['07', 'Sawdust Sam', ['X6lSLSFNN3Y', 'fwS6hy7IlSM', 'F4PB251RjEg', 'yOZLgBaw0p8', '0QuTiaDeLJQ'], 'https://youtube.com/@sawdustsamyt'],
  ['08', 'Luca Marino', ['VCyCjkcThWo', 'zwPqjWf3dMg', 'URaVjEezn_g', '8HwSu4o4sms'], 'https://youtube.com/@lucamarinoyt'],
  ['09', 'Beau Carter', ['OpAsaJbpHBI', 'sOvchiMbU3w', 'Ti2f8AIGLnA', 'oKDVhja_pZo'], 'https://youtube.com/@carterbeauyt'],
  ['11', 'Walter Wren', ['L7jb6996lSA', 'Wxuyo7onJSQ', 'hV54jFTwhdE', '8Sx7T_riJG8'], 'https://youtube.com/@walterwrenyt'],
  ['12', 'Norbert Daniels', ['kvHw4a9Ctuw', '3TLy5vjGVxE', 'zptKTVUzfBs', 'MgR6AuMEXg8'], 'https://youtube.com/@norbertdanielsyt1'],
  ['13', 'Lance Kavanaugh', ['5iiJ0Q4fdbY', 'zIroqrnr7zg', '3h0bNhc9dDU', '6YjlknhknXA', '9z_Yac96RRU'], 'https://youtube.com/@lancekavanaughyt'],
  ['14', 'The Untamed North', ['g255hPA4bLk', '5B7Yg1mh4aQ', 'BJFTd59LZ6I', 'hvxKKQgb4ds', 'mm44Vr_TFSY'], 'https://youtube.com/@northuntamed'],
  ['15', 'Confirmed Contact', ['yYht7-POB0k', '9VcDe_Oo3nY', 'yjSLFz0cU7E', 'LgKmrPWMrXM'], 'https://youtube.com/@confirmedcontact'],
  ['16', 'Sabariin Mohamd', ['b8gqKDWr4FY', 'PgWI4CpQpKk', 'hisECt9eBzo', 'Jq7zJResHK8'], 'https://youtube.com/@sabariinmohamd'],
  ['17', 'Malcolmverse', ['eTHUX2WeDcg', 'o92swnpaKNI', 'XinXr98pFN8', 'tFK4NC68nt0'], 'https://youtube.com/@malcolmverse'],
  ['18', 'Futurama Files', ['-ADZxwMBslg', 'avfBJNc32-U', 'TszEHKFvcII', 'GuLY05ipdZk'], 'https://youtube.com/@futuramafiles'],
  ['19', 'Pop Playback', ['NTRaA-80IYc', 'wN5x7EpGLBA', 'FUfECmsLsNk', 'uIvBPwUSuwA'], 'https://youtube.com/@popplayback00'],
  ['20', 'Frank Does Construction', ['sBxJpLV0dtw', 'Pv8UnEznzF8', 'zBl2l-rubYE', '4i0a-mLxRMc', '7mnVJgE7U0I'], 'https://youtube.com/@frankdoesconstruction'],
  ['21', "Frank's Land Report", ['xAdNwNpispQ', 'A329Nv57pSk', 'P73HhVM4Xec', 'LW2SfznzFtI'], 'https://youtube.com/@frankslandreport'],
  ['22', "Tom's Time Machine", ['R-yRP2_cgZA', 'LFAdrWmBiSs', 'qFWjTfSW4T0', 'R26TzLtNKCU'], 'https://youtube.com/@tomstimemachineyoutube'],
  ['23', "Ranger Reid's Report", ['BvlgeshqD20', 'yHlBtYl5-Bw', 'lEIoyqNjyFk', 'F8q3YuCxDbw'], 'https://youtube.com/@rangerreidsreport'],
  ['24', "Tom's BBQ Breakdown", ['QDiDowGai-0', 'w0Ir_SZ2zY4', '9eK67t9KFM8'], 'https://youtube.com/@tomsbbqbreakdown'],
  ['25', 'Rashad Abdul-Rahmaan', ['EcYEodoZGwI', 'H6KW5GULCis', 'GkowuEkXLVQ', 'VRL9q3k0m3o'], 'https://youtube.com/@rashadabdulrahmaan']
];

function readApiKey() {
  if (!fs.existsSync(ENV_PATH)) return '';
  const line = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/).find((item) => item.startsWith('YOUTUBE_API_KEY='));
  if (!line) return '';
  return line.slice('YOUTUBE_API_KEY='.length).trim().replace(/^["']|["']$/g, '');
}

function writeJson(fileName, value) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(path.join(DATA_DIR, fileName), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function decodeHtml(value = '') {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function readMetaContent(html, property) {
  const escapedProperty = property.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const propertyFirst = new RegExp(`<meta\\s+property="${escapedProperty}"\\s+content="([^"]*)"`, 'i');
  const contentFirst = new RegExp(`<meta\\s+content="([^"]*)"\\s+property="${escapedProperty}"`, 'i');
  const match = html.match(propertyFirst) || html.match(contentFirst);
  return match ? decodeHtml(match[1]).trim() : '';
}

async function fetchJson(url) {
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || `YouTube API request failed (${response.status})`);
  return body;
}

async function fetchChannels(apiKey) {
  const failed = [];
  const resolved = [];
  for (const [id, sourceLabel, channelUrl] of CHANNELS) {
    try {
      const handle = new URL(channelUrl).pathname.match(/@[^/]+/)?.[0];
      if (!handle) throw new Error('Handle missing');
      const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet&forHandle=${encodeURIComponent(handle.slice(1))}&maxResults=1&key=${encodeURIComponent(apiKey)}`;
      const body = await fetchJson(url);
      const channel = body.items?.[0];
      if (!channel) throw new Error('Channel not found');
      const thumbnails = channel.snippet?.thumbnails || {};
      const remoteAvatarUrl = thumbnails.high?.url || thumbnails.medium?.url || thumbnails.default?.url || '';
      if (!remoteAvatarUrl) throw new Error('Channel profile image unavailable');
      const { localUrl: avatarUrl } = await downloadAvatar(id, remoteAvatarUrl);
      resolved.push({
        id,
        sourceLabel,
        channelUrl,
        channelId: channel.id,
        title: channel.snippet.title,
        avatarUrl,
        remoteAvatarUrl,
        status: 'resolved'
      });
    } catch (error) {
      failed.push({ sourceLabel, reason: error.message });
      resolved.push({
        id,
        sourceLabel,
        channelUrl,
        channelId: '',
        title: '',
        avatarUrl: '',
        status: 'failed'
      });
    }
  }
  writeJson('channels.json', resolved);
  return failed;
}

async function fetchPublicChannel(id, sourceLabel, channelUrl) {
  const response = await fetch(channelUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; portfolio-metadata-fetcher/1.0)' },
    redirect: 'follow'
  });
  if (!response.ok) throw new Error(`Public channel page request failed (${response.status})`);

  const html = await response.text();
  const title = readMetaContent(html, 'og:title');
  const remoteAvatarUrl = readMetaContent(html, 'og:image');
  const canonical = html.match(/<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/channel\/([^"]+)"/i);

  if (!title || !remoteAvatarUrl) throw new Error('Public channel page did not expose title and avatar metadata');
  const { localUrl: avatarUrl } = await downloadAvatar(id, remoteAvatarUrl);

  return {
    id,
    sourceLabel,
    channelUrl,
    channelId: canonical ? canonical[1] : '',
    title,
    avatarUrl,
    remoteAvatarUrl,
    status: 'resolved-public'
  };
}

async function fetchPublicChannels() {
  const resolved = [];
  const failed = [];

  for (const [id, sourceLabel, channelUrl] of CHANNELS) {
    try {
      resolved.push(await fetchPublicChannel(id, sourceLabel, channelUrl));
    } catch (error) {
      failed.push({ sourceLabel, reason: error.message });
      resolved.push({
        id,
        sourceLabel,
        channelUrl,
        channelId: '',
        title: '',
        avatarUrl: '',
        status: 'failed'
      });
    }
  }

  writeJson('channels.json', resolved);
  return { resolved: resolved.length - failed.length, failed };
}

async function downloadAvatar(channelId, remoteAvatarUrl) {
  const localFileName = `${channelId}.jpg`;
  const localPath = path.join(AVATAR_DIR, localFileName);
  const localUrl = `data/youtube-avatars/${localFileName}`;

  if (fs.existsSync(localPath) && fs.statSync(localPath).size > 512) {
    return { localUrl, remoteAvatarUrl };
  }

  const response = await fetch(remoteAvatarUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; portfolio-channel-fetcher/1.0)' },
    redirect: 'follow'
  });
  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.startsWith('image/')) {
    throw new Error(`Channel profile image request failed (${response.status || 'network error'})`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 512) throw new Error('Channel profile image response was unexpectedly small');

  fs.mkdirSync(AVATAR_DIR, { recursive: true });
  fs.writeFileSync(localPath, buffer);
  return { localUrl, remoteAvatarUrl };
}

async function downloadThumbnail(videoId, remoteThumbnailUrl) {
  const localFileName = `${videoId}.jpg`;
  const localPath = path.join(THUMBNAIL_DIR, localFileName);
  const localUrl = `data/youtube-thumbnails/${localFileName}`;

  if (fs.existsSync(localPath) && fs.statSync(localPath).size > 1024) {
    return { localUrl, remoteThumbnailUrl };
  }

  const response = await fetch(remoteThumbnailUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; portfolio-thumbnail-fetcher/1.0)' },
    redirect: 'follow'
  });
  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.startsWith('image/')) {
    throw new Error(`Thumbnail image request failed (${response.status || 'network error'})`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 1024) throw new Error('Thumbnail image response was unexpectedly small');

  fs.mkdirSync(THUMBNAIL_DIR, { recursive: true });
  fs.writeFileSync(localPath, buffer);
  return { localUrl, remoteThumbnailUrl };
}

async function mapWithConcurrency(values, mapper, concurrency = 8) {
  const results = new Array(values.length);
  let nextIndex = 0;

  const workers = Array.from({ length: Math.min(concurrency, values.length) }, async () => {
    while (nextIndex < values.length) {
      const index = nextIndex++;
      results[index] = await mapper(values[index]);
    }
  });

  await Promise.all(workers);
  return results;
}

async function fetchThumbnails(apiKey) {
  const unavailable = [];
  const allIds = COLLECTIONS.flatMap(([, , ids]) => ids);
  const metadata = new Map();

  if (apiKey) {
    for (let i = 0; i < allIds.length; i += 50) {
      const batch = allIds.slice(i, i + 50);
      try {
        const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(batch.join(','))}&key=${encodeURIComponent(apiKey)}`;
        const body = await fetchJson(url);
        for (const item of body.items || []) metadata.set(item.id, item.snippet?.thumbnails || {});
      } catch (error) {
        batch.forEach((videoId) => unavailable.push({ videoId, reason: error.message }));
      }
    }
  }

  const sourceItems = COLLECTIONS.flatMap(([, sourceChannelRef, ids]) =>
    ids.map((videoId) => ({ sourceChannelRef, videoId }))
  );

  const resolvedItems = await mapWithConcurrency(sourceItems, async ({ videoId }) => {
      const thumbnails = metadata.get(videoId);
      const apiUrl = thumbnails?.maxres?.url || thumbnails?.standard?.url || thumbnails?.high?.url || thumbnails?.medium?.url || thumbnails?.default?.url;
      const remoteThumbnailUrl = apiUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      const apiResolved = Boolean(apiUrl);

      try {
        const { localUrl } = await downloadThumbnail(videoId, remoteThumbnailUrl);
        return {
          videoId,
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          thumbnailUrl: localUrl,
          remoteThumbnailUrl,
          status: apiResolved ? 'local-api-thumbnail' : 'local-public-thumbnail'
        };
      } catch (error) {
        unavailable.push({ videoId, reason: error.message });
        return {
          videoId,
          videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
          thumbnailUrl: '',
          remoteThumbnailUrl,
          status: 'failed'
        };
      }
  });

  const resolvedByVideoId = new Map(resolvedItems.map((item) => [item.videoId, item]));
  const collections = COLLECTIONS.map(([number, sourceChannelRef, ids]) => ({
    id: `collection-${number}`,
    sourceChannelRef,
    items: ids.map((videoId) => resolvedByVideoId.get(videoId))
  }));

  writeJson('thumbnails.json', collections);
  return unavailable;
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const apiKey = readApiKey();

  if (!apiKey) {
    const channelResult = await fetchPublicChannels();
    console.log(`Public channel metadata processed. Resolved: ${channelResult.resolved}; failed: ${channelResult.failed.length}.`);
    channelResult.failed.forEach(({ sourceLabel, reason }) => console.log(`- ${sourceLabel}: ${reason}`));
  } else {
    const failed = await fetchChannels(apiKey);
    console.log(`YouTube API channel metadata processed. Failed: ${failed.length}.`);
    failed.forEach(({ sourceLabel, reason }) => console.log(`- ${sourceLabel}: ${reason}`));
  }

  const unavailable = await fetchThumbnails(apiKey);
  console.log(`Thumbnail metadata processed. Unavailable items: ${unavailable.length}.`);
  unavailable.forEach(({ videoId, reason }) => console.log(`- ${videoId}: ${reason}`));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
