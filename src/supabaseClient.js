import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dganywqchvwiiqjuolhj.supabase.co'
const supabaseKey = 'sb_publishable_tvc3gXqom3ZIH52RZqyQQg_fbZP_CXT'

export const supabase = createClient(supabaseUrl, supabaseKey)
