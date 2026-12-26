export const experience = [{
  company: 'Longtail E-Media, Kathmandu',
  position: 'PHP and Laravel developer',
  start: '2025-10-27',
  duties: [
    'Built custom CMS systems in PHP and Laravel so clients manage their own content.',
    'Designed and built APIs for client-facing features and third-party integrations.',
    'Modified and extended existing backends to meet client business rules.',
  ],
  achievements: [
    'Integrated banking APIs and payment gateways for online transactions.',
    'Delivered room booking features and Exely widget integration.',
    'Turned static websites into database-driven systems with PHP and MySQL.',
  ],
  growth: [
    'Worked with senior developers and handled requests from several teams to deadlines.',
    'Verified data with SQL and resolved production issues during deployment.',
  ],
}];

// same rule as the classic site's script.js
export function duration(start, now = new Date()) {
  const s = new Date(start + 'T00:00:00');
  let months = (now.getFullYear() - s.getFullYear()) * 12 + now.getMonth() - s.getMonth();
  if (now.getDate() < s.getDate()) months--;
  const n = months >= 12 ? Math.floor(months / 12) : Math.max(months, 1);
  return `${n}${months >= 24 ? '+' : ''} ${months >= 12 ? 'year' : 'month'}${n > 1 ? 's' : ''}`;
}
