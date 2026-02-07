// MOCK DATA STORE (In-Memory Persistence for Session)

// Initialize persistence helper
const loadFromStorage = (key: string, defaultData: any[]) => {
    if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(key);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error(`Failed to parse ${key}`, e);
            }
        }
    }
    return defaultData;
};

const saveToStorage = (key: string, data: any) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(data));
    }
};

let MOCK_PROFILES = loadFromStorage('supabase.mock.profiles', [
    { id: 'mock-user', full_name: "Demo User", email: "test@example.com", created_at: "2024-02-01", role: "Member", avatar_url: "", status: "Active", kyc_status: "approved" },
    { id: '1', full_name: "Rahul Kumar", email: "rahul.k@example.com", created_at: "2024-01-12", role: "Member", avatar_url: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=100", status: "Active", kyc_status: "approved" },
    { id: '2', full_name: "Priya Sharma", email: "priya.s@example.com", created_at: "2023-12-05", role: "Elite", avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100", status: "Active", kyc_status: "pending" },
    { id: '3', full_name: "Amit Mishra", email: "amit.m@example.com", created_at: "2024-01-20", role: "Member", avatar_url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100", status: "Pending", kyc_status: "unverified" },
    { id: '4', full_name: "Sneha Reddy", email: "sneha.r@example.com", created_at: "2023-11-15", role: "Admin", avatar_url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=100", status: "Active", kyc_status: "approved" },
    { id: '5', full_name: "Vikram Singh", email: "vikram.s@example.com", created_at: "2024-02-01", role: "Member", avatar_url: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=100", status: "Banned", kyc_status: "rejected" },
    { id: 'google-mock-user', full_name: "Google User", email: "google-user@example.com", created_at: "2024-02-06", role: "Member", avatar_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=100", status: "Active", kyc_status: "unverified" }
]);

let MOCK_KYC = loadFromStorage('supabase.mock.kyc', [
    {
        id: 999,
        user_id: 'mock-user',
        user_name: "Demo User",
        document_type: "Aadhaar Card",
        id_number: "1234-5678-9012",
        dob: "1995-01-01",
        status: "approved",
        submitted_at: "2024-02-01",
        avatar: "",
        details: {
            phone: "+91 9876543210",
            address: "123 Test Street",
            city: "Test City",
            state: "Test State",
            pincode: "123456",
            country: "India",
            id_filename: "test_id.jpg",
            selfie_filename: "test_selfie.jpg",
            rejection_reason: ""
        }
    },
    {
        id: 1,
        user_id: '1',
        user_name: "Rahul Kumar",
        document_type: "ID Card",
        id_number: "VTR-99201921",
        dob: "1994-05-15",
        status: "approved",
        submitted_at: "2024-01-12",
        avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=100",
        details: {
            phone: "+91 9876543210",
            address: "123, Cyber Hub",
            city: "Gurgaon",
            state: "Haryana",
            pincode: "122002",
            country: "India",
            id_filename: "id_card_front.jpg",
            selfie_filename: "selfie.jpg",
            rejection_reason: ""
        }
    },
    {
        id: 2,
        user_id: '2',
        user_name: "Priya Sharma",
        document_type: "Driver License",
        id_number: "DL-2023-A001",
        dob: "1998-11-20",
        status: "pending",
        submitted_at: "2024-02-02",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100",
        details: {
            phone: "+91 9988776655",
            address: "Flat 402, Neon Residency",
            city: "Bangalore",
            state: "Karnataka",
            pincode: "560001",
            country: "India",
            id_filename: "dl_front.pdf",
            selfie_filename: "selfie_live.jpg",
            rejection_reason: ""
        }
    }
]);

let MOCK_RENTALS = loadFromStorage('supabase.mock.rentals', [
    {
        id: 'RNT-7782',
        user: { full_name: 'Rahul Kumar', email: 'rahul.k@example.com', avatar_url: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=100' },
        product: { name: 'PlayStation 5 Pro', images: ['/images/products/ps5.png'] },
        start_date: '2024-02-01',
        end_date: '2024-02-08',
        status: 'active',
        total_price: 3500,
        created_at: '2024-02-01T10:00:00Z'
    },
    {
        id: 'RNT-9921',
        user: { full_name: 'Priya Sharma', email: 'priya.s@example.com', avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100' },
        product: { name: 'Xbox Series X', images: ['/images/products/xbox.png'] },
        start_date: '2024-01-25',
        end_date: '2024-02-01',
        status: 'overdue',
        total_price: 4200,
        created_at: '2024-01-25T14:30:00Z'
    },
    {
        id: 'RNT-1102',
        user: { full_name: 'Amit Mishra', email: 'amit.m@example.com', avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100' },
        product: { name: 'Meta Quest 3', images: ['/images/products/vr.png'] },
        start_date: '2024-01-10',
        end_date: '2024-01-15',
        status: 'completed',
        total_price: 5000,
        created_at: '2024-01-10T09:00:00Z'
    }
]);

// Sanitize rentals to prevent crashes in admin panels
MOCK_RENTALS = MOCK_RENTALS.filter((r: any) => {
    // Ensure basic structure and date validity
    if (!r || !r.start_date || !r.end_date) return false;
    const start = new Date(r.start_date);
    const end = new Date(r.end_date);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return false;

    // Ensure price validity (force numeric)
    r.total_price = Number(r.total_price) || 0;

    return true;
});

let MOCK_ORDERS = loadFromStorage('supabase.mock.orders', [
    {
        id: 'ORD-5592',
        user: { full_name: 'Sneha Reddy', email: 'sneha.r@example.com' },
        total_amount: 54999,
        payment_status: 'paid',
        created_at: '2024-02-02T11:20:00Z',
        order_items: [
            { quantity: 1, price_at_purchase: 54999, product: { name: 'PlayStation 5 Console' } }
        ]
    },
    {
        id: 'ORD-1120',
        user: { full_name: 'Rahul Kumar', email: 'rahul.k@example.com' },
        total_amount: 4500,
        payment_status: 'paid',
        created_at: '2024-01-28T16:45:00Z',
        order_items: [
            { quantity: 1, price_at_purchase: 4500, product: { name: 'PS5 DualSense Controller' } }
        ]
    }
]);

// ... (MOCK ARRAYS are above)

// MOCK SESSION MANAGEMENT (using localStorage if available)
let MOCK_SESSION: any = null;

if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('supabase.mock.session');
    if (stored) {
        try {
            MOCK_SESSION = JSON.parse(stored);
        } catch (e) {
            console.error("Failed to parse mock session", e);
        }
    }
}

import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Fallback for development if keys are missing
    if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
        console.warn('⚠️ Supabase credentials missing. Using Mock Client (Simulation Mode).');

        // Return a mock Supabase client that satisfies the interfaces used in the app
        return {
            auth: {
                getSession: async () => ({ data: { session: MOCK_SESSION }, error: null }),
                getUser: async () => ({ data: { user: MOCK_SESSION?.user ?? null }, error: null }),
                onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
                signInWithPassword: async ({ email }: any) => {
                    console.log("⚠️ SIMULATION: Login successful (Mock)");

                    // Find user in MOCK_PROFILES
                    const existingUser = MOCK_PROFILES.find(p => p.email === email);

                    // Normalize user data for session
                    const userData = existingUser ? {
                        id: existingUser.id,
                        email: existingUser.email,
                        full_name: existingUser.full_name,
                        avatar_url: existingUser.avatar_url
                    } : {
                        id: 'mock-user',
                        email: email,
                        full_name: 'Demo User',
                        avatar_url: ''
                    };

                    MOCK_SESSION = {
                        user: {
                            id: userData.id,
                            email: userData.email,
                            user_metadata: {
                                full_name: userData.full_name,
                                avatar_url: userData.avatar_url
                            }
                        },
                        access_token: 'mock-token'
                    };
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('supabase.mock.session', JSON.stringify(MOCK_SESSION));
                    }
                    return { data: { user: MOCK_SESSION.user, session: MOCK_SESSION }, error: null };
                },
                signInWithOAuth: async ({ provider }: any) => {
                    console.log(`⚠️ SIMULATION: ${provider} Login started (Mock)`);

                    // Create a Mock User for OAuth
                    const mockOAuthUser = {
                        id: 'google-mock-user',
                        email: 'google-user@example.com',
                        full_name: 'Google User',
                        avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=100'
                    };

                    MOCK_SESSION = {
                        user: {
                            id: mockOAuthUser.id,
                            email: mockOAuthUser.email,
                            user_metadata: {
                                full_name: mockOAuthUser.full_name,
                                avatar_url: mockOAuthUser.avatar_url,
                                custom_claims: { provider: provider } // simulating provider metadata
                            }
                        },
                        access_token: `mock-token-${provider}`
                    };

                    // Simulate the redirect that Supabase SDK usually handles
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('supabase.mock.session', JSON.stringify(MOCK_SESSION));
                        setTimeout(() => {
                            window.location.href = '/';
                        }, 500); // Small delay to show loading state
                    }

                    return { data: { url: "/" }, error: null };
                },
                signOut: async () => {
                    MOCK_SESSION = null;
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('supabase.mock.session');
                    }
                    return { error: null };
                },
                signUp: async () => ({ data: { user: null, session: null }, error: null }),
            },
            from: (table: string) => ({
                select: (columns: string = '*') => ({
                    // Generic ilike support to prevent crashes
                    ilike: (field: string, pattern: string) => ({
                        limit: (n: number) => ({
                            data: table === 'products' ? [{ id: 'mock-ps5-id', name: 'PlayStation 5', price: 500 }] : [],
                            error: null,
                            // Support maybeSingle, single chain enders if needed
                            maybeSingle: async () => ({ data: { id: 'mock-ps5-id' }, error: null }),
                        }),
                        data: table === 'products' ? [{ id: 'mock-ps5-id', name: 'PlayStation 5', price: 500 }] : [],
                        error: null
                    }),
                    eq: (field: string, value: any) => ({
                        single: async () => {
                            if (table === 'profiles' && field === 'id') {
                                const user = MOCK_PROFILES.find(p => p.id === value);
                                return { data: user || null, error: null };
                            }
                            if (table === 'kyc' && field === 'user_id') {
                                const kyc = MOCK_KYC.find(k => k.user_id === value);
                                return { data: kyc || null, error: null };
                            }
                            return { data: null, error: null };
                        },
                        maybeSingle: async () => {
                            if (table === 'profiles' && field === 'id') {
                                const user = MOCK_PROFILES.find(p => p.id === value);
                                return { data: user || null, error: null };
                            }
                            if (table === 'kyc' && field === 'user_id') {
                                const kyc = MOCK_KYC.find(k => k.user_id === value);
                                return { data: kyc || null, error: null };
                            }
                            return { data: null, error: null };
                        },
                        order: () => ({
                            limit: (n: number) => ({
                                single: async () => {
                                    // Fallback for when single() is called after limit()
                                    if (table === 'kyc' && field === 'user_id') {
                                        // Simulate sorting by taking the last one for now or just finding one
                                        const kyc = MOCK_KYC.find(k => k.user_id === value);
                                        return { data: kyc || null, error: null };
                                    }
                                    return { data: null, error: null };
                                },
                                data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => r[field] === value).slice(0, n) : [],
                                error: null
                            }),
                            data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => r[field] === value) : [],
                            error: null
                        }),
                        limit: (n: number) => ({
                            data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => r[field] === value).slice(0, n) : [],
                            error: null
                        })
                    }),
                    in: (field: string, values: any[]) => ({
                        order: () => ({
                            limit: (n: number) => ({
                                data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => values.includes(r[field])).slice(0, n) : [],
                                error: null
                            }),
                            data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => values.includes(r[field])) : [],
                            error: null
                        })
                    }),
                    order: () => ({
                        limit: (n: number) => ({
                            data: table === 'rentals' ? MOCK_RENTALS.slice(0, n) :
                                table === 'orders' ? MOCK_ORDERS.slice(0, n) :
                                    table === 'profiles' ? MOCK_PROFILES.slice(0, n) :
                                        table === 'kyc' ? MOCK_KYC.slice(0, n) : [],
                            error: null
                        }),
                        data: table === 'profiles' ? MOCK_PROFILES :
                            table === 'rentals' ? MOCK_RENTALS :
                                table === 'orders' ? MOCK_ORDERS :
                                    table === 'kyc' ? MOCK_KYC : [],
                        error: null
                    }),
                    gte: (field: string, value: any) => ({
                        lte: (field2: string, value2: any) => ({
                            in: (field3: string, values: any[]) => ({
                                data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => values.includes(r[field3])) : [],
                                error: null
                            }),
                            data: table === 'rentals' ? MOCK_RENTALS :
                                table === 'orders' ? MOCK_ORDERS :
                                    table === 'sales' ? [] : [],
                            error: null
                        }),
                        in: (field2: string, values: any[]) => ({
                            data: table === 'rentals' ? MOCK_RENTALS.filter((r: any) => values.includes(r[field2])) : [],
                            error: null
                        }),
                        eq: (field2: string, value2: any) => ({
                            data: table === 'orders' ? MOCK_ORDERS.filter((o: any) => o[field2] === value2) : [],
                            error: null
                        }),
                        data: table === 'rentals' ? MOCK_RENTALS :
                            table === 'orders' ? MOCK_ORDERS :
                                table === 'sales' ? [] : [],
                        error: null
                    }),
                    lte: (field: string, value: any) => ({
                        data: table === 'rentals' ? MOCK_RENTALS :
                            table === 'orders' ? MOCK_ORDERS : [],
                        error: null
                    }),
                }),
                insert: async (data: any) => {
                    if (table === 'kyc') {
                        const newKyc = {
                            id: MOCK_KYC.length + 1,
                            status: 'pending', // Default status
                            submitted_at: new Date().toISOString(),
                            ...data[0] // Assuming single insert for simulation
                        };
                        MOCK_KYC.push(newKyc);
                        saveToStorage('supabase.mock.kyc', MOCK_KYC);
                        console.log("⚠️ SIMULATION: New KYC Submitted", newKyc);
                        return { data: [newKyc], error: null };
                    }
                    if (table === 'rentals') {
                        // Handle Mock Rental Insert
                        const newRental = {
                            id: crypto.randomUUID(),
                            created_at: new Date().toISOString(),
                            status: 'active',
                            user: { full_name: 'Demo User', avatar_url: '' }, // Default join fallback
                            product: { name: 'Console', images: [] }, // Default join fallback
                            ...data[0] // User provided data overrides defaults
                        };

                        // Mock the joins for immediate UI feedback if possible
                        // We try to find the actual user/product to populate the joins
                        if (newRental.user_id) {
                            const u = MOCK_PROFILES.find(p => p.id === newRental.user_id);
                            if (u) newRental.user = u;
                        }
                        if (newRental.product_id) {
                            // Can't easily access PRODUCTS here as it might be server-side or not imported
                            // But we can try if we had MOCK_PRODUCTS. For now use placeholder.
                        }

                        MOCK_RENTALS.unshift(newRental); // Add to top
                        saveToStorage('supabase.mock.rentals', MOCK_RENTALS);
                        console.log("⚠️ SIMULATION: New Rental Created", newRental);
                        return { data: [newRental], error: null };
                    }
                    return { data: null, error: null };
                },
                update: (updates: any) => ({
                    eq: async (field: string, value: any) => {
                        console.log(`⚠️ SIMULATION: Updating ${table} where ${field}=${value}`, updates);
                        if (table === 'profiles' && field === 'id') {
                            MOCK_PROFILES = MOCK_PROFILES.map(p => p.id === value ? { ...p, ...updates } : p);
                            saveToStorage('supabase.mock.profiles', MOCK_PROFILES);
                            return { data: [MOCK_PROFILES.find(p => p.id === value)], error: null };
                        }
                        if (table === 'rentals' && field === 'id') {
                            MOCK_RENTALS = MOCK_RENTALS.map(r => r.id === value ? { ...r, ...updates } : r);
                            saveToStorage('supabase.mock.rentals', MOCK_RENTALS);
                            return { data: [MOCK_RENTALS.find(r => r.id === value)], error: null };
                        }
                        if (table === 'kyc' && field === 'id') {
                            MOCK_KYC = MOCK_KYC.map(k => k.id === value ? { ...k, ...updates } : k);
                            saveToStorage('supabase.mock.kyc', MOCK_KYC);
                            const updatedKyc = MOCK_KYC.find(k => k.id === value);

                            // Propagate status to Profile if Approved/Rejected
                            if (updates.status && updatedKyc) {
                                MOCK_PROFILES = MOCK_PROFILES.map(p =>
                                    p.id === updatedKyc.user_id ? { ...p, kyc_status: updates.status } : p
                                );
                                saveToStorage('supabase.mock.profiles', MOCK_PROFILES);
                                console.log(`⚠️ SIMULATION: Propagated KYC Status '${updates.status}' to User ${updatedKyc.user_id}`);
                            }
                            return { data: [updatedKyc], error: null };
                        }
                        return { data: updates, error: null };
                    }
                }),
                delete: () => ({ eq: async () => ({ data: null, error: null }) }),
            }),
            storage: {
                from: (bucket: string) => ({
                    upload: async (path: string, file: File) => {
                        console.log(`⚠️ SIMULATION: Uploading ${file.name} to ${bucket}/${path}`);
                        return { data: { path }, error: null };
                    },
                    getPublicUrl: (path: string) => {
                        return { data: { publicUrl: `https://placeholder.co/storage/${bucket}/${path}` } };
                    }
                })
            },
            channel: (name: string) => ({
                on: function (event: string, filter: any, callback: Function) {
                    console.log(`⚠️ SIMULATION: Subscribed to channel '${name}' event '${event}'`);
                    return this;
                },
                subscribe: function () {
                    console.log(`⚠️ SIMULATION: Channel '${name}' subscribed`);
                    return this;
                }
            }),
            removeChannel: (channel: any) => {
                console.log(`⚠️ SIMULATION: Channel removed`);
            }
        } as any;
    }

    return createBrowserClient(supabaseUrl, supabaseKey!)
}
