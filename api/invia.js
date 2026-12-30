// Riceve da Supabase gli avvisi in scadenza e li manda ai telefoni.
const webpush = require('web-push');

module.exports = async (req, res) => {
  const segreto = process.env.PUSH_SEGRETO, privata = process.env.VAPID_PRIVATA;
  if (!segreto || !privata) return res.status(500).json({ errore: 'Mancano le variabili PUSH_SEGRETO e VAPID_PRIVATA su Vercel' });
  if (req.method !== 'POST' || req.headers['x-segreto'] !== segreto) return res.status(401).json({ errore: 'non autorizzato' });
  webpush.setVapidDetails('https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host), 'BICIosu7JT1hb0uLM8GobdmU1BQDh-27VmshTagDRI2_yWe62EDeG2kUua5xyNQJBtCc1-7truFmjbbkPXJ86BE', privata);
  const invii = Array.isArray(req.body && req.body.invii) ? req.body.invii : [];
  const esiti = await Promise.allSettled(invii.map(i =>
    webpush.sendNotification(i.sub, JSON.stringify({ id: i.id, titolo: i.titolo, testo: i.testo }), { TTL: 3600, urgency: 'high' })));
  const scaduti = invii.filter((i, n) => esiti[n].status === 'rejected' && [404, 410].includes(esiti[n].reason.statusCode)).map(i => i.sub.endpoint);
  res.status(200).json({ inviati: esiti.filter(e => e.status === 'fulfilled').length, scaduti });
};
