// Your projects. Change the words here.
// shape: drop, leaf, fish, jelly, ring or shell. Use three or six projects.
// To add a link, put  href: 'https://...', link: 'Open the project'  in a project.
const projects = [
  {
    name: 'Harbour',
    shape: 'ring',
    role: 'ERP stock module',
    year: 2026,
    text: 'Stock and purchase orders for a small factory, made at work. When a part runs low, the order to buy more is already filled in.'
  },
  {
    name: 'Koi',
    shape: 'fish',
    role: 'Web app in TypeScript',
    year: 2025,
    text: 'A savings tracker I made for my family. Each goal is a fish that grows as the money comes in.'
  },
  {
    name: 'Kelp',
    shape: 'leaf',
    role: 'Side project in Node',
    year: 2024,
    text: 'Reminds me to water my plants. It was my first project with its own database and sign-in.'
  }
];

Aquarium.mountTank(document.getElementById('tank'), { poster: 'images/tank.webp' });
Aquarium.mountShelf(document.getElementById('shelf'), { items: projects });
