import type { ImageMetadata } from 'astro';
import owlbound from '../assets/books/owlbound.png';
import owlbound2 from '../assets/books/owlbound-2.png';
import inkblood from '../assets/books/inkblood.png';

export const AUTHOR = {
  name: 'Wesley E. Joseph',
  site: 'wesleyejoseph.com',
  email: 'author@wesleyejoseph.com',
};

// The mailing service that holds the newsletter list. Named in the privacy policy.
export const NEWSLETTER_SERVICE = 'Twilio SendGrid';

export type NavKey = '' | 'about' | 'books' | 'newsletter' | 'contact' | 'privacy' | 'cookies';

export const NAV: { key: NavKey; label: string; href: string }[] = [
  { key: 'about', label: 'About', href: '/' },
  { key: 'books', label: 'Books', href: '/books' },
  { key: 'newsletter', label: 'Newsletter', href: '/newsletter' },
  { key: 'contact', label: 'Contact', href: '/contact' },
];

export const LEGAL: { key: NavKey; label: string; href: string }[] = [
  { key: 'privacy', label: 'Privacy policy', href: '/privacy' },
  { key: 'cookies', label: 'Cookie policy', href: '/cookies' },
];

export const SOCIALS = [
  { label: 'Twitch', icon: 'mdi:twitch', href: 'https://www.twitch.tv/cobblewobbles' },
  { label: 'YouTube', icon: 'mdi:youtube', href: 'https://www.youtube.com/channel/UC_P9kNgEzGey4l7p93QPXyg' },
  { label: 'X (Twitter)', icon: 'simple-icons:x', href: 'https://twitter.com/Cobblewobbles' },
  { label: 'Instagram', icon: 'mdi:instagram', href: 'https://www.instagram.com/Cobblewobbles' },
  { label: 'TikTok', icon: 'simple-icons:tiktok', href: 'https://www.tiktok.com/@cobblewobbles' },
  { label: 'Threads', icon: 'simple-icons:threads', href: 'https://www.threads.net/@cobblewobbles' },
];

export const TWITCH = SOCIALS[0].href;

export interface Book {
  slug: string;
  title: string;
  genre: string;
  release: string;
  description: string[];
  cover: ImageMetadata;
  coverAlt: string;
  link?: string;
}

// Texts as on the old site; only the typo in the first title ("Winters's") is fixed to match the cover.
export const BOOKS: Book[] = [
  {
    slug: 'owlbound',
    title: "Owlbound by Winter's Beak",
    genre: 'Young Adult Fantasy',
    release: 'Release: September 2024',
    description: [
      'Tyrus grew up in a world without seasons, only snow and ice. A world, where humans and elves used to get along. A world, where fiery magic once thrived through a connection between owls and people. A world, he is destined to save.',
      "Long ago, a never-ending winter conquered all of the Wingspan Continent, and any hopes of that ever changing, had died silent deaths. But when Tyrus bonds with a curious owl that shouldn't exist, all those hopes are resurrected. He becomes the first Owlbound mage in over a century, capable of wielding the magical flames of legend and myth.",
      "Together with the friends he makes along the way, he embarks on a fantastical journey to bring back the dancing seasons of ages lost and free his world from winter's deadly beak.",
    ],
    cover: owlbound,
    coverAlt:
      "Cover of Owlbound by Winter's Beak: a cloaked figure with glowing hands faces a full moon over snowy mountains, a white owl spreading its wings in the foreground.",
    link: 'https://beacons.ai/owlbound',
  },
  {
    slug: 'owlbound-2',
    title: 'Owlbound #2',
    genre: 'Young Adult Fantasy',
    release: 'Release: To Be Announced',
    description: [
      'This novel follows Tyrus and his friends after the events of the first novel as their adventures continue.',
      'This novel is still a work in progress and in the drafting process.',
    ],
    cover: owlbound2,
    coverAlt: 'Placeholder cover for Owlbound book 2, marked #wip, with dried blue flowers and a yellow daffodil on paper.',
  },
  {
    slug: 'inkblood',
    title: 'Project Inkblood',
    genre: 'New Adult Fantasy',
    release: 'Release: To Be Announced',
    description: ['This novel is still a work in progress and in the early plotting stages.'],
    cover: inkblood,
    coverAlt: 'Placeholder cover for Inkblood, marked #wip, with a red and black ink splatter on paper.',
  },
];
