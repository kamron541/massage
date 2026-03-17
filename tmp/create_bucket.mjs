import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://ubukgcxuemlpxayqytuv.supabase.co';
const supabaseKey = 'sb_publishable_fBpc2lAR3JLpwpbkbgnIEQ_CvaGnxf8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function createBucket() {
    const { data, error } = await supabase.storage.createBucket('voice-messages', {
        public: true,
        allowedMimeTypes: ['audio/*'],
        fileSizeLimit: 10485760 // 10MB
    });
    console.log('Create Bucket Data:', data);
    if (error) console.log('Create Bucket Error:', error);
}
createBucket();
