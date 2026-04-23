-- Update tier calculation function with lower thresholds for easier testing
-- Run this in your Supabase SQL Editor to update tier thresholds

-- Drop and recreate the tier calculation function with new thresholds
CREATE OR REPLACE FUNCTION calculate_user_tier(total_spent DECIMAL)
RETURNS VARCHAR AS $$
BEGIN
  -- Lowered thresholds for easier testing
  IF total_spent >= 500 THEN
    RETURN 'platinum';  -- $500+ (was $5,000)
  ELSIF total_spent >= 200 THEN
    RETURN 'gold';      -- $200+ (was $2,000)
  ELSIF total_spent >= 50 THEN
    RETURN 'silver';    -- $50+ (was $500)
  ELSE
    RETURN 'bronze';    -- $0+
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Also update any existing users' tiers based on their current total_spent
UPDATE users
SET tier = calculate_user_tier(total_spent)
WHERE id IS NOT NULL;

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Tier thresholds updated successfully!';
  RAISE NOTICE 'New thresholds: Bronze: $0+, Silver: $50+, Gold: $200+, Platinum: $500+';
  RAISE NOTICE 'All existing users tiers have been recalculated';
END $$;
