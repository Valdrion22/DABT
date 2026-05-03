-- Fix duplicate auth.users: delete @school.om duplicates, keep @dabt.local, then update

DO $$
DECLARE
  v_dabt_user RECORD;
  v_school_id UUID;
  v_deleted INTEGER := 0;
  v_updated INTEGER := 0;
BEGIN
  -- For each @dabt.local user
  FOR v_dabt_user IN
    SELECT id, email, REPLACE(email, '@dabt.local', '@school.om') as new_email
    FROM auth.users
    WHERE email LIKE '%@dabt.local'
  LOOP
    -- Check if @school.om version exists
    SELECT id INTO v_school_id
    FROM auth.users
    WHERE email = v_dabt_user.new_email
      AND id != v_dabt_user.id
    LIMIT 1;
    
    IF v_school_id IS NOT NULL THEN
      -- Delete @school.om duplicate
      DELETE FROM auth.identities WHERE user_id = v_school_id;
      DELETE FROM auth.users WHERE id = v_school_id;
      v_deleted := v_deleted + 1;
      RAISE NOTICE '🗑️ Deleted duplicate: % (%)', v_dabt_user.new_email, v_school_id;
    END IF;
    
    -- Now update @dabt.local to @school.om
    UPDATE auth.users
    SET 
      email = v_dabt_user.new_email,
      updated_at = NOW()
    WHERE id = v_dabt_user.id;
    
    -- Update identity
    UPDATE auth.identities
    SET 
      identity_data = jsonb_set(
        identity_data,
        '{email}',
        to_jsonb(v_dabt_user.new_email)
      ),
      updated_at = NOW()
    WHERE user_id = v_dabt_user.id;
    
    v_updated := v_updated + 1;
  END LOOP;
  
  RAISE NOTICE '✅ Deleted % duplicates, updated % records', v_deleted, v_updated;
END $$;
