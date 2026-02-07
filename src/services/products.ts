import { createClient } from "@/utils/supabase/client";
import { Product, ProductType, ProductCategory } from "@/types";
export type { Product, ProductType, ProductCategory };

const PRODUCTS_STORAGE_KEY = 'console_zone_products_v1';

/**
 * Robust Fetch: Tries Supabase, falls back to LocalStorage
 */
export const getProducts = async (type?: ProductType, category?: string, includeHidden: boolean = false): Promise<Product[]> => {
    let products: Product[] = [];

    try {
        const supabase = createClient();
        let query = supabase
            .from('products')
            .select('*');

        if (!includeHidden) {
            query = query.neq('status', 'hidden');
        }

        if (type) query = query.eq('type', type);

        // Note: Category in DB is enum 'PS5' | 'Xbox' etc.
        if (category && category !== 'All') {
            if (category === 'Consoles') query = query.in('category', ['PS5', 'Xbox', 'PS4']);
            else if (category === 'VR') query = query.eq('category', 'VR');
            else if (category === 'Controllers') query = query.eq('category', 'Accessory');
            else query = query.eq('category', category);
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        products = data || [];

        // Sync local storage if success
        if (products.length > 0 && typeof window !== 'undefined') {
            // We only cache public products potentially? Or separate cache?
            // For simplicity, let's only cache if includeHidden is false (public view)
            if (!includeHidden) {
                localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
            }
        }
    } catch (error) {
        console.warn("Supabase fetch failed, falling back to localStorage:", error);
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
            products = stored ? JSON.parse(stored) : [];

            // Apply filtering locally if needed
            if (!includeHidden) products = products.filter(p => p.status !== 'hidden');
            if (type) products = products.filter(p => p.type === type);
            if (category && category !== 'All') {
                if (category === 'Consoles') products = products.filter(p => ['PS5', 'Xbox', 'PS4'].includes(p.category));
                else if (category === 'VR') products = products.filter(p => p.category === 'VR');
                else if (category === 'Controllers') products = products.filter(p => p.category === 'Accessory');
                else products = products.filter(p => p.category === category);
            }
        }
    }

    // MAP FOR UI COMPATIBILITY (image singular)
    return products.map(p => ({
        ...p,
        image: (p as any).image || p.images?.[0] || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600'
    }));
};

export const getProductById = async (id: string) => {
    try {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return {
            ...data,
            image: (data as any).image || data.images?.[0]
        } as Product;
    } catch (error) {
        // Fallback for individual product view
        if (typeof window !== 'undefined') {
            const stored = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || '[]');
            const found = stored.find((p: Product) => p.id === id);
            if (found) {
                return {
                    ...found,
                    image: (found as any).image || found.images?.[0]
                };
            }
            return null;
        }
        throw error;
    }
};

export const updateProductStock = async (id: string, newStock: number) => {
    try {
        const supabase = createClient();
        const { error } = await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', id);

        if (error) throw error;
    } catch (error) {
        console.warn("Supabase stock update failed, updating localStorage:", error);
        if (typeof window !== 'undefined') {
            const existing = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || '[]');
            const updated = existing.map((p: Product) =>
                p.id === id ? { ...p, stock: newStock } : p
            );
            localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updated));
        }
    }
};

export const createProduct = async (productData: any) => {
    const images = productData.images || (productData.image ? [productData.image] : ['https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600']);
    const formatted = {
        ...productData,
        id: productData.id || crypto.randomUUID(),
        images,
        created_at: new Date().toISOString()
    };

    try {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('products')
            .insert([formatted])
            .select()
            .single();

        if (error) throw error;
        return {
            ...data,
            image: (data as any).image || data.images?.[0]
        };
    } catch (error) {
        console.warn("Supabase create failed, using localStorage:", error);
        if (typeof window !== 'undefined') {
            const existing = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || '[]');
            localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify([...existing, formatted]));
            return {
                ...formatted,
                image: formatted.image || formatted.images?.[0]
            };
        }
        throw error;
    }
};

export const createProductsBatch = async (productsData: any[]) => {
    const formattedProducts = productsData.map(({ image, ...p }) => ({
        ...p,
        id: p.id || crypto.randomUUID(),
        images: p.images || (image ? [image] : ['https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600']),
        created_at: new Date().toISOString()
    }));

    try {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('products')
            .insert(formattedProducts)
            .select();

        if (error) throw error;
        return data.map((p: any) => ({ ...p, image: (p as any).image || p.images?.[0] }));
    } catch (error) {
        console.warn("Supabase batch insert failed, saving to localStorage:", error);
        if (typeof window !== 'undefined') {
            const existing = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || '[]');
            const updated = [...existing, ...formattedProducts];
            localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updated));
            return formattedProducts.map((p: any) => ({ ...p, image: (p as any).image || p.images?.[0] }));
        }
        throw error;
    }
};

export const updateProduct = async (id: string, productData: Partial<Product>) => {
    try {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('products')
            .update(productData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return { ...data, image: (data as any).image || data.images?.[0] };
    } catch (error) {
        if (typeof window !== 'undefined') {
            const existing = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || '[]');
            const updated = existing.map((p: Product) => p.id === id ? { ...p, ...productData } : p);
            localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updated));
            const found = updated.find((p: Product) => p.id === id);
            return found ? { ...found, image: (found as any).image || found.images?.[0] } : null;
        }
        throw error;
    }
};

export const deleteProduct = async (id: string) => {
    try {
        const supabase = createClient();
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);

        if (error) throw error;
    } catch (error) {
        if (typeof window !== 'undefined') {
            const existing = JSON.parse(localStorage.getItem(PRODUCTS_STORAGE_KEY) || '[]');
            const updated = existing.filter((p: Product) => p.id !== id);
            localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(updated));
        }
    }
};

export const seedProducts = async () => {
    const newProducts = [
        // Buy Products
        {
            name: "PS5 Digital Edition",
            description: "Go all digital with the PS5 Digital Edition. 4K-TV gaming and up to 120fps.",
            price: 39999,
            type: 'buy',
            category: 'PS5',
            stock: 5,
            images: ["/images/products/ps5.png"]
        },
        {
            name: "Xbox Series S",
            description: "Next-gen performance in the smallest Xbox ever. Digital-only console.",
            price: 29999,
            type: 'buy',
            category: 'Xbox',
            stock: 8,
            images: ["/images/products/xbox.png"]
        },
        {
            name: "PlayStation VR2 Headset",
            description: "Escape into worlds that feel, look and sound truly real with PS VR2.",
            price: 54999,
            type: 'buy',
            category: 'VR',
            stock: 3,
            images: ["/images/products/ps5.png"]
        },
        {
            name: "DualSense Gray Camouflage",
            description: "Bring a fresh urban aesthetic to your gaming setup with this special edition controller.",
            price: 6499,
            type: 'buy',
            category: 'Accessory',
            stock: 12,
            images: ["/images/products/dualsense.png"]
        },
        {
            name: "God of War Ragnarök",
            description: "Join Kratos and Atreus on a mythic journey for answers before Ragnarök arrives.",
            price: 4999,
            type: 'buy',
            category: 'PS5',
            stock: 15,
            images: ["/images/products/ps5.png"]
        },
        // Rental Products
        {
            name: "Nintendo Switch Lite",
            description: "Dedicated to handheld play. Compact and lightweight for gaming on the go.",
            price: 1499,
            type: 'rental',
            category: 'Switch',
            stock: 10,
            images: ["/images/products/switch-oled.png"]
        },
        {
            name: "PlayStation 4 Pro",
            description: "Dynamic 4K gaming and 4K entertainment. The most powerful PS4 ever.",
            price: 2499,
            type: 'rental',
            category: 'PS4',
            stock: 4,
            images: ["/images/products/ps5.png"]
        },
        {
            name: "Meta Quest 3 (128GB)",
            description: "Breakthrough mixed reality that transforms your home into a virtual playground.",
            price: 3999,
            type: 'rental',
            category: 'VR',
            stock: 2,
            images: ["/images/products/ps5.png"]
        }
    ];

    return await createProductsBatch(newProducts);
};
