// Run from any directory with node scripts/test-portfolio.cjs. No network required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const files = new Set(fs.readdirSync(root, { recursive: true }).map(file => file.split(path.sep).join('/')));
const checked = new Set();

function asset(url) {
    const file = url.split('?')[0];
    assert(files.has(file), 'Missing file or incorrect case for GitHub Pages: ' + file);
    assert(fs.statSync(path.join(root, file)).size, 'Empty file: ' + file);
    checked.add(file);
}

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Page IDs must be unique');
for (const [, target] of html.matchAll(/(?:src|href|srcset|data-preview)="([^"]+)"/g)) {
    if (target.startsWith('#')) assert(ids.includes(target.slice(1)), 'Broken link ' + target);
    else if (!/^[a-z]+:/i.test(target)) asset(target);
}
for (const [, target] of read('style.css').matchAll(/url\("(assets\/[^"]+)"\)/g)) asset(target);
for (const face of ['regular-400','solid-900','brands-400']) asset('assets/vendor/fontawesome/webfonts/fa-' + face + '.woff2');

function checkPreview(file) {
    asset(file);
    asset('assets/previews/' + file.replace(/\.(?:jpg|png)$/i, '.webp'));
}
for (const file of files) {
    if (/^[^/]*thumbnails?\/.*\.jpg$/i.test(file)) checkPreview(file);
}

const channels = require('../data/channels.json');
const reviews = require('../data/reviews.json');
const videos = require('../data/thumbnails.json').flatMap(collection => collection.items);
for (const channel of channels) {
    checkPreview(channel.avatarUrl);
    assert.match(channel.channelUrl, /^https:\/\/(?:www\.)?youtube\.com\//);
}
for (const review of reviews) {
    assert(channels.some(channel => channel.id === review.associatedChannelId), review.associatedChannel);
    assert(review.reviewText && review.rating > 0 && review.rating <= 5 && review.platform);
}
for (const video of videos) {
    asset(video.thumbnailUrl);
    assert.equal(new URL(video.videoUrl).searchParams.get('v'), video.videoId);
}
console.log('Verified %d local files, %d video links and %d review credits.', checked.size, videos.length, reviews.length);
