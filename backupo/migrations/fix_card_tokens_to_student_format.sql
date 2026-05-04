-- Fix card tokens to use STUDENT:{id} format
-- Replaces CARD-{hash}-{school}-{grade}-{section}-{number} with simple STUDENT:{id}

DO $$
DECLARE
  v_updated INTEGER := 0;
  v_student RECORD;
BEGIN
  RAISE NOTICE 'Updating card tokens to STUDENT:{id} format...';
  
  FOR v_student IN
    SELECT id, card_token
    FROM students
    WHERE card_token IS NOT NULL
      AND card_token NOT LIKE 'STUDENT:%'
    ORDER BY id
  LOOP
    UPDATE students
    SET card_token = 'STUDENT:' || v_student.id
    WHERE id = v_student.id;
    
    v_updated := v_updated + 1;
    
    IF v_updated % 100 = 0 THEN
      RAISE NOTICE 'Updated % students...', v_updated;
    END IF;
  END LOOP;
  
  RAISE NOTICE '';
  RAISE NOTICE '✅ Updated % card tokens to STUDENT:{id} format', v_updated;
  
  -- Show sample of updated tokens
  RAISE NOTICE '';
  RAISE NOTICE 'Sample updated tokens:';
  FOR v_student IN
    SELECT id, card_token, full_name_ar
    FROM students
    WHERE card_token LIKE 'STUDENT:%'
    ORDER BY id
    LIMIT 5
  LOOP
    RAISE NOTICE '  ID: %, Token: %, Name: %', v_student.id, v_student.card_token, v_student.full_name_ar;
  END LOOP;
END $$;