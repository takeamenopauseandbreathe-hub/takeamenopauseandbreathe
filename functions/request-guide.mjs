import fs from 'node:fs/promises';
import path from 'node:path';

const GUIDE_CONFIG = {
  'five-steps': {
    listEnv: 'BREVO_LIST_ID_FIVE_STEPS',
    marketingListEnv: 'BREVO_LIST_ID_MARKETING_FIVE_STEPS',
    filename: '5-small-steps-after-cancer-related-menopause.pdf',
    title: '5 Small Steps to Feel Like Yourself Again After Cancer-Related Menopause',
  },
  'hrt-alternatives': {
    listEnv: 'BREVO_LIST_ID_HRT_ALTERNATIVES',
    marketingListEnv: 'BREVO_LIST_ID_MARKETING_HRT_ALTERNATIVES',
    filename: 'alternatives-to-hrt.pdf',
    title: 'If HRT Isn’t an Option, What Is?',
  },
};

const json = (statusCode, body) => new Response(JSON.stringify(body), {
  status: statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

async function brevo(pathname, method, body) {
  const response = await fetch(`https://api.brevo.com/v3${pathname}`, {
    method,
    headers: {
      accept: 'application/json',
      'api-key': process.env.BREVO_API_KEY,
      'content-type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`Brevo API error ${response.status}: ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : {};
}

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
    return json(503, { error: 'Guide email is not configured yet.' });
  }

  let data;
  try { data = await request.json(); }
  catch { return json(400, { error: 'Please check the form and try again.' }); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return json(400, { error: 'Please check the form and try again.' });
  }

  if (data.contact_reference) {
    console.warn('Guide request ignored by honeypot');
    return json(200, { ok: true });
  }
  const guide = GUIDE_CONFIG[data.guide];
  const firstName = String(data.firstName || '').trim().slice(0, 80);
  const email = String(data.email || '').trim().toLowerCase();
  const marketingConsent = data.marketingConsent === true;
  if (!guide || !firstName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: 'Please enter your first name and a valid email address.' });
  }
  const guideListId = Number(process.env[guide.listEnv]);
  const marketingListId = Number(process.env[guide.marketingListEnv]);
  if (!Number.isInteger(guideListId) || guideListId < 1 || (marketingConsent && (!Number.isInteger(marketingListId) || marketingListId < 1))) {
    return json(503, { error: 'Guide lists are not configured yet.' });
  }

  try {
    const contact = {
      email,
      attributes: {
        FIRSTNAME: firstName,
        ...(marketingConsent ? {
          MARKETING_CONSENT: true,
          MARKETING_CONSENT_AT: new Date().toISOString(),
          MARKETING_CONSENT_SOURCE: 'Free guide website form',
        } : {}),
      },
      listIds: marketingConsent ? [...new Set([guideListId, marketingListId])] : [guideListId],
      updateEnabled: true,
    };
    await brevo('/contacts', 'POST', contact);

    const pdfPath = path.join(process.cwd(), 'guides', guide.filename);
    const pdf = await fs.readFile(pdfPath);
    const first = firstName.split(/\s+/)[0];
    const htmlContent = `<p>Hello ${escapeHtml(first)},</p><p>Here is the guide you asked me for: <strong>${escapeHtml(guide.title)}</strong>.</p><p>The PDF is attached so you can keep it and read it when it suits you.</p><p>If something in it brings up a question about the guide, you can reply to this email or write to me at <a href="mailto:takeamenopauseandbreathe@gmail.com">takeamenopauseandbreathe@gmail.com</a>. I read and answer personally.</p><p>With love,<br>Lucy x</p>`;
    const textContent = `Hello ${first},\n\nHere is the guide you asked me for: ${guide.title}. The PDF is attached so you can keep it and read it when it suits you.\n\nIf something in it brings up a question about the guide, reply to this email or write to takeamenopauseandbreathe@gmail.com. I read and answer personally.\n\nWith love,\nLucy x`;
    await brevo('/smtp/email', 'POST', {
      sender: { name: process.env.BREVO_SENDER_NAME || 'Lucy at Take A Menopause & Breathe', email: process.env.BREVO_SENDER_EMAIL },
      to: [{ email, name: first }],
      subject: `Your guide is here: ${guide.title}`,
      htmlContent,
      textContent,
      attachment: [{ name: guide.filename, content: pdf.toString('base64') }],
      tags: [`guide-${data.guide}`, 'guide-delivery'],
    });
    console.info('Guide email accepted by Brevo', { guide: data.guide, marketingConsent });
    return json(200, { ok: true });
  } catch (error) {
    console.error('Guide delivery failed', error?.message || 'unknown error');
    return json(502, { error: 'We could not send that just now. Please email Lucy directly.' });
  }
};

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
