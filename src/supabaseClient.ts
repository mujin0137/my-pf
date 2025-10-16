import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mroftzemgiwmvinhsyad.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1yb2Z0emVtZ2l3bXZpbmhzeWFkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NTUzMjMsImV4cCI6MjA3NDQzMTMyM30.OzEhm8YHackeE0q1Jn8qxdcxb9RvrT_7NVZE_cWyj3U";
export const supabase = createClient(supabaseUrl, supabaseKey);
