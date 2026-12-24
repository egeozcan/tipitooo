export const sky = () => `
  <rect x="-1500" y="-1500" width="4200" height="4200" fill="url(#_template-sky)"/>
  <path d="M-1500 760Q-600 640 200 740T1500 700T2700 760V2700H-1500Z" fill="#7B4FC0" opacity=".5"/>`;

export const moon = ({ art, color }) => `
  <circle r="190" fill="${color.sun.shade}"/>
  <circle class="belly" r="178" cx="-6" cy="-6" fill="${color.sun.base}"/>
  <path d="M-150-70A170 170 0 0 1-20-166A200 200 0 0 0-128-40Z" fill="${color.sun.light}"/>
  <circle cx="80" cy="-100" r="26" fill="${color.sun.shade}" opacity=".5"/>
  ${art.eyes(0, -24, 120, 20)}
  ${art.cheeks(0, 24, 210, 28)}
  ${art.smile(0, 26, 90, { open: true })}`;
