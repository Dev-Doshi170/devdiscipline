with affection_totals as (
  select
    couple_id,
    coalesce(sum(xp_earned), 0) as xp_to_remove
  from xp_log
  where reason = 'affection_drop'
  group by couple_id
),
next_couple_xp as (
  select
    couple_xp.couple_id,
    greatest(0, coalesce(couple_xp.total_xp, 0) - affection_totals.xp_to_remove) as total_xp
  from couple_xp
  join affection_totals on affection_totals.couple_id = couple_xp.couple_id
)
update couple_xp
set
  total_xp = next_couple_xp.total_xp,
  level = case
    when next_couple_xp.total_xp >= 12000 then 15 + floor((next_couple_xp.total_xp - 12000) / 1500)::integer
    when next_couple_xp.total_xp >= 10400 then 14
    when next_couple_xp.total_xp >= 9000 then 13
    when next_couple_xp.total_xp >= 7700 then 12
    when next_couple_xp.total_xp >= 6500 then 11
    when next_couple_xp.total_xp >= 5400 then 10
    when next_couple_xp.total_xp >= 4400 then 9
    when next_couple_xp.total_xp >= 3500 then 8
    when next_couple_xp.total_xp >= 2700 then 7
    when next_couple_xp.total_xp >= 2000 then 6
    when next_couple_xp.total_xp >= 1400 then 5
    when next_couple_xp.total_xp >= 900 then 4
    when next_couple_xp.total_xp >= 500 then 3
    when next_couple_xp.total_xp >= 200 then 2
    else 1
  end,
  updated_at = now()
from next_couple_xp
where next_couple_xp.couple_id = couple_xp.couple_id;

delete from xp_log
where reason = 'affection_drop';
