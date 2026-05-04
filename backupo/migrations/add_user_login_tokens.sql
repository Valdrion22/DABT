-- User login tokens for QR code authentication
-- Tokens are permanent and survive password changes

CREATE TABLE IF NOT EXISTS public.user_login_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  token_type TEXT NOT NULL DEFAULT 'qr_login',
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_used_at TIMESTAMPTZ,
  use_count INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_login_tokens_user_id ON public.user_login_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_user_login_tokens_token ON public.user_login_tokens(token) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_login_tokens_school_id ON public.user_login_tokens(school_id);

-- RLS
ALTER TABLE public.user_login_tokens ENABLE ROW LEVEL SECURITY;

-- Users can read their own tokens
CREATE POLICY user_login_tokens_select ON public.user_login_tokens
  FOR SELECT
  USING (
    user_id = auth.uid()
    OR school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid() AND role IN ('principal', 'admin'))
  );

-- Only admins/principals can create tokens
CREATE POLICY user_login_tokens_insert ON public.user_login_tokens
  FOR INSERT
  WITH CHECK (
    school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid() AND role IN ('principal', 'admin'))
  );

-- Only admins/principals can update tokens
CREATE POLICY user_login_tokens_update ON public.user_login_tokens
  FOR UPDATE
  USING (
    school_id IN (SELECT school_id FROM public.users WHERE id = auth.uid() AND role IN ('principal', 'admin'))
  );

-- Function to generate login token
CREATE OR REPLACE FUNCTION public.generate_user_login_token(
  p_user_id UUID,
  p_expires_days INTEGER DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_token TEXT;
  v_school_id UUID;
BEGIN
  -- Get user's school
  SELECT school_id INTO v_school_id
  FROM public.users
  WHERE id = p_user_id;
  
  IF v_school_id IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;
  
  -- Generate secure token
  v_token := encode(gen_random_bytes(32), 'base64');
  v_token := replace(replace(replace(v_token, '+', '-'), '/', '_'), '=', '');
  
  -- Insert token
  INSERT INTO public.user_login_tokens (
    user_id,
    school_id,
    token,
    token_type,
    expires_at
  ) VALUES (
    p_user_id,
    v_school_id,
    v_token,
    'qr_login',
    CASE WHEN p_expires_days IS NOT NULL THEN NOW() + (p_expires_days || ' days')::INTERVAL ELSE NULL END
  );
  
  RETURN v_token;
END;
$$;

GRANT EXECUTE ON FUNCTION public.generate_user_login_token(UUID, INTEGER) TO authenticated;

COMMENT ON TABLE public.user_login_tokens IS 'Permanent login tokens for QR code authentication';
COMMENT ON FUNCTION public.generate_user_login_token IS 'Generate a permanent login token for a user';
