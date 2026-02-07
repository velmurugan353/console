export interface PageSEO {
    title: string;
    description: string;
    keywords: string;
}

export interface SiteSettings {
    siteTitle: string;
    siteDescription: string;
    holidayMode: boolean;
    maintenanceMode: boolean;
    announcement: string;
    seo: Record<string, PageSEO>;
    security: {
        level: 'BASIC' | 'ADVANCED' | 'PARANOID';
        twoFactorRequired: boolean;
        ipWhitelisting: boolean;
        autoLockTimer: number; // minutes
    };
    maintenanceTickets: MaintenanceTicket[];
}

export interface MaintenanceTicket {
    id: string;
    product: string;
    issue: string;
    reportedBy: string;
    date: string;
    status: 'Pending' | 'In Repair' | 'Diagnostics' | 'Ready';
    estimatedFix?: string;
    priority: 'Low' | 'High' | 'Critical';
}

const DEFAULT_SETTINGS: SiteSettings = {
    siteTitle: "Console Zone",
    siteDescription: "Premium Gaming Rental Platform",
    holidayMode: false,
    maintenanceMode: false,
    announcement: "",
    seo: {
        'home': {
            title: "Console Zone | Rent PS5, Xbox & Gaming Gear",
            description: "Premium gaming rentals delivered to your doorstep. Experience the latest consoles without the commitment.",
            keywords: "ps5 rental, xbox rental, gaming console, rent games"
        },
        'rentals': {
            title: "Rent Consoles | PS5, Xbox Series X, PS4",
            description: "Browse our fleet of calibrated gaming consoles. Flexible daily, weekly, and monthly plans.",
            keywords: "ps5 rent price, xbox series x rental, gaming laptop rent"
        },
        'buy': {
            title: "Buy Gaming Gear | New & Pre-Owned",
            description: "Shop certified pre-owned consoles and new gaming accessories. Best prices guaranteed.",
            keywords: "buy ps5, used ps5, second hand gaming console"
        },
        'sell': {
            title: "Sell Your Console | Instant Cash Quote",
            description: "Get the best price for your old gaming gear. Instant quotes and doorstep pickup.",
            keywords: "sell ps5, sell xbox, cash for consoles"
        },
        'services': {
            title: "Repair & Mod | Expert Console Services",
            description: "Professional repair services for controllers, consoles, and gaming hardware.",
            keywords: "ps5 repair, controller stick drift fix, console cleaning"
        }
    },
    security: {
        level: 'BASIC',
        twoFactorRequired: false,
        ipWhitelisting: false,
        autoLockTimer: 30
    },
    maintenanceTickets: [
        {
            id: "M-102",
            product: "PS5 DualSense #4",
            issue: "Stick Drift",
            reportedBy: "Rahul K.",
            date: "Jan 28, 2024",
            status: "In Repair",
            estimatedFix: "Jan 31",
            priority: "High"
        },
        {
            id: "M-104",
            product: "Xbox Series X HDMI Port",
            issue: "No Signal",
            reportedBy: "Internal QC",
            date: "Jan 25, 2024",
            status: "Diagnostics",
            estimatedFix: "Unknown",
            priority: "Critical"
        }
    ]
};

export const getSiteSettings = (): SiteSettings => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    const saved = localStorage.getItem('site_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
};

export const saveSiteSettings = (settings: SiteSettings) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('site_settings', JSON.stringify(settings));
};

export const resetSiteSettings = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('site_settings');
};

export const updateMaintenanceTicketStatus = (ticketId: string, status: MaintenanceTicket['status']) => {
    const settings = getSiteSettings();
    const updatedTickets = settings.maintenanceTickets.map(t =>
        t.id === ticketId ? { ...t, status } : t
    );
    saveSiteSettings({ ...settings, maintenanceTickets: updatedTickets });
};

export const addMaintenanceTicket = (ticket: Omit<MaintenanceTicket, 'id' | 'date' | 'status' | 'estimatedFix'> & { estimatedFix?: string }) => {
    const settings = getSiteSettings();
    const newTicket: MaintenanceTicket = {
        ...ticket,
        id: `M-${Math.floor(100 + Math.random() * 900)}`,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'Pending',
        estimatedFix: ticket.estimatedFix || 'TBD'
    };
    saveSiteSettings({ ...settings, maintenanceTickets: [newTicket, ...settings.maintenanceTickets] });
    return newTicket;
};
