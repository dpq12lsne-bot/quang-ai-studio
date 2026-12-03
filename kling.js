const BASE = process.env.KLING_API_BASE || 'https://api-singapore.klingai.com';
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.KLING_API_KEY;
  if (!key) return res.status(503).json({ error: 'KLING_API_KEY chưa được cấu hình trên máy chủ.' });
  try {
    if (req.method === 'POST') {
      const { action, prompt, duration = 10, resolution = '1080p', aspect_ratio = '16:9' } = req.body || {};
      if (action !== 'create' || typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Yêu cầu tạo video không hợp lệ.' });
      const allowedDuration = [5,10,15,20,30].includes(Number(duration)) ? Number(duration) : 10;
      const allowedResolution = ['720p','1080p','4k'].includes(resolution) ? resolution : '1080p';
      const allowedRatio = ['16:9','9:16'].includes(aspect_ratio) ? aspect_ratio : '16:9';
      const upstream = await fetch(`${BASE}/text-to-video/kling-4.0`, { method:'POST', headers:{ Authorization:`Bearer ${key}`, 'Content-Type':'application/json' }, body:JSON.stringify({ prompt, settings:{ duration:allowedDuration, resolution:allowedResolution, aspect_ratio:allowedRatio }, options:{ watermark_info:{ enabled:false } } }) });
      const data = await upstream.json().catch(()=>({}));
      if (!upstream.ok || data.code !== 0 || !data.data?.id) return res.status(upstream.status || 502).json({ error:data.message || `Kling không tạo được tác vụ (HTTP ${upstream.status}).` });
      return res.status(200).json({ taskId:data.data.id, status:data.data.status });
    }
    if (req.method === 'GET') {
      const taskId = String(req.query.taskId || '');
      if (!taskId || !/^[a-zA-Z0-9_-]+$/.test(taskId)) return res.status(400).json({ error:'taskId không hợp lệ.' });
      const upstream = await fetch(`${BASE}/tasks?task_ids=${encodeURIComponent(taskId)}`, { headers:{ Authorization:`Bearer ${key}`, 'Content-Type':'application/json' } });
      const data = await upstream.json().catch(()=>({}));
      if (!upstream.ok || data.code !== 0) return res.status(upstream.status || 502).json({ error:data.message || 'Không truy vấn được tác vụ Kling.' });
      return res.status(200).json({ task:data.data?.[0] || null });
    }
    return res.status(405).json({ error:'Method not allowed' });
  } catch(e) { return res.status(500).json({ error:e.message || 'Lỗi kết nối Kling.' }); }
};
