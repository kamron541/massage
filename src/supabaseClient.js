import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ubukgcxuemlpxayqytuv.supabase.co';
const supabaseKey = 'sb_publishable_fBpc2lAR3JLpwpbkbgnIEQ_CvaGnxf8';

export const supabase = createClient(supabaseUrl, supabaseKey);
