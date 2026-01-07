
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qspumxbcxontctxzkpex.supabase.co';
const supabaseAnonKey = 'sb_publishable_rbmTKFtzI78qk67A8nKn_g_ut7vAIUU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
