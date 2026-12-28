// The zoom, in order. `cam` = distance, height, look-at height and sideways shift
// of the camera in front of each building. `door` = sideways and forward offset of
// the doorway. `tall` = relative height of the miniature on the shelf.
export const STOPS = [
  { id: 'sky', hash: 'top' },
  { id: 'island', hash: 'village' },
  {
    id: 'hq', hash: 'asoterik', project: 'shosho-asu', short: 'Asoterik', title: 'Asoterik headquarters', enter: 'Step inside',
    door: [0, 3.2], cam: [41, 9, 10.6, 3], tint: '#20221B', lamp: '#F25AA8', tall: 1,
  },
  {
    id: 'exchange', hash: 'exchange', project: 'rbp-megoforex', short: 'Exchange', title: 'Namekart and RBP Finivis', enter: 'Step inside',
    door: [0, 2.4], cam: [23, 5.5, 4.4, 3], tint: '#172231', lamp: '#8fc4ff', tall: 0.66,
  },
  {
    id: 'resume', hash: 'resume', short: 'Résumé', title: 'Résumé hall', enter: 'Read my résumé',
    role: "B.Tech Biotechnology, IIT Kharagpur '27", line: 'The whole record in one building: roles since 2022, the numbers, and the tools I work with.',
    door: [0, 3.9], cam: [30, 6.5, 7.8, 3], tint: '#1c2b27', lamp: '#ffcf83', tall: 0.92,
  },
  {
    id: 'lodge', hash: 'lodge', project: 'amarys-hygge', short: 'Lodge', title: 'Amarys and Hygge, Manali', enter: 'Step inside',
    door: [-1.6, 2.6], cam: [23, 4.5, 4.4, 2], tint: '#2c1e16', lamp: '#ffbf6b', tall: 0.66,
  },
  {
    id: 'toto', hash: 'toto', project: 'toto-infotainment', short: 'Story house', title: 'Toto Infotainment', enter: 'Step inside',
    door: [-2.4, 1], cam: [20, 5, 3, 2], tint: '#2a2413', lamp: '#8DBF5A', tall: 0.56,
  },
  {
    id: 'kiln', hash: 'kiln', project: 'laxmi-eent', short: 'Brick kiln', title: 'Laxmi Eent brick kiln', enter: 'Step inside',
    door: [0, 3.2], cam: [36, 8.5, 8, 2], tint: '#2b1711', lamp: '#ff8a3a', tall: 0.95,
  },
  {
    id: 'cinema', hash: 'cinema', project: 'tfps', short: 'Cinema', title: 'TFPS cinema, IIT Kharagpur', enter: 'Take a seat',
    door: [-1.5, 2.4], cam: [25, 5.5, 4.8, 0], tint: '#1b1c2f', lamp: '#ffb14a', tall: 0.66,
  },
  {
    id: 'lighthouse', hash: 'contact', short: 'Contact', title: 'The lighthouse', enter: 'Send me a message',
    role: 'Kharagpur, Himachal Pradesh, remote', line: 'Hiring, partnering, or want a SHOSHO demo? The light is on.',
    door: [3.3, 2.6], cam: [28, 5.5, 6.6, 2], tint: '#14262b', lamp: '#F25AA8', tall: 0.95,
  },
];
