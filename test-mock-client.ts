import { createClient } from './client-mock';

async function test() {
    console.log("--- Starting Mock Client Test ---");

    // Force simulation mode by ensuring environment variables are unset/empty in this process if needed
    // But the code in client.ts checks for startsWith('http'), so if NEXT_PUBLIC_SUPABASE_URL is missing it will trigger.

    const supabase = createClient();

    console.log("\n1. Testing Auth Simulation...");
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'password123'
    });

    if (authError) {
        console.error("Auth Error:", authError);
    } else {
        console.log("Auth Success! User:", authData?.user?.email);
        console.log("User metadata:", authData?.user?.user_metadata?.full_name);
    }

    console.log("\n2. Testing Profiles Query Simulation...");
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select()
        .eq('id', 'mock-user')
        .single();

    if (profileError) {
        console.error("Profile Error:", profileError);
    } else {
        console.log("Fetched Profile:", profile?.full_name, "(KYC:", profile?.kyc_status, ")");
    }

    console.log("\n3. Testing Rentals Query Simulation...");
    const { data: rentals, error: rentalsError } = await (supabase
        .from('rentals')
        .select('*') as any)
        .order('created_at', { ascending: false })
        .limit(2);

    if (rentalsError) {
        console.error("Rentals Error:", rentalsError);
    } else {
        console.log("Fetched Rentals count:", rentals?.length);
        if (rentals?.length > 0) {
            console.log("Latest Rental ID:", rentals[0].id, "Status:", rentals[0].status);
        }
    }

    console.log("\n4. Testing Storage Simulation...");
    const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload('test-path.jpg', new File([], 'test.jpg') as any);

    if (uploadError) {
        console.error("Upload Error:", uploadError);
    } else {
        console.log("Upload Success! Path:", uploadData?.path);
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl('test-path.jpg');
        console.log("Public URL:", urlData.publicUrl);
    }

    console.log("\n--- Mock Client Test Finished ---");
}

test().catch(err => {
    console.error("Test failed unexpectedly:");
    console.error(err);
});
