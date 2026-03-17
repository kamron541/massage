import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://ubukgcxuemlpxayqytuv.supabase.co';
const supabaseKey = 'sb_publishable_fBpc2lAR3JLpwpbkbgnIEQ_CvaGnxf8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkBuckets() {
  const { data, error } = await supabase.storage.listBuckets();
  console.log('Data:', data);
  if (error) console.log('Error:', error);
}
checkBuckets();
