import { randomUUID } from 'node:crypto';
import { getCurrentUserRole, isRoleAllowed } from '@/lib/auth';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { getSupabaseAdminClient } from '@/lib/supabase/server';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const DEFAULT_BUCKET = 'camp-images';

function getExtension(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '');
  return extension ? `.${extension}` : '';
}

export async function POST(request: Request) {
  try {
    const role = await getCurrentUserRole();

    if (!isRoleAllowed(role, ['admin', 'manager', 'owner'])) {
      return jsonError('Нужна авторизация администратора', 401);
    }

    const supabase = getSupabaseAdminClient();

    if (!supabase) {
      return jsonError('Supabase Storage не настроен. Укажите URL изображения вручную.', 503);
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return jsonError('Файл не найден', 422);
    }

    if (!file.type.startsWith('image/')) {
      return jsonError('Можно загружать только изображения', 422);
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return jsonError('Изображение должно быть не больше 5 МБ', 422);
    }

    const bucket = process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;
    const path = `camps/${randomUUID()}${getExtension(file.name)}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false
      });

    if (error) {
      throw new Error(error.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);

    return jsonOk({ url: data.publicUrl });
  } catch (error) {
    return handleApiError(error);
  }
}
