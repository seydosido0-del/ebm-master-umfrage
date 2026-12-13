
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://lvdxofsbmqbtvqchdhja.supabase.co'

const supabaseKey = 'HIER_DEINEN_VOLLSTÄNDIGEN_PUBLISHABLE_KEY_EINFÜGEN'

export const supabase = createClient(supabaseUrl, supabaseKey)
