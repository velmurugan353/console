
export interface Bundle {
    id: string;
    name: string;
    description: string;
    price: number;
    items: string[];
    image: string;
    themeColor: string;
    tag: string;
}

export const BUNDLES: Bundle[] = [
    {
        id: 'bundle-fifa-night',
        name: 'FIFA Night Ultimate',
        description: 'The complete stadium experience at home. Perfect for 4-player tournaments.',
        price: 1200,
        items: ['1x PlayStation 5', '4x DualSense Controllers', 'FIFA 24 / FC 24', 'Charging Station'],
        image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1000', // Placeholder: Stadium/Controller
        themeColor: '#39ff14', // Neon Green
        tag: 'BEST SELLER'
    },
    {
        id: 'bundle-fighting-ring',
        name: 'The Fighting Ring',
        description: 'Host your own Iron Fist Tournament. Zero latency, maximum impact.',
        price: 1500,
        items: ['1x PlayStation 5', '2x Arcade Fight Sticks', 'Tekken 8', 'Street Fighter 6'],
        image: 'https://images.unsplash.com/photo-1593305841991-05c29736f905?q=80&w=1000', // Placeholder: Neon Red/Arcade
        themeColor: '#ff003c', // Neon Red
        tag: 'PRO GEAR'
    },
    {
        id: 'bundle-coop-date',
        name: 'Co-op Date Night',
        description: 'Test your relationship (safely). Cute, chaotic, and collaborative gaming.',
        price: 900,
        items: ['1x Console (Choice)', '2x Controllers', 'It Takes Two', 'Overcooked! All You Can Eat'],
        image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=1000', // Placeholder: Cozy gaming
        themeColor: '#d600ff', // Pink/Purple
        tag: 'POPULAR'
    },
    {
        id: 'bundle-retro-rumble',
        name: 'Retro Rumble',
        description: 'A blast from the past. Relive the golden era of gaming.',
        price: 800,
        items: ['1x Retro Console Emulator (2000+ Games)', '2x Retro Controllers', 'Classic CRT Filter Option'],
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000', // Retro setup
        themeColor: '#fbad00', // Amber/Yellow
        tag: 'CLASSIC'
    }
];
