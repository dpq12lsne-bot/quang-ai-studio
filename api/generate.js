// QUANG AI STUDIO vF — server-side multi-provider AI gateway for Vercel.
// Configure provider keys in Vercel Project Settings > Environment Variables.
const PROVIDERS = {
  openai: {
    key: 'OPENAI_API_KEY',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    async run(prompt, system) {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: this.model, temperature: 0.7, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || `OpenAI HTTP ${r.status}`);
      return data.choices?.[0]?.message?.content?.trim() || '';
    }
  },
  gemini: {
    key: 'GEMINI_API_KEY',
    model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    async run(prompt, system) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7 } }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || `Gemini HTTP ${r.status}`);
      return (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('\n').trim();
    }
  },
  anthropic: {
    key: 'ANTHROPIC_API_KEY',
    model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
    async run(prompt, system) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: this.model, max_tokens: 3500, system, messages: [{ role: 'user', content: prompt }] })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || `Anthropic HTTP ${r.status}`);
      return (data.content || []).filter(x => x.type === 'text').map(x => x.text).join('\n').trim();
    }
  }
};

const TASKS = {
  script: { preferred: 'openai', system: 'Bạn là biên kịch điện ảnh chuyên nghiệp. Viết tiếng Việt tự nhiên, có nhân vật, mục tiêu, xung đột, bước ngoặt, cao trào và kết thúc. Không bịa rằng đã tạo ảnh hoặc video. Trả về nội dung có tiêu đề và cấu trúc rõ ràng.' },
  storyboard: { preferred: 'gemini', system: 'Bạn là đạo diễn hình ảnh kiêm chuyên gia storyboard. Chuyển kịch bản thành danh sách cảnh quay rõ ràng bằng tiếng Việt. Mỗi cảnh gồm: thời lượng, bối cảnh, hành động, cỡ cảnh/góc máy, chuyển động máy, ánh sáng, âm thanh và lời thoại/lời dẫn nếu cần.' },
  visual: { preferred: 'anthropic', system: 'Bạn là prompt engineer cho sản xuất phim AI. Tạo prompt hình ảnh/video bằng tiếng Anh, mô tả chủ thể, bối cảnh, hành động, ống kính, ánh sáng, bố cục, màu sắc, phong cách. Giữ nhận diện nhân vật nhất quán; thêm negative prompt. Chỉ tạo prompt, không tuyên bố đã render.' }
};

function available(name) { return Boolean(process.env[PROVIDERS[name].key]); }
function providerOrder(task, requested) {
  if (requested && requested !== 'auto') return [requested, ...Object.keys(PROVIDERS).filter(x => x !== requested)];
  const preferred = TASKS[task].preferred;
  return [preferred, ...Object.keys(PROVIDERS).filter(x => x !== preferred)];
}
async function runTask(task, project, requested) {
  const cfg = TASKS[task];
  const prompt = `Thông tin dự án:\nTên: ${project.name || 'Chưa đặt tên'}\nÝ tưởng: ${project.idea}\nThể loại: ${project.genre}\nThời lượng: ${project.duration} giây\nPhong cách hình ảnh: ${project.look}\nGiọng đọc: ${project.voice || 'Tự chọn'}\n\n${task === 'script' ? 'Hãy viết kịch bản hoàn chỉnh phù hợp thời lượng, có lời thoại và lời dẫn.' : task === 'storyboard' ? `Dựa trên kịch bản sau, tạo storyboard khoảng ${project.sceneCount || 5} cảnh:\n${project.script || ''}` : `Dựa trên kịch bản và storyboard sau, tạo prompt riêng cho từng cảnh.\nKỊCH BẢN:\n${project.script || ''}\nSTORYBOARD:\n${project.storyboard || ''}`}`;
  const errors = [];
  for (const name of providerOrder(task, requested)) {
    if (!available(name)) { errors.push(`${name}: chưa cấu hình API key`); continue; }
    try {
      const output = await PROVIDERS[name].run(prompt, cfg.system);
      if (!output) throw new Error('Nhà cung cấp trả về nội dung rỗng');
      return { output, provider: name, model: PROVIDERS[name].model };
    } catch (e) { errors.push(`${name}: ${String(e.message || e).slice(0, 240)}`); }
  }
  const error = new Error('Không có nhà cung cấp AI khả dụng. ' + errors.join(' | '));
  error.statusCode = 503;
  throw error;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, service: 'QUANG AI STUDIO multi-AI gateway', configured: Object.fromEntries(Object.keys(PROVIDERS).map(k => [k, available(k)])) });
  }
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Method not allowed' }); }
  try {
    const body = req.body || {};
    const task = body.task;
    const project = body.project || {};
    const provider = body.provider || 'auto';
    if (!TASKS[task]) return res.status(400).json({ error: 'Task không hợp lệ.' });
    if (!['auto', ...Object.keys(PROVIDERS)].includes(provider)) return res.status(400).json({ error: 'Nhà cung cấp không hợp lệ.' });
    if (typeof project.idea !== 'string' || !project.idea.trim() || project.idea.length > 12000) return res.status(400).json({ error: 'Ý tưởng phải có nội dung và không vượt quá 12.000 ký tự.' });
    for (const key of ['script', 'storyboard']) if (project[key] && (typeof project[key] !== 'string' || project[key].length > 24000)) return res.status(400).json({ error: `Trường ${key} không hợp lệ hoặc quá dài.` });
    const result = await runTask(task, project, provider);
    return res.status(200).json({ ok: true, task, ...result });
  } catch (e) {
    const status = e.statusCode || 502;
    return res.status(status).json({ error: String(e.message || 'Lỗi xử lý AI').slice(0, 900) });
  }
};
