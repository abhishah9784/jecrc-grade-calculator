import { isAdminEmail, supabase } from './supabase';

export function mapDbCourseToUi(row) {
  return {
    id: row.id,
    semesterId: row.semester_id,
    name: row.name ?? '',
    type: row.type ?? 'theory',
    credits: row.credits !== null && row.credits !== undefined ? String(row.credits) : '3',
    assignment: row.assignment !== null && row.assignment !== undefined ? String(row.assignment) : '',
    inSem1: row.in_sem_1 !== null && row.in_sem_1 !== undefined ? String(row.in_sem_1) : '',
    inSem2: row.in_sem_2 !== null && row.in_sem_2 !== undefined ? String(row.in_sem_2) : '',
    endSem: row.end_sem !== null && row.end_sem !== undefined ? String(row.end_sem) : '',
    entryMode: row.entry_mode ?? 'marks',
    directMarks: row.direct_marks !== null && row.direct_marks !== undefined ? String(row.direct_marks) : '',
    directGrade: row.direct_grade ?? '',
    sortOrder: row.sort_order ?? 0,
  };
}

function toNullableNumber(val) {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export function mapUiCourseToDbPatch(course) {
  const parsedCredits = toNullableNumber(course.credits);
  return {
    name: course.name ?? '',
    type: course.type ?? 'theory',
    credits: parsedCredits !== null && parsedCredits > 0 ? parsedCredits : 1,
    assignment: toNullableNumber(course.assignment),
    in_sem_1: toNullableNumber(course.inSem1),
    in_sem_2: toNullableNumber(course.inSem2),
    end_sem: toNullableNumber(course.endSem),
    entry_mode: course.entryMode === 'grade' ? 'grade' : 'marks',
    direct_marks: toNullableNumber(course.directMarks),
    direct_grade: course.directGrade ?? '',
  };
}

export async function ensureUserProfile(user, extraMetadata = {}) {
  const email = user.email ?? '';
  const meta = user.user_metadata ?? {};
  const fallbackName =
    extraMetadata.full_name ||
    meta.full_name ||
    meta.name ||
    (email ? email.split('@')[0] : 'Student');

  const { data: existing, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (fetchError) throw fetchError;

  const nowIso = new Date().toISOString();

  if (existing) {
    const updates = {
      last_login_at: nowIso,
      last_seen_at: nowIso,
    };
    if (!existing.full_name && fallbackName) updates.full_name = fallbackName;
    if (extraMetadata.roll_no && !existing.roll_no) updates.roll_no = extraMetadata.roll_no;
    if (extraMetadata.branch && !existing.branch) updates.branch = extraMetadata.branch;

    const { data: updated, error: updateErr } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (updateErr) throw updateErr;
    return updated;
  }

  const { data: inserted, error: insertErr } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      email,
      full_name: fallbackName,
      roll_no: extraMetadata.roll_no ?? meta.roll_no ?? '',
      branch: extraMetadata.branch ?? meta.branch ?? '',
      role: isAdminEmail(email) ? 'admin' : 'student',
      last_login_at: nowIso,
      last_seen_at: nowIso,
    })
    .select()
    .single();

  if (insertErr) throw insertErr;
  return inserted;
}

export async function touchLastSeen(userId) {
  await supabase
    .from('profiles')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', userId);
}

export async function updateUserProfile(userId, patch) {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchUserAcademicData(userId) {
  const [{ data: semRows, error: semErr }, { data: courseRows, error: courseErr }] =
    await Promise.all([
      supabase
        .from('semesters')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('courses')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
    ]);

  if (semErr) throw semErr;
  if (courseErr) throw courseErr;

  let semesters = semRows ?? [];

  if (semesters.length === 0) {
    const { data: createdSem, error: createErr } = await supabase
      .from('semesters')
      .insert({ user_id: userId, name: 'Semester 1', sort_order: 0 })
      .select()
      .single();

    if (createErr) throw createErr;
    semesters = [createdSem];
  }

  const coursesBySem = new Map();
  for (const row of courseRows ?? []) {
    const mapped = mapDbCourseToUi(row);
    const list = coursesBySem.get(row.semester_id) ?? [];
    list.push(mapped);
    coursesBySem.set(row.semester_id, list);
  }

  return semesters.map((sem) => ({
    id: sem.id,
    name: sem.name,
    sortOrder: sem.sort_order,
    courses: coursesBySem.get(sem.id) ?? [],
  }));
}

export async function createSemesterRow(userId, name, sortOrder) {
  const { data, error } = await supabase
    .from('semesters')
    .insert({ user_id: userId, name, sort_order: sortOrder })
    .select()
    .single();

  if (error) throw error;
  return { id: data.id, name: data.name, sortOrder: data.sort_order, courses: [] };
}

export async function renameSemesterRow(semesterId, name) {
  const { error } = await supabase
    .from('semesters')
    .update({ name })
    .eq('id', semesterId);

  if (error) throw error;
}

export async function deleteSemesterRow(semesterId) {
  const { error } = await supabase
    .from('semesters')
    .delete()
    .eq('id', semesterId);

  if (error) throw error;
}

export async function createCourseRow(userId, semesterId, courseTemplate, sortOrder) {
  const payload = {
    user_id: userId,
    semester_id: semesterId,
    sort_order: sortOrder,
    ...mapUiCourseToDbPatch(courseTemplate),
  };

  const { data, error } = await supabase
    .from('courses')
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return mapDbCourseToUi(data);
}

export async function createCourseRowsBulk(userId, semesterId, courses) {
  if (courses.length === 0) return [];
  const payload = courses.map((course, idx) => ({
    user_id: userId,
    semester_id: semesterId,
    sort_order: idx,
    ...mapUiCourseToDbPatch(course),
  }));

  const { data, error } = await supabase
    .from('courses')
    .insert(payload)
    .select();

  if (error) throw error;
  return (data ?? []).map(mapDbCourseToUi);
}

export async function updateCourseRow(courseId, course) {
  const { error } = await supabase
    .from('courses')
    .update(mapUiCourseToDbPatch(course))
    .eq('id', courseId);

  if (error) throw error;
}

export async function deleteCourseRow(courseId) {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', courseId);

  if (error) throw error;
}

export async function clearSemesterCourses(semesterId) {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('semester_id', semesterId);

  if (error) throw error;
}

export async function replaceAllSemestersWithSample(userId, sampleSemesters) {
  const { error: delErr } = await supabase
    .from('semesters')
    .delete()
    .eq('user_id', userId);

  if (delErr) throw delErr;

  const createdSemesters = [];
  for (let i = 0; i < sampleSemesters.length; i += 1) {
    const sem = sampleSemesters[i];
    const newSem = await createSemesterRow(userId, sem.name, i);
    const createdCourses = await createCourseRowsBulk(userId, newSem.id, sem.courses);
    createdSemesters.push({
      ...newSem,
      courses: createdCourses,
    });
  }

  return createdSemesters;
}

export async function adminDeleteProfile(userId) {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', userId);

  if (error) throw error;
}

export async function fetchAdminDashboardData() {
  const [
    { data: profiles, error: pErr },
    { data: semesters, error: sErr },
    { data: courses, error: cErr },
  ] = await Promise.all([
    supabase.from('profiles').select('*').order('last_seen_at', { ascending: false }),
    supabase
      .from('semesters')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('courses')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
  ]);

  if (pErr) throw pErr;
  if (sErr) throw sErr;
  if (cErr) throw cErr;

  return {
    profiles: profiles ?? [],
    semesters: semesters ?? [],
    courses: courses ?? [],
  };
}
