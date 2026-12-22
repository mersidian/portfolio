// Your projects. Change the words here.
// shape: drop, leaf, fish, jelly, ring or shell. Use three or six projects.
// href is the page the link opens. It can also be a full address, such as 'https://...'.
const projects = [
  {
    name: 'Harbour',
    shape: 'ring',
    role: 'ERP stock module',
    year: 2026,
    text: 'Stock and purchase orders for a small factory, made at work. When a part runs low, the order to buy more is already filled in.',
    href: 'harbour.html',
    link: 'Open Harbour'
  },
  {
    name: 'Koi',
    shape: 'fish',
    role: 'Web app in TypeScript',
    year: 2025,
    text: 'A savings tracker I made for my family. Each goal is a fish that grows as the money comes in.',
    href: 'koi.html',
    link: 'Open Koi'
  },
  {
    name: 'Kelp',
    shape: 'leaf',
    role: 'Side project in Node',
    year: 2024,
    text: 'Reminds me to water my plants. It was my first project with its own database and sign-in.',
    href: 'kelp.html',
    link: 'Open Kelp'
  }
];

Aquarium.mountTank(document.getElementById('tank'), { poster: 'images/tank.webp' });
Aquarium.mountShelf(document.getElementById('shelf'), { items: projects });
