drop policy if exists "Learning lessons follow course visibility" on public.igm_learning_lessons;
create policy "Learning lessons follow course and enrolment visibility"
on public.igm_learning_lessons for select to authenticated
using (
 exists (
  select 1 from public.igm_learning_courses c
  where c.id=course_id
   and (
    c.creator_user_id=(select auth.uid())
    or (
     c.status='published'
     and (
      is_preview
      or exists (
       select 1 from public.igm_learning_enrollments e
       where e.course_id=c.id and e.learner_user_id=(select auth.uid())
      )
     )
    )
   )
 )
);