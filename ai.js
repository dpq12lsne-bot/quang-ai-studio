const MODELS = {
  openai: process.env.OPENAI_MODEL || 'gpt-6.2-astra',
  gemini: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  anthropic: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5'
};
function getText(provider, data) {
  if (provider === 'openai') return data.output_text || (data.output || []).flatMap(x => x.content || []).map(x => x.text || '').join('\n');
  if (provider === 'gemini') return (data.candidates?.[0]?.content?.parts || []).map(x => x.text || '').join('\n');
  return (data.content || []).filter(x => x.type === 'text').map(x => x.text).join('\n');
}
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { provider, task, prompt } = req.body || {};
  if (!['openai','gemini','anthropic'].includes(provider) || typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Thiếu provider hoặc prompt không hợp lệ.' });
  const keyName = {openai:'OPENAI_API_KEY',gemini:'GEMINI_API_KEY',anthropic:'ANTHROPIC_API_KEY'}[provider];
  const key = process.env[keyName];
  if (!key) return res.status(503).json({ error: `${keyName} chưa được cấu hình trên máy chủ.` });
  try {
    let url, headers, body;
    if (provider === 'openai') {
      url = 'https://api.openai.com/v1/responses';
      headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
      body = { model: MODELS.openai, input: prompt, store: false };
    } else if (provider === 'gemini') {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODELS.gemini)}:generateContent`;
      headers = { 'x-goog-api-key': key, 'Content-Type': 'application/json' };
      body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7 } };
    } else {
      url = 'https://api.anthropic.com/v1/messages';
      headers = { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
      body = { model: MODELS.anthropic, max_tokens: 5000, messages: [{ role: 'user', content: prompt }] };
    }
    const upstream = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status).json({ error: data.error?.message || data.message || `${provider} API trả lỗi ${upstream.status}` });
    return res.status(200).json({ provider, task: task || 'generation', model: MODELS[provider], text: getText(provider, data) });
  } catch (e) { return res.status(500).json({ error: e.message || 'Lỗi máy chủ khi gọi AI.' }); }
};
