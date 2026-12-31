export const SECTIONS = [
  {
    no: '01',
    id: 'hospitality',
    title: 'Hospitality',
    tagline: 'Hotels, restaurants and hospitality groups',
    cover: './work/hotelmoonlight.webp',
    items: [
      { name: 'Hotel Moonlight', slug: 'hotelmoonlight', meta: 'hotelmoonlight.com', link: 'https://www.hotelmoonlight.com/', desc: 'Hotel in Thamel, Kathmandu.', tags: ['PHP', 'Booking'] },
      { name: 'Boudha Vilasa', slug: 'boudhavilasa', meta: 'boudhavilasa.com', link: 'https://www.boudhavilasa.com/', desc: 'Boutique hotel near Boudhanath Stupa, with rooms and booking.', tags: ['PHP', 'CMS'] },
      { name: 'Molly Nepal', slug: 'mollynepal', meta: 'mollynepal.com', link: 'https://www.mollynepal.com/', desc: 'Restaurant and bar with a menu and reservations.', tags: ['PHP', 'CMS'] },
      { name: 'Hotel Daaas Kathmandu', slug: 'hoteldaaaskathmandu', meta: 'hoteldaaaskathmandu.com', link: 'https://www.hoteldaaaskathmandu.com/', desc: 'Four-star hotel in Balaju.', tags: ['Laravel', 'Booking'] },
      { name: 'MA Hospitality Nepal', slug: 'mahospitalitynepal', meta: 'mahospitalitynepal.com', link: 'https://www.mahospitalitynepal.com/', desc: 'Hospitality group in Thamel.', tags: ['PHP', 'CMS'] },
      { name: 'Atithi Group', slug: 'atithigroupnepal', meta: 'atithigroupnepal.com', link: 'https://www.atithigroupnepal.com/', desc: 'Hospitality group website.', tags: ['PHP', 'MySQL'] },
    ],
  },
  {
    no: '02',
    id: 'travel',
    title: 'Travel',
    tagline: 'Trekking, expeditions and journeys',
    cover: './work/sherpaadventure.webp',
    items: [
      { name: 'Sherpa Adventure', slug: 'sherpaadventure', meta: 'sherpaadventure.com', link: 'https://www.sherpaadventure.com/', desc: 'Trekking and tour company, with journeys by season, duration and difficulty.', tags: ['PHP', 'CMS'] },
      { name: 'Himalayan Tightlines', slug: 'himalayantightlines', meta: 'himalayantightlines.com', link: 'https://www.himalayantightlines.com/', desc: 'Fishing expeditions on Himalayan rivers.', tags: ['Laravel', 'Blade'] },
    ],
  },
  {
    no: '03',
    id: 'school',
    title: 'Schools',
    tagline: 'Academies and schools across Nepal',
    cover: './work/edmark.webp',
    items: [
      { name: 'Ed-Mark Academy', slug: 'edmark', meta: 'edmark.edu.np', link: 'https://www.edmark.edu.np/', desc: 'School website.', tags: ['PHP', 'CMS'] },
      { name: 'Ideal Model School', slug: 'idealmodel', meta: 'idealmodel.edu.np', link: 'https://www.idealmodel.edu.np/', desc: 'School website.', tags: ['PHP', 'MySQL'] },
      { name: 'Apex Life School', slug: 'apexlifeschool', meta: 'apexlifeschool.edu.np', link: 'https://www.apexlifeschool.edu.np/', desc: 'School in Chabahil, Kathmandu.', tags: ['PHP', 'CMS'] },
      { name: 'Wisdom English Academy', slug: 'wisdomacademy', meta: 'wisdomacademy.edu.np', link: 'https://www.wisdomacademy.edu.np/', desc: 'School in Kalanki, Kathmandu.', tags: ['Laravel'] },
      { name: 'Success Academy', slug: 'successacademydhading', meta: 'successacademydhading.edu.np', link: 'https://www.successacademydhading.edu.np/', desc: 'School in Dhading.', tags: ['PHP', 'CMS'] },
    ],
  },
  {
    no: '04',
    id: 'media',
    title: 'Media & Organisations',
    tagline: 'Stories, magazines, trusts and agencies',
    cover: './work/storiesofnepal.webp',
    items: [
      { name: 'Stories of Nepal', slug: 'storiesofnepal', meta: 'storiesofnepal.com', link: 'https://www.storiesofnepal.com/', desc: 'Photo and story archive about people across Nepal.', tags: ['PHP', 'CMS'] },
      { name: 'Canvas Weekly', slug: 'canvasweekly', meta: 'canvasweekly.com', link: 'https://www.canvasweekly.com/', desc: 'Weekly magazine.', tags: ['PHP', 'MySQL'] },
      { name: 'Jayanti Memorial Trust', slug: 'jmt', meta: 'jmt.org.np', link: 'https://www.jmt.org.np/', desc: 'Trust helping cardiac patients across Nepal.', tags: ['PHP', 'CMS'] },
      { name: 'Longtail E-Media', slug: 'longtail', meta: 'longtail.info', link: 'https://www.longtail.info/', desc: 'Digital agency in Kathmandu.', tags: ['Laravel', 'API'] },
    ],
  },
];

export const ALL_WORKS = SECTIONS.flatMap((section) => section.items);

export const WORKS_COPY = {
  title: 'Works',
  hint: 'Scroll to explore →',
  visitLabel: 'Visit site',
  detailPlaceholder: 'Built for a live client website in Kathmandu. The project runs on a custom PHP / Laravel backend with a CMS and database-driven content.',
  closeLabel: 'Close detail',
};
