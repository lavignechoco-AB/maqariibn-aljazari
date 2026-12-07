import { base44 } from "@/api/base44Client";

const strip = ({ id, created_date, updated_date, created_by_id, ...rest }) => rest;

async function snapshot(kind, record, label) {
  await base44.entities.ContentVersion.create({ kind, record_id: record.id, label, snapshot: strip(record) });
}

export async function saveIdentity(current, data) {
  if (current) {
    await snapshot("identity", current, "نسخة الهوية قبل التعديل");
    return base44.entities.SiteIdentity.update(current.id, data);
  }
  return base44.entities.SiteIdentity.create(data);
}

export async function saveProgram(current, data) {
  if (current?.id) {
    await snapshot("program", current, current.title);
    return base44.entities.Program.update(current.id, data);
  }
  return base44.entities.Program.create(data);
}

export async function deleteProgram(program) {
  await snapshot("program", program, `محذوف: ${program.title}`);
  return base44.entities.Program.delete(program.id);
}

export async function moveProgram(programs, index, dir) {
  const other = programs[index + dir];
  if (!other) return;
  const a = programs[index];
  await base44.entities.Program.bulkUpdate([
    { id: a.id, order: index + dir + 1 },
    { id: other.id, order: index + 1 },
  ]);
}

export async function restoreVersion(version) {
  const Entity = version.kind === "identity" ? base44.entities.SiteIdentity : base44.entities.Program;
  let existing = null;
  try { existing = await Entity.get(version.record_id); } catch (e) { existing = null; }
  if (existing) {
    await snapshot(version.kind, existing, "نسخة قبل الاسترجاع");
    return Entity.update(version.record_id, version.snapshot);
  }
  return Entity.create(version.snapshot);
}

export async function uploadImage(file) {
  const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
  return file_url;
}