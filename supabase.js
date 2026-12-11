import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

const SUPABASE_URL = 'https://gmzyjezqswyrhdatqmib.supabase.co';
const SUPABASE_KEY = 'sb_publishable_dtlYe4eFHYFOhqYg27dIpg_oxIO6jkj';

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);