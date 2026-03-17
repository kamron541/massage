
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ubukgcxuemlpxayqytuv.supabase.co';
const supabaseKey = 'sb_publishable_fBpc2lAR3JLpwpbkbgnIEQ_CvaGnxf8'; // Using the key from the codebase

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log('Checking messages table...');
    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error selecting from messages:', error);
    } else {
        console.log('Successfully selected from messages:', data);
    }

    console.log('\nChecking profiles table...');
    const { data: pData, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .limit(1);

    if (pError) {
        console.error('Error selecting from profiles:', pError);
    } else {
        console.log('Successfully selected from profiles:', pData);
    }
}

check();
