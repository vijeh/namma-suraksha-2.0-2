import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bgDir = path.join(__dirname, 'public', 'bg');
fs.mkdirSync(bgDir, { recursive: true });

// Real Bangalore/Karnataka historical photos from multiple CDN sources
const PHOTOS = [
    {
        file: 'dashboard.jpg',
        // Vidhana Soudha / Bangalore skyline
        urls: [
            'https://images.unsplash.com/photo-1596796675813-e67b8e75fb77?w=1920&q=80',
            'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1920&q=80',
        ]
    },
    {
        file: 'reports.jpg',
        // Historic palace / temple architecture
        urls: [
            'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1920&q=80',
            'https://images.unsplash.com/photo-1590766940554-7620af27e4b4?w=1920&q=80',
        ]
    },
    {
        file: 'emergency.jpg',
        // Fort / warrior heritage
        urls: [
            'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=1920&q=80',
            'https://images.unsplash.com/photo-1526711657229-e7e080ed7aa1?w=1920&q=80',
        ]
    },
    {
        file: 'community.jpg',
        // Lalbagh / park greenery
        urls: [
            'https://images.unsplash.com/photo-1622209374024-e70dae8e4e42?w=1920&q=80',
            'https://images.unsplash.com/photo-1586500036706-41963de24d8b?w=1920&q=80',
        ]
    },
    {
        file: 'analytics.jpg',
        // Bangalore city at night
        urls: [
            'https://images.unsplash.com/photo-1596786232430-04e5d83f03db?w=1920&q=80',
            'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=1920&q=80',
        ]
    },
    {
        file: 'map.jpg',
        // Aerial Bangalore
        urls: [
            'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1920&q=80',
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
        ]
    },
    {
        file: 'ai.jpg',
        // Mysore palace / Karnataka heritage lit up
        urls: [
            'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&q=80',
            'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1920&q=80',
        ]
    },
    {
        file: 'settings.jpg',
        // Lake / nature Karnataka  
        urls: [
            'https://images.unsplash.com/photo-1586500036706-41963de24d8b?w=1920&q=80',
            'https://images.unsplash.com/photo-1622209374024-e70dae8e4e42?w=1920&q=80',
        ]
    }
];

function download(url, dest) {
    return new Promise((resolve, reject) => {
        const proto = url.startsWith('https') ? https : http;
        const file = fs.createWriteStream(dest);
        const req = proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NammaSuraksha/2.0)' } }, res => {
            if (res.statusCode === 301 || res.statusCode === 302) {
                file.close();
                fs.unlinkSync(dest);
                return download(res.headers.location, dest).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) {
                file.close();
                fs.unlinkSync(dest);
                return reject(new Error(`HTTP ${res.statusCode}`));
            }
            res.pipe(file);
            file.on('finish', () => { file.close(); resolve(); });
        });
        req.on('error', err => { fs.unlink(dest, () => { }); reject(err); });
        req.setTimeout(15000, () => { req.destroy(); reject(new Error('Timeout')); });
    });
}

async function main() {
    for (const photo of PHOTOS) {
        const dest = path.join(bgDir, photo.file);
        if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) {
            console.log(`✅ Already exists: ${photo.file}`);
            continue;
        }
        let success = false;
        for (const url of photo.urls) {
            try {
                console.log(`⬇️  Downloading ${photo.file} from ${url.slice(0, 60)}...`);
                await download(url, dest);
                const size = fs.statSync(dest).size;
                if (size > 10000) {
                    console.log(`✅ ${photo.file} (${Math.round(size / 1024)}KB)`);
                    success = true;
                    break;
                } else {
                    console.log(`⚠️  File too small (${size}B), trying next URL...`);
                    fs.unlinkSync(dest);
                }
            } catch (e) {
                console.log(`❌ Failed: ${e.message}`);
            }
        }
        if (!success) console.log(`❌ Could not download ${photo.file}`);
    }
    console.log('\nDone! Check public/bg/ for downloaded images.');
}

main();
