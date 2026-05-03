-- Delete duplicate @school.om auth.users created by migration
-- Keep only the original ones (that were updated from @dabt.local)

DO $$
DECLARE
  v_school_id UUID := '62e9ac1a-9c3b-426a-9847-efa0b0c94345';
  v_user RECORD;
  v_auth_ids UUID[];
  v_keep_id UUID;
  v_delete_id UUID;
BEGIN
  -- For each user in public.users
  FOR v_user IN
    SELECT id, email, username
    FROM public.users
    WHERE school_id = v_school_id
      AND email LIKE '%@school.om'
  LOOP
    -- Find all auth.users with this email
    SELECT array_agg(id ORDER BY created_at) INTO v_auth_ids
    FROM auth.users
    WHERE email = v_user.email;
    
    IF array_length(v_auth_ids, 1) > 1 THEN
      -- Keep first (oldest), delete rest
      v_keep_id := v_auth_ids[1];
      
      FOR i IN 2..array_length(v_auth_ids, 1) LOOP
        v_delete_id := v_auth_ids[i];
        
        -- Delete identity
        DELETE FROM auth.identities
        WHERE user_id = v_delete_id;
        
        -- Delete auth.users
        DELETE FROM auth.users
        WHERE id = v_delete_id;
        
        RAISE NOTICE '🗑️ Deleted duplicate: % (kept %)', v_delete_id, v_keep_id;
      END LOOP;
      
      -- Update public.users to use kept ID
      IF v_user.id != v_keep_id THEN
        RAISE NOTICE '⚠️ public.users ID mismatch for %: % vs %', v_user.email, v_user.id, v_keep_id;
      END IF;
    END IF;
  END LOOP;
  
  RAISE NOTICE '✅ Cleanup complete';
END $$;
