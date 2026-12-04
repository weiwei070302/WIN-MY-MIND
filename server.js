const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const INDEX_PATH = path.join(ROOT_DIR, 'index.html');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const ROUTE_SEO = {
  '/thu-vien': {
    title: 'Thư viện Tâm lý & Thang đo | Win My Mind',
    desc: 'Thư viện bài viết chuyên sâu về khoa học thần kinh và hệ thống 17 thang đo tâm lý chuẩn hóa tại Win My Mind.'
  },
  '/bai-viet': {
    title: 'Thư viện Bài viết Tâm lý & Khoa học Thần kinh | Win My Mind',
    desc: 'Đọc các bài viết chuyên sâu về vỏ não trước trán (PFC), gắn bó và điều hòa cảm xúc tại Win My Mind.'
  },
  '/thang-do': {
    title: 'Hệ thống Thang đo Tâm lý Chuẩn hóa | Win My Mind',
    desc: 'Khám phá 17 thang đo tâm lý chuẩn hóa (MBTI, Big Five, GAD-7, PHQ-9, PSS-10, Gắn bó, Tự trắc ẩn) tại Win My Mind.'
  },
  '/phong-lab-pfc': {
    title: 'Phòng lab Rèn luyện Vỏ não Trước trán (PFC) | Win My Mind',
    desc: 'Rèn luyện 4 năng lực điều hành cốt lõi (Trí nhớ làm việc, Ức chế nhiễu, Tốc độ, Linh hoạt) qua 10 cấp độ tại Win My Mind.'
  },
  '/cua-hang': {
    title: 'Cửa hàng Công cụ Thực hành & Sổ tay Tâm lý | Win My Mind',
    desc: 'Khám phá sổ tay theo dõi cảm xúc, thẻ bài nhận diện nhu cầu tâm lý và cẩm nang thực hành tại Win My Mind.'
  },
  '/ho-so': {
    title: 'Hồ sơ Cá nhân & Lịch sử Luyện tập | Win My Mind',
    desc: 'Theo dõi lịch sử làm thang đo tâm lý và tiến độ rèn luyện vỏ não trước trán (PFC) của bạn trên Win My Mind.'
  },
  '/bai-viet/vo-nao-truoc-tran-pfc-dieu-hoa-cam-xuc-va-su-tap-trung-nhu-the-nao': {
    title: 'Vỏ não trước trán (PFC) điều hòa cảm xúc và sự tập trung như thế nào? | Win My Mind',
    desc: 'Tìm hiểu cơ chế hãm phanh của thùy trán đối với hạch hạnh nhân (Amygdala) khi cơ thể đối diện áp lực.'
  },
  '/bai-viet/nhan-dien-4-kieu-gan-bo-o-nguoi-truong-thanh-trong-cac-moi-quan-he': {
    title: 'Nhận diện 4 kiểu gắn bó ở người trưởng thành trong các mối quan hệ | Win My Mind',
    desc: 'Vì sao có người luôn lo âu sợ bị bỏ rơi, trong khi người khác lại thu mình khi mối quan hệ trở nên sâu sắc?'
  },
  '/bai-viet/ky-thuat-hit-tho-sinh-ly-physiological-sigh-ha-nhip-tim-trong-60-giay': {
    title: 'Kỹ thuật Hít thở Sinh lý (Physiological Sigh) hạ nhịp tim trong 60 giây | Win My Mind',
    desc: 'Nghiên cứu từ Đại học Stanford về cách hai nhịp hít vào liên tiếp giúp mở rộng phế nang và kích hoạt dây thần kinh phế vị.'
  }
};

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectServerSEO(html, pathname, hostHeader) {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const origin = hostHeader && !hostHeader.startsWith('localhost') && !hostHeader.startsWith('127.0.0.1')
    ? `https://${hostHeader}`
    : 'https://winmymind.com';
  const fullUrl = `${origin}${cleanPath}`;

  let meta = ROUTE_SEO[cleanPath];
  if (!meta && cleanPath.startsWith('/thang-do/')) {
    const scaleId = cleanPath.slice('/thang-do/'.length).toUpperCase();
    meta = {
      title: `Thang đo ${scaleId} — Đánh giá Tâm lý Chuẩn hóa | Win My Mind`,
      desc: `Thực hiện thang đo tâm lý chuẩn hóa ${scaleId} và nhận báo cáo phân tích chi tiết tại Win My Mind.`
    };
  } else if (!meta && cleanPath.startsWith('/phong-lab-pfc/')) {
    const gameId = cleanPath.slice('/phong-lab-pfc/'.length).toUpperCase();
    meta = {
      title: `Bài tập ${gameId} — Phòng lab PFC 10 Cấp độ | Win My Mind`,
      desc: `Luyện tập vỏ não trước trán (PFC) với bài tập ${gameId} tại Win My Mind.`
    };
  } else if (!meta && cleanPath.startsWith('/bai-viet/')) {
    const slugTitle = cleanPath.slice('/bai-viet/'.length).replace(/-/g, ' ');
    meta = {
      title: `${slugTitle} | Win My Mind`,
      desc: 'Đọc bài viết chuyên sâu về tâm lý học và khoa học thần kinh tại Win My Mind.'
    };
  }

  let out = html;
  const gscCode = (process.env.GSC_VERIFICATION || '').trim();
  if (gscCode) {
    out = out.replace(
      /<meta name="google-site-verification" content="[^"]*" id="gsc-meta-tag" \/>/,
      `<meta name="google-site-verification" content="${escapeHtmlAttr(gscCode)}" id="gsc-meta-tag" />`
    );
  }
  if (meta) {
    const t = escapeHtmlAttr(meta.title);
    const d = escapeHtmlAttr(meta.desc);
    const u = escapeHtmlAttr(fullUrl);
    out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`);
    out = out.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${d}" />`);
    out = out.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`);
    out = out.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`);
    out = out.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${u}" />`);
    out = out.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${u}" />`);
  }
  return out;
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  let filePath = pathname === '/' ? INDEX_PATH : path.join(ROOT_DIR, pathname);
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stat) => {
    const isSpaFallback = err || !stat.isFile();
    if (isSpaFallback) {
      filePath = INDEX_PATH;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': contentType };
    if (ext === '.html') {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    }
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error');
        return;
      }
      if (filePath === INDEX_PATH) {
        const html = injectServerSEO(data.toString('utf8'), pathname, req.headers.host);
        res.writeHead(200, headers);
        res.end(html);
        return;
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Win My Mind server listening on http://0.0.0.0:${PORT}`);
});
