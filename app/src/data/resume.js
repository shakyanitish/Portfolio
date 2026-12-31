import { FOCUS_POINTS } from './focusPoints.js';

export const SOCIAL_LINKS = [
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/shakyanitish',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.02c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/nitish-shakya-1916a1303/',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 2H3.55C2.69 2 2 2.69 2 3.55v16.9c0 .86.69 1.55 1.55 1.55h16.9c.86 0 1.55-.69 1.55-1.55V3.55c0-.86-.69-1.55-1.55-1.55ZM8.06 18.34H5.2V9.79h2.86v8.55ZM6.63 8.56a1.66 1.66 0 1 1 0-3.32 1.66 1.66 0 0 1 0 3.32Zm11.71 9.78h-2.85v-4.16c0-.99-.02-2.27-1.38-2.27-1.38 0-1.59 1.08-1.59 2.2v4.23H9.67V9.79h2.73v1.17h.04c.38-.72 1.31-1.48 2.69-1.48 2.88 0 3.41 1.89 3.41 4.35v4.51Z"/></svg>',
  },
  {
    id: 'mail',
    label: 'Email',
    href: 'mailto:shakyanitish55@gmail.com',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/></svg>',
  },
];

export const REPOS = [
  { name: 'Brain Tumor Detection', href: 'https://github.com/shakyanitish/Brain-Tumor-Detection' },
  { name: 'Face Detection with OpenCV', href: 'https://github.com/shakyanitish/Facedetection-OPENCV' },
  { name: 'Movie Recommendation System', href: 'https://github.com/shakyanitish/Movie-Recommendation-System' },
  { name: 'English to Nepali Chatbot', href: 'https://github.com/shakyanitish/Chatbot-English-to-Nepali' },
];

export const RESUME = [
  {
    period: '2009 – 2015',
    place: 'Saraswati Academy English School',
    role: 'Secondary Education · Kathmandu',
  },
  {
    period: '2015 – 2017',
    place: 'Reliance International Academy',
    role: 'Higher Secondary (+2 Science)',
  },
  {
    period: '2017 – 2022',
    place: 'Amrit Campus, Tribhuvan University',
    role: 'B.Sc. CSIT · all 8 semesters completed',
    points: ['Python, machine learning and computer vision projects on GitHub.'],
    repos: REPOS,
  },
  {
    period: '2025 – Now',
    place: 'Longtail E-Media · Kathmandu',
    role: 'PHP & Laravel Developer',
    points: [
      'Built custom CMS systems in PHP and Laravel so clients manage their own content.',
      'Integrated banking APIs, payment gateways and room booking (Exely) on live client sites.',
      'Designed REST APIs with JWT authentication and extended existing backends to client rules.',
      'Verified data with SQL and resolved production issues during deployment.',
    ],
  },
  {
    period: '2026 – Now',
    place: 'Open to full-time backend roles',
    role: 'Kathmandu, Nepal · UTC+5:45',
    points: ['PHP, Laravel, MySQL, JavaScript, REST APIs and custom CMS platforms.'],
    links: SOCIAL_LINKS,
    extra: '<a class="about-link resume-pdf" href="./resume.pdf" target="_blank" rel="noopener noreferrer">View résumé (PDF) ↗</a>',
  },
];

export { FOCUS_POINTS };
