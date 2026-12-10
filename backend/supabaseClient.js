import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Carga las variables definidas en backend/.env
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("ERROR: Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en backend/.env");
    process.exit(1);
}

// Cliente con privilegios de servidor (uso exclusivo en backend)
export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false,
    },
});