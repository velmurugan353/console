import { createClient } from "@/utils/supabase/client";
import { SaleRecord, Product } from "@/types";

const SALES_STORAGE_KEY = 'ADM_SALES_RECORDS';

export const getDailyRevenue = async (): Promise<number> => {
    try {
        const supabase = createClient();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const { data, error } = await supabase
            .from('sales')
            .select('total_amount')
            .gte('created_at', today.toISOString())
            .eq('status', 'completed');

        if (error) throw error;
        const records = (data || []) as { total_amount: number }[];
        return records.reduce((sum: number, record) => sum + record.total_amount, 0);
    } catch (error) {
        console.warn("Supabase revenue fetch failed, using localStorage:", error);
        if (typeof window !== 'undefined') {
            const records: SaleRecord[] = JSON.parse(localStorage.getItem(SALES_STORAGE_KEY) || '[]');
            const today = new Date().toDateString();
            return records
                .filter((r: SaleRecord) => new Date(r.date).toDateString() === today && r.status === 'completed')
                .reduce((sum: number, r: SaleRecord) => sum + r.total_amount, 0);
        }
        return 0;
    }
};

export const getMonthlyRevenue = async (): Promise<number> => {
    try {
        const supabase = createClient();
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { data, error } = await supabase
            .from('sales')
            .select('total_amount')
            .gte('created_at', startOfMonth.toISOString())
            .eq('status', 'completed');

        if (error) throw error;
        const records = (data || []) as { total_amount: number }[];
        return records.reduce((sum, record) => sum + record.total_amount, 0);
    } catch (error) {
        console.warn("Supabase monthly revenue fetch failed, using localStorage:", error);
        if (typeof window !== 'undefined') {
            const records: SaleRecord[] = JSON.parse(localStorage.getItem(SALES_STORAGE_KEY) || '[]');
            const now = new Date();
            return records
                .filter(r => {
                    const d = new Date(r.date);
                    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && r.status === 'completed';
                })
                .reduce((sum, r) => sum + r.total_amount, 0);
        }
        return 0;
    }
};

export const getSales = async (): Promise<SaleRecord[]> => {
    try {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('sales')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return (data || []) as SaleRecord[];
    } catch (error) {
        console.warn("Supabase sales fetch failed, using localStorage:", error);
        if (typeof window !== 'undefined') {
            const records: SaleRecord[] = JSON.parse(localStorage.getItem(SALES_STORAGE_KEY) || '[]');
            return records.sort((a, b) => b.timestamp - a.timestamp);
        }
        return [];
    }
};

export const getTopSellingProducts = async (limit: number = 5): Promise<{ id: string, name: string, count: number, revenue: number }[]> => {
    try {
        const supabase = createClient();
        const { data, error } = await supabase
            .from('sales')
            .select('items')
            .eq('status', 'completed');

        if (error) throw error;

        const stats: Record<string, { name: string, count: number, revenue: number }> = {};

        data.forEach((record: any) => {
            const items = (record.items || []) as any[];
            items.forEach((item) => {
                if (!stats[item.product_id]) {
                    stats[item.product_id] = { name: item.product_name, count: 0, revenue: 0 };
                }
                stats[item.product_id].count += item.quantity;
                stats[item.product_id].revenue += item.total;
            });
        });

        return Object.entries(stats)
            .map(([id, s]) => ({ id, ...s }))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    } catch (error) {
        console.warn("Supabase analytics failed, using localStorage:", error);
        if (typeof window !== 'undefined') {
            const records: SaleRecord[] = JSON.parse(localStorage.getItem(SALES_STORAGE_KEY) || '[]');
            const stats: Record<string, { name: string, count: number, revenue: number }> = {};

            records
                .filter(r => r.status === 'completed')
                .forEach(record => {
                    record.items.forEach(item => {
                        if (!stats[item.product_id]) {
                            stats[item.product_id] = { name: item.product_name, count: 0, revenue: 0 };
                        }
                        stats[item.product_id].count += item.quantity;
                        stats[item.product_id].revenue += item.total;
                    });
                });

            return Object.entries(stats)
                .map(([id, s]) => ({ id, ...s }))
                .sort((a, b) => b.count - a.count)
                .slice(0, limit);
        }
        return [];
    }
};

export const recordSale = async (record: Omit<SaleRecord, 'id' | 'date' | 'timestamp'>): Promise<string | null> => {
    try {
        const supabase = createClient();
        const saleId = `SALE-${Date.now()}`;
        const newRecord = {
            ...record,
            id: saleId,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };

        const { error } = await supabase
            .from('sales')
            .insert([newRecord]);

        if (error) throw error;
        return saleId;
    } catch (error) {
        console.warn("Supabase sale record failed, using localStorage:", error);
        if (typeof window !== 'undefined') {
            const saleId = `SALE-${Date.now()}`;
            const newRecord: SaleRecord = {
                ...record,
                id: saleId,
                date: new Date().toISOString(),
                timestamp: Date.now()
            };
            const existing: SaleRecord[] = JSON.parse(localStorage.getItem(SALES_STORAGE_KEY) || '[]');
            localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify([...existing, newRecord]));
            return saleId;
        }
        return null;
    }
};
