// Optional local publishing tool. The browser and GitHub Pages need no dependencies.
// Keep the source image tree intact and write only to assets/previews.
const path = require('node:path');
const fs = require('node:fs');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');

async function preview(relative, width, quality) {
    const output = path.join(root, 'assets/previews', relative.replace(/\.(?:png|jpg)$/i, '.webp'));
    fs.mkdirSync(path.dirname(output), { recursive: true });
    await sharp(path.join(root, relative))
        .resize({ width, withoutEnlargement: true })
        .webp({ quality })
        .toFile(output);
}

async function run() {
    const galleries = fs.readdirSync(root).filter(name => /thumbnails?$/i.test(name));
    for (const folder of galleries) {
        for (const file of fs.readdirSync(path.join(root, folder))) {
            if (/\.jpg$/i.test(file)) await preview(path.join(folder, file), 800, 86);
        }
    }
    for (const file of fs.readdirSync(path.join(root, 'data/youtube-avatars'))) {
        if (/\.jpg$/i.test(file)) await preview(path.join('data/youtube-avatars', file), 120, 86);
    }
    for (const id of [1, 2, 3]) await preview('images/testthumb' + id + '.jpg', 1320, 86);
    await preview('images/retouch-characterr.jpg', 1920, 88);
    await preview('images/my-pic.jpg', 128, 87);
    await preview('images/pprofilee.png', 1280, 91);
}

run().catch(error => { console.error(error); process.exitCode = 1; });
