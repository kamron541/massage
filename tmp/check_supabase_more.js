
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ubukgcxuemlpxayqytuv.supabase.co';
const supabaseKey = 'sb_publishable_fBpc2lAR3JLpwpbkbgnIEQ_CvaGnxf8';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log('Listing all tables in public schema...');
    // This is a bit tricky with just the client key, but we can try to query information_schema if enabled
    const { data, error } = await supabase.rpc('get_tables_info'); // If custom function exists

    if (error) {
        // Fallback: try common chat tables
        const tables = ['messages', 'chats', 'conversations', 'rooms'];
        for (const table of tables) {
            const { error: tError } = await supabase.from(table).select('*').limit(1);
            if (tError) {
                console.log(`Table '${table}' error: ${tError.message}`);
            } else {
                console.log(`Table '${table}' exists.`);
            }
        }
    } else {
        console.log('Tables:', data);
    }
}

check();
