CREATE TABLE IF NOT EXISTS public_college_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    college_name TEXT NOT NULL,
    major TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public_college_requests ENABLE ROW LEVEL SECURITY;

-- Allow inserts from the service role (Server Actions) but deny any direct public web access
DROP POLICY IF EXISTS "Deny all public access to public_college_requests" ON public_college_requests;
CREATE POLICY "Deny all public access to public_college_requests" ON public_college_requests
    FOR ALL
    TO public
    USING (false);
