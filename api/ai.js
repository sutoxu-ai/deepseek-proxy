// api/ai.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  const { subject, body } = req.body || {};

  try {
    const deepseekRes = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_KEY}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{
          role: "user",
          content: `请用中文总结以下邮件（主题：${subject || '无主题'}）：\n\n${(body || '').substring(0, 2000)}`
        }],
        stream: false
      })
    });

    const data = await deepseekRes.json();

    if (!deepseekRes.ok) {
      console.error('DeepSeek API Error:', data);
      return res.status(500).json({ error: 'AI 服务异常' });
    }

    const summary = data.choices?.[0]?.message?.content?.trim() || '无法生成摘要';
    res.status(200).json({ summary });

  } catch (err) {
    console.error('Proxy Error:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
}
