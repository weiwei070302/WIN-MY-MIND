const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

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
  '/': {
    title: 'Win My Mind — Trung tâm Tâm lý Học & Luyện tập PFC',
    desc: 'Khám phá hệ thống 17 thang đo tâm lý chuẩn hóa, thư viện khoa học thần kinh và phòng lab rèn luyện 4 trụ cột vỏ não trước trán (PFC) 10 cấp độ.',
    keywords: 'Win My Mind, tâm lý học, thang đo tâm lý, MBTI, GAD-7, PHQ-9, vỏ não trước trán, PFC, rèn luyện nhận thức'
  },
  '/thu-vien': {
    title: 'Thư viện Tâm lý & Thang đo | Win My Mind',
    desc: 'Thư viện bài viết chuyên sâu về khoa học thần kinh và hệ thống 17 thang đo tâm lý chuẩn hóa tại Win My Mind.',
    keywords: 'thư viện tâm lý, thang đo tâm lý, khoa học thần kinh, Win My Mind'
  },
  '/bai-viet': {
    title: 'Thư viện Bài viết Tâm lý & Khoa học Thần kinh | Win My Mind',
    desc: 'Đọc các bài viết chuyên sâu về vỏ não trước trán (PFC), gắn bó và điều hòa cảm xúc tại Win My Mind.',
    keywords: 'bài viết tâm lý, khoa học thần kinh, vỏ não trước trán, điều hòa cảm xúc'
  },
  '/thang-do': {
    title: 'Hệ thống 17 Thang đo Tâm lý Chuẩn hóa | Win My Mind',
    desc: 'Khám phá 17 thang đo tâm lý chuẩn hóa (MBTI, Big Five, GAD-7, PHQ-9, PSS-10, DASS, Gắn bó, Tự trắc ẩn) tại Win My Mind.',
    keywords: 'thang đo tâm lý chuẩn hóa, trắc nghiệm tâm lý, MBTI, Big Five, GAD-7, PHQ-9, PSS-10, ECR-S'
  },
  '/phong-lab-pfc': {
    title: 'Phòng lab Rèn luyện Vỏ não Trước trán (PFC) | Win My Mind',
    desc: 'Rèn luyện 4 năng lực điều hành cốt lõi (Trí nhớ làm việc, Ức chế nhiễu, Tốc độ, Linh hoạt) qua 10 cấp độ tại Win My Mind.',
    keywords: 'phòng lab PFC, luyện tập vỏ não trước trán, N-Back, Stroop, Flanker, Schulte, rèn luyện trí nhớ'
  },
  '/mini-game': {
    title: 'Mini-Game Khám Phá Tâm Lý Nhẹ Nhàng | Win My Mind',
    desc: '4 mini-game tương tác giải trí — khám phá phản xạ ngôn ngữ, biểu tượng đời thực và ấn tượng đầu tiên tại Win My Mind.',
    keywords: 'mini-game tâm lý, giải trí khám phá bản thân, ghép từ, mật mã biểu tượng, Win My Mind'
  },
  '/cua-hang': {
    title: 'Cửa hàng Công cụ Thực hành & Sổ tay Tâm lý | Win My Mind',
    desc: 'Khám phá sổ tay theo dõi cảm xúc, thẻ bài nhận diện nhu cầu tâm lý và cẩm nang thực hành tại Win My Mind.',
    keywords: 'cửa hàng tâm lý, sổ tay cảm xúc, thẻ bài trị liệu, Win My Mind'
  },
  '/founder': {
    title: 'Nhà sáng lập Win My Mind — Câu chuyện & Sứ mệnh | Win My Mind',
    desc: 'Tìm hiểu câu chuyện Nhà sáng lập Win My Mind — hành trình kiến tạo không gian tâm lý học chuẩn hóa, trị liệu CBT và rèn luyện Vỏ não Trước trán (PFC) dựa trên khoa học & thấu cảm.',
    keywords: 'nhà sáng lập Win My Mind, founder Win My Mind, câu chuyện sáng lập, tâm lý học khoa học, rèn luyện vỏ não trước trán'
  },
  '/ho-so': {
    title: 'Hồ sơ Cá nhân & Lịch sử Luyện tập | Win My Mind',
    desc: 'Theo dõi lịch sử làm thang đo tâm lý và tiến độ rèn luyện vỏ não trước trán (PFC) của bạn trên Win My Mind.',
    keywords: 'hồ sơ cá nhân, lịch sử thang đo, tiến độ PFC, Win My Mind'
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

const SCALE_SEO = {
  bigfive: {
    title: 'Big Five (BFI-10) — Trắc nghiệm 5 Yếu tố Nhân cách | Win My Mind',
    desc: 'Đánh giá 5 chiều kích nhân cách cốt lõi (Cởi mở, Tận tâm, Hướng ngoại, Dễ chịu, Nhạy cảm cảm xúc) theo chuẩn tâm lý học hiện đại.',
    keywords: 'Big Five, BFI-10, 5 yếu tố nhân cách, trắc nghiệm tính cách'
  },
  attachment: {
    title: 'Attachment Style (ECR-S) — Trắc nghiệm Phong cách Gắn bó | Win My Mind',
    desc: 'Khám phá kiểu gắn bó của bạn trong các mối quan hệ thân mật (An toàn, Lo âu, Né tránh) dựa trên thang đo ECR-S.',
    keywords: 'Attachment Style, ECR-S, phong cách gắn bó, tâm lý mối quan hệ'
  },
  eq: {
    title: 'Emotional Intelligence (WLEIS) — Đánh giá Trí tuệ Cảm xúc | Win My Mind',
    desc: 'Đo lường năng lực nhận diện, thấu hiểu và điều tiết cảm xúc của bản thân và người khác theo thang đo WLEIS.',
    keywords: 'EQ, WLEIS, trí tuệ cảm xúc, trắc nghiệm EQ'
  },
  scs: {
    title: 'Self-Compassion (SCS-SF) — Thang đo Lòng Tự Trắc Ẩn | Win My Mind',
    desc: 'Đánh giá mức độ tử tế với bản thân, chánh niệm và kết nối nhân tính chung theo thang đo Self-Compassion Scale.',
    keywords: 'Self-Compassion, SCS-SF, lòng tự trắc ẩn, chánh niệm'
  },
  rosenberg: {
    title: 'Self-Esteem (Rosenberg RSES) — Thang đo Lòng Tự Trọng | Win My Mind',
    desc: 'Đánh giá mức độ tự trọng và giá trị bản thân bằng thang đo chuẩn quốc tế Rosenberg Self-Esteem Scale.',
    keywords: 'Rosenberg RSES, lòng tự trọng, Self-Esteem, trắc nghiệm tâm lý'
  },
  mbti: {
    title: 'MBTI — Trắc nghiệm 16 Nhóm Tính cách (20 câu) | Win My Mind',
    desc: 'Khám phá nhóm tính cách MBTI (INTJ, INFP, ENFJ, ISTJ...) kèm phân tích nghề nghiệp, điểm mạnh và minh họa mèo MBTI.',
    keywords: 'MBTI, 16 nhóm tính cách, trắc nghiệm MBTI, khám phá bản thân'
  },
  gad7: {
    title: 'GAD-7 — Thang đo Sàng lọc Lo âu Lan tỏa | Win My Mind',
    desc: 'Sàng lọc nhanh mức độ rối loạn lo âu lan tỏa trong 2 tuần qua theo chuẩn lâm sàng GAD-7.',
    keywords: 'GAD-7, sàng lọc lo âu, rối loạn lo âu, thang đo tâm lý'
  },
  phq9: {
    title: 'PHQ-9 — Thang đo Sàng lọc Trầm cảm | Win My Mind',
    desc: 'Đánh giá mức độ triệu chứng trầm cảm theo 9 tiêu chí lâm sàng PHQ-9 và nhận gợi ý chăm sóc sức khỏe tinh thần.',
    keywords: 'PHQ-9, sàng lọc trầm cảm, sức khỏe tinh thần, thang đo tâm lý'
  },
  pss10: {
    title: 'PSS-10 — Thang đo Căng thẳng Cảm nhận (Stress) | Win My Mind',
    desc: 'Đo lường mức độ căng thẳng (stress) mà bạn cảm nhận trong cuộc sống hàng tháng qua theo thang đo PSS-10.',
    keywords: 'PSS-10, đánh giá stress, căng thẳng cảm nhận, thang đo tâm lý'
  },
  burnout: {
    title: 'Burnout Assessment (CBI) — Đánh giá Kiệt sức Nghề nghiệp & Cá nhân | Win My Mind',
    desc: 'Nhận diện dấu hiệu kiệt sức thể chất và tinh thần (Burnout) dựa trên Copenhagen Burnout Inventory.',
    keywords: 'Burnout, CBI, kiệt sức nghề nghiệp, kiệt sức tinh thần'
  },
  erq: {
    title: 'ERQ-10 — Thang đo Chiến lược Điều hòa Cảm xúc | Win My Mind',
    desc: 'Tìm hiểu xu hướng Tái đánh giá nhận thức hay Kìm nén biểu lộ cảm xúc của bạn qua thang đo ERQ-10.',
    keywords: 'ERQ-10, điều hòa cảm xúc, tái đánh giá nhận thức, tâm lý học'
  },
  cog_wm: {
    title: 'Working Memory — Lượng giá Trí nhớ Làm việc | Win My Mind',
    desc: 'Đánh giá khả năng lưu giữ và xử lý thông tin tức thời của vỏ não trước trán (PFC).',
    keywords: 'Working Memory, trí nhớ làm việc, đánh giá nhận thức, PFC'
  },
  cog_stroop: {
    title: 'Stroop Test — Kiểm soát Ức chế Xung đột Nhận thức | Win My Mind',
    desc: 'Đo tốc độ phản ứng và năng lực ức chế nhiễu thông tin bằng bài kiểm tra Stroop chuẩn khoa học thần kinh.',
    keywords: 'Stroop Test, ức chế nhiễu, kiểm soát nhận thức, PFC'
  },
  cog_nback: {
    title: 'N-Back Task — Cập nhật Bộ nhớ Liên tục | Win My Mind',
    desc: 'Đánh giá trí nhớ làm việc không gian và khả năng cập nhật thông tin liên tục theo mô hình N-Back.',
    keywords: 'N-Back, trí nhớ làm việc, luyện tập não bộ, PFC'
  },
  cog_rt: {
    title: 'Reaction Time — Lượng giá Tốc độ Phản xạ & Xử lý | Win My Mind',
    desc: 'Đo thời gian phản xạ thị giác và tốc độ xử lý tín hiệu thần kinh của bạn.',
    keywords: 'Reaction Time, tốc độ phản xạ, xử lý thông tin, nhận thức'
  },
  cog_att: {
    title: 'Attention Test — Đánh giá Chú ý Bền vững & Chọn lọc | Win My Mind',
    desc: 'Kiểm tra khả năng duy trì sự tập trung và lọc bỏ yếu tố gây xao nhãng.',
    keywords: 'Attention Test, sự tập trung, chú ý chọn lọc, PFC'
  },
  cog_flex: {
    title: 'Cognitive Flexibility — Đánh giá Linh hoạt Nhận thức | Win My Mind',
    desc: 'Đo lường khả năng chuyển đổi quy tắc tư duy nhanh chóng và thích nghi trước tình huống mới.',
    keywords: 'Cognitive Flexibility, linh hoạt nhận thức, chức năng điều hành, PFC'
  }
};

const PFC_GAME_SEO = {
  'wm-nback': {
    title: 'N-Back (Trí nhớ Vị trí) — Phòng lab PFC 10 Cấp độ | Win My Mind',
    desc: 'Rèn luyện trí nhớ làm việc không gian (Working Memory) qua 10 cấp độ từ dễ đến nâng cao tại Phòng lab PFC.'
  },
  'wm-corsi': {
    title: 'Corsi Block (Chuỗi khối Không gian) — Phòng lab PFC | Win My Mind',
    desc: 'Luyện tập ghi nhớ chuỗi vị trí không gian tuần tự để tăng cường sức chứa vỏ não trước trán.'
  },
  'inh-flanker': {
    title: 'Flanker (Lọc nhiễu Mũi tên) — Phòng lab PFC | Win My Mind',
    desc: 'Rèn luyện khả năng ức chế thông tin gây nhiễu xung quanh và tập trung vào mục tiêu chính.'
  },
  'inh-stroop': {
    title: 'Stroop (Đọc màu chữ) — Phòng lab PFC | Win My Mind',
    desc: 'Tăng cường khả năng kiểm soát xung đột nhận thức giữa nghĩa từ và màu sắc hiển thị.'
  },
  'inh-gonogo': {
    title: 'Go / No-Go (Kiểm soát Xung động) — Phòng lab PFC | Win My Mind',
    desc: 'Luyện tập phản xạ nhanh đúng lúc và phanh kịp thời trước tín hiệu nhiễu.'
  },
  'spd-schulte': {
    title: 'Bảng Schulte (Tìm số Tốc độ) — Phòng lab PFC | Win My Mind',
    desc: 'Mở rộng trường nhìn ngoại vi và tăng tốc độ quét thị giác, xử lý thông tin.'
  },
  'spd-symbol': {
    title: 'Mã hóa Ký hiệu Tốc độ (SDMT) — Phòng lab PFC | Win My Mind',
    desc: 'Rèn luyện tốc độ xử lý thị giác và ánh xạ ký hiệu – con số theo chuẩn thần kinh học.'
  },
  'flx-tmt': {
    title: 'Nối điểm Số – Chữ (TMT-B) — Phòng lab PFC | Win My Mind',
    desc: 'Rèn luyện khả năng chuyển đổi linh hoạt giữa hai chuỗi tư duy Số và Chữ cái.'
  },
  'flx-switch': {
    title: 'Task Switching (Chẵn/Lẻ & In/Thường) — Phòng lab PFC | Win My Mind',
    desc: 'Luyện tập chuyển đổi quy tắc phân loại tức thời để nâng cao độ dẻo dai nhận thức.'
  }
};

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getOriginFromHost(hostHeader) {
  return hostHeader && !hostHeader.startsWith('localhost') && !hostHeader.startsWith('127.0.0.1')
    ? `https://${hostHeader}`
    : 'https://winmymind.com';
}

function slugifyVi(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'bai-viet';
}

function stripHtmlText(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function decodeFirestoreVal(val) {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map(decodeFirestoreVal);
  }
  if ('mapValue' in val) {
    const obj = {};
    const fields = val.mapValue.fields || {};
    Object.keys(fields).forEach(k => {
      obj[k] = decodeFirestoreVal(fields[k]);
    });
    return obj;
  }
  return undefined;
}

const FIRESTORE_BASE_URL = 'https://firestore.googleapis.com/v1/projects/win-my-mind/databases/(default)/documents/public_site';
const FIRESTORE_DOC_URL = `${FIRESTORE_BASE_URL}/main_config`;
let cachedArticles = [];
let cachedSiteConfig = null;
let cachedProducts = [];
let lastArticlesFetchTs = 0;
let inflightArticlesPromise = null;

function fetchJsonGet(url, timeoutMs = 4000) {
  return new Promise((resolve) => {
    const req = https.get(url, { timeout: timeoutMs }, (resp) => {
      if (resp.statusCode !== 200) {
        resp.resume();
        resolve(null);
        return;
      }
      let raw = '';
      resp.setEncoding('utf8');
      resp.on('data', chunk => { raw += chunk; });
      resp.on('end', () => {
        try {
          resolve(JSON.parse(raw));
        } catch (e) {
          resolve(null);
        }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => { resolve(null); });
  });
}

function fetchFirestoreArticles() {
  if (inflightArticlesPromise) return inflightArticlesPromise;
  inflightArticlesPromise = (async () => {
    try {
      const parsed = await fetchJsonGet(FIRESTORE_DOC_URL, 12000);
      if (!parsed || !parsed.fields) return cachedArticles;
      if (parsed.fields.siteConfig) {
        const sc = decodeFirestoreVal(parsed.fields.siteConfig);
        if (sc && typeof sc === 'object') {
          cachedSiteConfig = { ...(cachedSiteConfig || {}), ...sc };
        }
      }
      if (parsed.fields.productsList) {
        const prods = decodeFirestoreVal(parsed.fields.productsList);
        if (Array.isArray(prods) && prods.length) {
          cachedProducts = prods;
        }
      }
      if (decodeFirestoreVal(parsed.fields.hasExtraSiteConfig)) {
        try {
          const exDoc = await fetchJsonGet(`${FIRESTORE_BASE_URL}/site_extra_config`, 8000);
          const exSc = exDoc && exDoc.fields && exDoc.fields.extraSiteConfig
            ? decodeFirestoreVal(exDoc.fields.extraSiteConfig)
            : null;
          if (exSc && typeof exSc === 'object') {
            cachedSiteConfig = { ...(cachedSiteConfig || {}), ...exSc };
          }
        } catch (exErr) {}
      }
      const listVal = parsed.fields.articlesList;
      const decoded = decodeFirestoreVal(listVal);
      if (Array.isArray(decoded) && decoded.length) {
        cachedArticles = decoded;
        lastArticlesFetchTs = Date.now();
        return cachedArticles;
      }
      const shardCount = Number(decodeFirestoreVal(parsed.fields.articlesShardCount) || 0);
      if (shardCount > 0) {
        const shardDocs = await Promise.all(
          Array.from({ length: shardCount }, (_, idx) =>
            fetchJsonGet(`${FIRESTORE_BASE_URL}/articles_shard_${idx}`, 8000)
          )
        );
        const merged = [];
        shardDocs.forEach(doc => {
          const items = doc && doc.fields && decodeFirestoreVal(doc.fields.items);
          if (Array.isArray(items)) merged.push(...items);
        });
        if (merged.length) {
          await Promise.all(merged.map(async (art) => {
            try {
              if (art && art.__bodyChunks > 0 && art.__bodyChunkKey) {
                const partDocs = await Promise.all(
                  Array.from({ length: art.__bodyChunks }, (_, cIdx) =>
                    fetchJsonGet(`${FIRESTORE_BASE_URL}/article_body_${art.__bodyChunkKey}_${cIdx}`, 8000)
                  )
                );
                art.body = partDocs.map(p => (p && p.fields && p.fields.part ? (decodeFirestoreVal(p.fields.part) || '') : '')).join('');
                delete art.__bodyChunks;
                delete art.__bodyChunkKey;
              }
              if (art && art.__bodyZhChunks > 0 && art.__bodyZhChunkKey) {
                const zhDocs = await Promise.all(
                  Array.from({ length: art.__bodyZhChunks }, (_, cIdx) =>
                    fetchJsonGet(`${FIRESTORE_BASE_URL}/article_bodyzh_${art.__bodyZhChunkKey}_${cIdx}`, 8000)
                  )
                );
                art.bodyZh = zhDocs.map(p => (p && p.fields && p.fields.part ? (decodeFirestoreVal(p.fields.part) || '') : '')).join('');
                delete art.__bodyZhChunks;
                delete art.__bodyZhChunkKey;
              }
            } catch (chunkErr) {}
          }));
          cachedArticles = merged;
          lastArticlesFetchTs = Date.now();
        }
      }
    } catch (e) {}
    return cachedArticles;
  })().finally(() => {
    inflightArticlesPromise = null;
  });
  return inflightArticlesPromise;
}

async function getArticlesCached() {
  const now = Date.now();
  if (cachedArticles.length && now - lastArticlesFetchTs < 60000) {
    return cachedArticles;
  }
  return fetchFirestoreArticles();
}

function findArticleBySlug(articles, rawSlug) {
  const target = slugifyVi(rawSlug);
  const exact = articles.find((a) => {
    const s = (a && a.slug && String(a.slug).trim()) ? slugifyVi(a.slug) : slugifyVi(a && a.title);
    return s === target;
  });
  if (exact) return exact;
  if (/^\d+$/.test(rawSlug)) {
    const idx = parseInt(rawSlug, 10);
    if (idx >= 0 && idx < articles.length) return articles[idx];
  }
  return null;
}

function buildSitemapXml(origin) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/thang-do', changefreq: 'weekly', priority: '0.95' },
    { loc: '/phong-lab-pfc', changefreq: 'weekly', priority: '0.95' },
    { loc: '/mini-game', changefreq: 'weekly', priority: '0.9' },
    { loc: '/bai-viet', changefreq: 'daily', priority: '0.95' },
    { loc: '/thu-vien', changefreq: 'weekly', priority: '0.85' },
    { loc: '/cua-hang', changefreq: 'weekly', priority: '0.8' },
    { loc: '/founder', changefreq: 'monthly', priority: '0.85' },
    { loc: '/ho-so', changefreq: 'monthly', priority: '0.6' }
  ];

  Object.keys(SCALE_SEO).forEach(id => {
    urls.push({ loc: `/thang-do/${id}`, changefreq: 'weekly', priority: '0.9' });
  });
  Object.keys(PFC_GAME_SEO).forEach(slug => {
    urls.push({ loc: `/phong-lab-pfc/${slug}`, changefreq: 'weekly', priority: '0.85' });
  });
  const seenArticleLocs = new Set();
  Object.keys(ROUTE_SEO).forEach(route => {
    if (route.startsWith('/bai-viet/')) {
      seenArticleLocs.add(route);
      urls.push({ loc: route, changefreq: 'weekly', priority: '0.85' });
    }
  });
  cachedArticles.forEach(art => {
    const s = (art && art.slug && String(art.slug).trim()) ? slugifyVi(art.slug) : slugifyVi(art && art.title);
    const loc = `/bai-viet/${s}`;
    if (!seenArticleLocs.has(loc)) {
      seenArticleLocs.add(loc);
      urls.push({ loc, changefreq: 'weekly', priority: '0.85' });
    }
  });

  const items = urls.map(u => `  <url>
    <loc>${escapeHtmlAttr(origin + u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>
`;
}

function injectServerSEO(html, pathname, hostHeader, matchedArticle = null) {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const origin = getOriginFromHost(hostHeader);
  const fullUrl = `${origin}${cleanPath}`;

  let meta = ROUTE_SEO[cleanPath];
  let ogType = 'website';
  let ogImage = '';

  if (cleanPath === '/founder') {
    ogType = 'profile';
    const sc = cachedSiteConfig || {};
    const fName = stripHtmlText(sc.founderName || '') || 'Nhà sáng lập Win My Mind';
    const fRole = stripHtmlText(sc.founderRole || '') || 'Người kiến tạo không gian Tâm lý học & Rèn luyện Não bộ dựa trên Khoa học';
    const fStoryText = stripHtmlText(sc.founderStory || '');
    const fExtraKw = String(sc.founderSeoKeywords || '').trim();
    const fNameAscii = fName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
    const fDesc = `${fName} — ${fRole}.${fStoryText ? ' ' + fStoryText : ''}`.slice(0, 165);
    const fKw = [fName, (fNameAscii !== fName ? fNameAscii : ''), fExtraKw, 'nhà sáng lập Win My Mind', 'founder Win My Mind', 'Win My Mind'].filter(Boolean).join(', ');
    const rawPhoto = String(sc.founderPhotoUrl || '').trim();
    if (/^https?:\/\//i.test(rawPhoto)) {
      ogImage = rawPhoto;
    } else {
      ogImage = `${origin}/og-default-cover.png`;
    }
    meta = {
      title: `${fName} — Nhà sáng lập Win My Mind | Win My Mind`,
      desc: fDesc,
      keywords: fKw
    };
  } else if (matchedArticle && cleanPath.startsWith('/bai-viet/')) {
    ogType = 'article';
    const artTitle = (matchedArticle.metaTitle || '').trim() || matchedArticle.title || 'Bài viết Tâm lý';
    const rawDesc = (matchedArticle.metaDesc || '').trim()
      || stripHtmlText(matchedArticle.summary)
      || stripHtmlText(matchedArticle.body);
    const artDesc = rawDesc ? rawDesc.slice(0, 165) : 'Đọc bài viết chuyên sâu về tâm lý học và khoa học thần kinh tại Win My Mind.';
    const artKw = (matchedArticle.keywords || '').trim() || `${matchedArticle.cat || 'Tâm lý học'}, ${artTitle}, Win My Mind`;
    const artSlug = (matchedArticle.slug && String(matchedArticle.slug).trim()) ? slugifyVi(matchedArticle.slug) : slugifyVi(matchedArticle.title);
    const rawCover = String(matchedArticle.cover || '').trim();
    if (/^https?:\/\//i.test(rawCover)) {
      ogImage = rawCover;
    } else if (/^data:image\//i.test(rawCover)) {
      const covTail = rawCover.slice(-12).replace(/[^a-zA-Z0-9]/g, '') || '0';
      ogImage = `${origin}/og-image/${artSlug}.jpg?v=${rawCover.length}_${covTail}`;
    } else {
      ogImage = `${origin}/og-default-cover.png`;
    }
    meta = {
      title: `${artTitle} | Win My Mind`,
      desc: artDesc,
      keywords: artKw
    };
  } else if (!meta && cleanPath.startsWith('/thang-do/')) {
    const rawId = cleanPath.slice('/thang-do/'.length);
    const scaleKey = rawId.toLowerCase();
    meta = SCALE_SEO[scaleKey] || {
      title: `Thang đo ${rawId.toUpperCase()} — Đánh giá Tâm lý Chuẩn hóa | Win My Mind`,
      desc: `Thực hiện thang đo tâm lý chuẩn hóa ${rawId.toUpperCase()} và nhận báo cáo phân tích chi tiết tại Win My Mind.`,
      keywords: `${rawId}, thang đo tâm lý, trắc nghiệm tâm lý, Win My Mind`
    };
  } else if (!meta && cleanPath.startsWith('/phong-lab-pfc/')) {
    const rawSlug = cleanPath.slice('/phong-lab-pfc/'.length).toLowerCase().replace(/_/g, '-');
    meta = PFC_GAME_SEO[rawSlug] || {
      title: `Bài tập ${rawSlug.toUpperCase()} — Phòng lab PFC 10 Cấp độ | Win My Mind`,
      desc: `Luyện tập vỏ não trước trán (PFC) với bài tập ${rawSlug.toUpperCase()} tại Win My Mind.`,
      keywords: `${rawSlug}, phòng lab PFC, rèn luyện não bộ, Win My Mind`
    };
  } else if (!meta && cleanPath.startsWith('/bai-viet/')) {
    const rawSlug = cleanPath.slice('/bai-viet/'.length).replace(/-/g, ' ');
    const prettyTitle = rawSlug ? rawSlug.charAt(0).toUpperCase() + rawSlug.slice(1) : 'Bài viết Tâm lý';
    meta = {
      title: `${prettyTitle} | Win My Mind`,
      desc: 'Đọc bài viết chuyên sâu về tâm lý học và khoa học thần kinh tại Win My Mind.',
      keywords: `${prettyTitle}, bài viết tâm lý, Win My Mind`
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
    if (meta.keywords) {
      out = out.replace(/<meta name="keywords" content="[^"]*" \/>/, `<meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`);
    }
    out = out.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${t}" />`);
    out = out.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${d}" />`);
    out = out.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${u}" />`);
    out = out.replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${ogType}" />`);
    if (ogImage) {
      out = out.replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`);
    }
    out = out.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${u}" />`);
  }
  if (cleanPath === '/founder') {
    const sc = cachedSiteConfig || {};
    const fName = stripHtmlText(sc.founderName || '') || 'Nhà sáng lập Win My Mind';
    const fRole = stripHtmlText(sc.founderRole || '') || 'Người kiến tạo không gian Tâm lý học & Rèn luyện Não bộ dựa trên Khoa học';
    const fQuoteText = stripHtmlText(sc.founderQuote || '');
    const fStoryFull = stripHtmlText(sc.founderStory || '');
    const fStoryText = fStoryFull.slice(0, 280);
    const fLetterText = stripHtmlText(sc.founderLetter || '');
    const fNameAscii = fName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
    const altNamesRaw = String(sc.founderSeoKeywords || '').split(',').map(x => x.trim()).filter(Boolean);
    const altNames = [...new Set([...(fNameAscii !== fName ? [fNameAscii] : []), ...altNamesRaw])];
    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: `${origin}/founder`,
      mainEntity: {
        '@type': 'Person',
        name: fName,
        ...(altNames.length ? { alternateName: altNames } : {}),
        jobTitle: fRole,
        ...(fStoryText ? { description: fStoryText } : {}),
        url: `${origin}/founder`,
        worksFor: { '@type': 'Organization', name: 'Win My Mind', url: origin }
      }
    };
    const safeSchema = JSON.stringify(personSchema).replace(/<\/script/gi, '<\\/script');
    out = out.replace('</head>', `  <script type="application/ld+json">${safeSchema}</script>\n</head>`);
    const ssrFounderHtml = `<div id="founder-page-root"><article style="max-width:860px;margin:0 auto;padding:24px;"><h1>${escapeHtmlAttr(fName)}</h1><p>${escapeHtmlAttr(fRole)}</p>${fQuoteText ? `<blockquote>${escapeHtmlAttr(fQuoteText)}</blockquote>` : ''}${fStoryFull ? `<p>${escapeHtmlAttr(fStoryFull)}</p>` : ''}${fLetterText ? `<p>${escapeHtmlAttr(fLetterText)}</p>` : ''}${altNames.length ? `<p>${escapeHtmlAttr(altNames.join(' · '))}</p>` : ''}</article></div>`;
    out = out.replace('<div id="founder-page-root"></div>', ssrFounderHtml);
  }
  if (matchedArticle) {
    const safeJson = JSON.stringify(matchedArticle).replace(/<\/script/gi, '<\\/script');
    out = out.replace('</head>', `  <script>window.__SSR_ARTICLE__ = ${safeJson};</script>\n</head>`);
  }
  const articleLinksHtml = (cachedArticles || []).slice(0, 60).map(a => {
    const slug = (a && a.slug && String(a.slug).trim()) ? slugifyVi(a.slug) : slugifyVi(a && a.title);
    if (!slug) return '';
    return `<a href="${origin}/bai-viet/${encodeURIComponent(slug)}">${escapeHtmlAttr(a.title || slug)}</a>`;
  }).filter(Boolean).join(' | ');
  if (articleLinksHtml) {
    out = out.replace('</body>', `  <noscript><nav aria-label="Win My Mind Directory">${articleLinksHtml}</nav></noscript>\n</body>`);
  }
  return out;
}

const server = http.createServer(async (req, res) => {
  const host = req.headers.host || 'localhost';
  const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (xfProto === 'http' && !host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
    res.writeHead(301, { Location: `https://${host}${req.url || '/'}` });
    res.end();
    return;
  }

  let pathname = '/';
  try {
    const reqUrl = new URL(req.url || '/', `http://${host}`);
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch (e) {
    pathname = (req.url || '/').split('?')[0] || '/';
  }

  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (pathname === '/robots.txt') {
    const origin = getOriginFromHost(req.headers.host);
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`);
    return;
  }

  if (pathname === '/sitemap.xml') {
    await getArticlesCached();
    const origin = getOriginFromHost(req.headers.host);
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
    res.end(buildSitemapXml(origin));
    return;
  }

  if (pathname === '/api/public-data' && req.method === 'GET') {
    const forceRefresh = /[?&]refresh=1\b/.test(req.url || '');
    if (forceRefresh) {
      await fetchFirestoreArticles();
    } else {
      await getArticlesCached();
    }
    const payload = Buffer.from(JSON.stringify({
      siteConfig: cachedSiteConfig || null,
      articlesList: cachedArticles || [],
      productsList: cachedProducts || []
    }), 'utf8');
    const acceptEnc = String(req.headers['accept-encoding'] || '');
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    };
    if (/\bgzip\b/i.test(acceptEnc)) {
      zlib.gzip(payload, (gzErr, gzBuf) => {
        if (!gzErr) {
          headers['Content-Encoding'] = 'gzip';
          headers['Vary'] = 'Accept-Encoding';
          res.writeHead(200, headers);
          res.end(gzBuf);
          return;
        }
        res.writeHead(200, headers);
        res.end(payload);
      });
    } else {
      res.writeHead(200, headers);
      res.end(payload);
    }
    return;
  }

  if (pathname === '/api/translate-zh' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      if (body.length < 32000) body += chunk;
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        const q = String(parsed.q || '').trim();
        if (!q) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ text: '' }));
          return;
        }
        const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=zh-CN&dt=t&q=${encodeURIComponent(q)}`;
        const gReq = https.get(gUrl, {
          timeout: 6000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
          }
        }, (gResp) => {
          let raw = '';
          gResp.setEncoding('utf8');
          gResp.on('data', c => { raw += c; });
          gResp.on('end', () => {
            try {
              const data = JSON.parse(raw);
              const translated = Array.isArray(data && data[0])
                ? data[0].map(seg => (seg && seg[0]) ? seg[0] : '').join('')
                : q;
              res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(JSON.stringify({ text: translated || q }));
            } catch (e) {
              res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(JSON.stringify({ text: q }));
            }
          });
        });
        gReq.on('timeout', () => {
          gReq.destroy();
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ text: q }));
        });
        gReq.on('error', () => {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ text: q }));
        });
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  if (pathname.startsWith('/og-image/')) {
    let rawSlug = pathname.slice('/og-image/'.length).replace(/\.(jpe?g|png|webp)$/i, '');
    try { rawSlug = decodeURIComponent(rawSlug); } catch (e) {}
    let articles = await getArticlesCached();
    let art = findArticleBySlug(articles, rawSlug);
    if (!art) {
      articles = await fetchFirestoreArticles();
      art = findArticleBySlug(articles, rawSlug);
    }
    const rawCover = String((art && art.cover) || '').trim();
    if (/^https?:\/\//i.test(rawCover)) {
      res.writeHead(302, { Location: rawCover, 'Cache-Control': 'public, max-age=3600' });
      res.end();
      return;
    }
    const m = rawCover.match(/^data:(image\/(?:png|jpe?g|webp));base64,(.+)$/i);
    if (m) {
      try {
        const buf = Buffer.from(m[2], 'base64');
        res.writeHead(200, {
          'Content-Type': m[1].toLowerCase(),
          'Content-Length': buf.length,
          'Cache-Control': 'public, max-age=300'
        });
        res.end(buf);
        return;
      } catch (e) {}
    }
    const fallbackImg = path.join(ROOT_DIR, 'og-default-cover.png');
    fs.readFile(fallbackImg, (imgErr, imgBuf) => {
      if (imgErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300' });
      res.end(imgBuf);
    });
    return;
  }

  let filePath = pathname === '/' ? INDEX_PATH : path.join(ROOT_DIR, pathname);
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, async (err, stat) => {
    const isSpaFallback = err || !stat.isFile();
    if (isSpaFallback) {
      filePath = INDEX_PATH;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = { 'Content-Type': contentType };
    if (ext === '.html' || pathname === '/sw.js') {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    } else if (['.png', '.ico', '.svg', '.webp', '.json'].includes(ext)) {
      headers['Cache-Control'] = 'public, max-age=86400';
    }
    const normPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    if (filePath === INDEX_PATH && (normPath === '/founder' || normPath === '/' || normPath === '/bai-viet' || normPath === '/thu-vien')) {
      await getArticlesCached();
    }
    let matchedArticle = null;
    if (filePath === INDEX_PATH && pathname.startsWith('/bai-viet/')) {
      let rawSlug = pathname.slice('/bai-viet/'.length).replace(/\/+$/, '');
      try { rawSlug = decodeURIComponent(rawSlug); } catch (e) {}
      if (rawSlug) {
        let articles = await getArticlesCached();
        matchedArticle = findArticleBySlug(articles, rawSlug);
        if (!matchedArticle) {
          articles = await fetchFirestoreArticles();
          matchedArticle = findArticleBySlug(articles, rawSlug);
        }
      }
    }
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error');
        return;
      }
      const acceptEnc = String(req.headers['accept-encoding'] || '');
      const canGzip = /\bgzip\b/i.test(acceptEnc) && ['.html', '.js', '.css', '.json', '.xml', '.txt', '.svg'].includes(ext);
      const sendPayload = (buf) => {
        if (canGzip) {
          zlib.gzip(buf, (gzErr, gzBuf) => {
            if (!gzErr) {
              headers['Content-Encoding'] = 'gzip';
              headers['Vary'] = 'Accept-Encoding';
              res.writeHead(200, headers);
              res.end(gzBuf);
              return;
            }
            res.writeHead(200, headers);
            res.end(buf);
          });
        } else {
          res.writeHead(200, headers);
          res.end(buf);
        }
      };
      if (filePath === INDEX_PATH) {
        const html = injectServerSEO(data.toString('utf8'), pathname, req.headers.host, matchedArticle);
        sendPayload(Buffer.from(html, 'utf8'));
        return;
      }
      sendPayload(data);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Win My Mind server listening on http://0.0.0.0:${PORT}`);
  getArticlesCached().catch(() => {});
});
