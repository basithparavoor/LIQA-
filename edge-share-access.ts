// Supabase Edge Function: share-access
// Deploy with: slug=share-access, verify_jwt=false (JWT & admin role verified explicitly below).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS'
};

const ALLOWED_SHARED_ROLES = new Set(['editor', 'viewer', 'reception']);

function parseOptionalIsoDate(raw: unknown): { iso: string | null; error?: string } {
  const s = String(raw || '').trim();
  if (!s) return { iso: null };
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) {
    return { iso: null, error: 'Invalid date/time value provided.' };
  }
  return { iso: d.toISOString() };
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server configuration error.' }, 500);
  }

  const authHeader = req.headers.get('Authorization') || '';
  const jwt = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!jwt) {
    return jsonResponse({ error: 'Missing authorization token.' }, 401);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const { data: callerData, error: callerErr } = await adminClient.auth.getUser(jwt);
  if (callerErr || !callerData?.user) {
    return jsonResponse({ error: 'Invalid or expired session.' }, 401);
  }

  const caller = callerData.user;
  if (caller.app_metadata?.role !== 'admin') {
    return jsonResponse({ error: 'Only the primary admin can manage shared access.' }, 403);
  }

  try {
    if (req.method === 'GET') {
      const { data, error } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 200 });
      if (error) return jsonResponse({ error: error.message }, 400);

      const sharedUsers = (data?.users || [])
        .filter((u) => ALLOWED_SHARED_ROLES.has(String(u.app_metadata?.role || '')))
        .map((u) => ({
          id: u.id,
          email: u.email,
          name: u.user_metadata?.name || '',
          role: u.app_metadata?.role,
          active_from: u.app_metadata?.active_from || null,
          active_until: u.app_metadata?.active_until || null,
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at
        }));

      return jsonResponse({ users: sharedUsers });
    }

    const payload = await req.json().catch(() => ({}));

    if (req.method === 'POST') {
      const email = String(payload.email || '').trim().toLowerCase();
      const password = String(payload.password || '');
      const name = String(payload.name || '').trim();
      const role = String(payload.role || '').trim().toLowerCase();

      if (!email || !email.includes('@')) {
        return jsonResponse({ error: 'Valid email address is required.' }, 400);
      }
      if (password.length < 6) {
        return jsonResponse({ error: 'Password must be at least 6 characters.' }, 400);
      }
      if (!ALLOWED_SHARED_ROLES.has(role)) {
        return jsonResponse({ error: 'Only editor, viewer, or reception roles can be assigned. Admins cannot be added.' }, 400);
      }

      const activeFromParsed = parseOptionalIsoDate(payload.activeFrom);
      if (activeFromParsed.error) return jsonResponse({ error: 'Invalid activation start date/time.' }, 400);
      const activeUntilParsed = parseOptionalIsoDate(payload.activeUntil);
      if (activeUntilParsed.error) return jsonResponse({ error: 'Invalid activation end date/time.' }, 400);
      if (
        activeFromParsed.iso && activeUntilParsed.iso
        && new Date(activeUntilParsed.iso).getTime() <= new Date(activeFromParsed.iso).getTime()
      ) {
        return jsonResponse({ error: 'Activation end time must be after activation start time.' }, 400);
      }

      const appMeta: Record<string, unknown> = { role };
      if (role === 'reception') {
        if (activeFromParsed.iso) appMeta.active_from = activeFromParsed.iso;
        if (activeUntilParsed.iso) appMeta.active_until = activeUntilParsed.iso;
      }

      const { data, error } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: name ? { name } : undefined,
        app_metadata: appMeta
      });

      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({
        user: {
          id: data.user.id,
          email: data.user.email,
          name,
          role: data.user.app_metadata?.role,
          active_from: data.user.app_metadata?.active_from || null,
          active_until: data.user.app_metadata?.active_until || null,
          created_at: data.user.created_at
        }
      }, 201);
    }

    if (req.method === 'PATCH') {
      const userId = String(payload.userId || '').trim();
      if (!userId) return jsonResponse({ error: 'userId is required.' }, 400);

      const { data: targetData, error: targetErr } = await adminClient.auth.admin.getUserById(userId);
      if (targetErr || !targetData?.user) return jsonResponse({ error: 'User not found.' }, 404);
      if (targetData.user.app_metadata?.role === 'admin' || targetData.user.id === caller.id) {
        return jsonResponse({ error: 'Admin accounts cannot be modified here.' }, 403);
      }

      const nextRole = String(payload.role || targetData.user.app_metadata?.role || '').trim().toLowerCase();
      if (!ALLOWED_SHARED_ROLES.has(nextRole)) {
        return jsonResponse({ error: 'Only editor, viewer, or reception roles can be assigned.' }, 400);
      }

      const nextAppMeta: Record<string, unknown> = {
        ...(targetData.user.app_metadata || {}),
        role: nextRole
      };

      if (nextRole !== 'reception') {
        delete nextAppMeta.active_from;
        delete nextAppMeta.active_until;
      } else {
        if (Object.prototype.hasOwnProperty.call(payload, 'activeFrom')) {
          const p = parseOptionalIsoDate(payload.activeFrom);
          if (p.error) return jsonResponse({ error: 'Invalid activation start date/time.' }, 400);
          if (p.iso) nextAppMeta.active_from = p.iso;
          else delete nextAppMeta.active_from;
        }
        if (Object.prototype.hasOwnProperty.call(payload, 'activeUntil')) {
          const p = parseOptionalIsoDate(payload.activeUntil);
          if (p.error) return jsonResponse({ error: 'Invalid activation end date/time.' }, 400);
          if (p.iso) nextAppMeta.active_until = p.iso;
          else delete nextAppMeta.active_until;
        }
        if (
          nextAppMeta.active_from && nextAppMeta.active_until
          && new Date(String(nextAppMeta.active_until)).getTime() <= new Date(String(nextAppMeta.active_from)).getTime()
        ) {
          return jsonResponse({ error: 'Activation end time must be after activation start time.' }, 400);
        }
      }

      const updateAttrs: Record<string, unknown> = { app_metadata: nextAppMeta };
      if (payload.password && String(payload.password).length >= 6) {
        updateAttrs.password = String(payload.password);
      }

      const { data: updated, error: updErr } = await adminClient.auth.admin.updateUserById(userId, updateAttrs);
      if (updErr) return jsonResponse({ error: updErr.message }, 400);
      return jsonResponse({
        user: {
          id: updated.user.id,
          email: updated.user.email,
          name: updated.user.user_metadata?.name || '',
          role: updated.user.app_metadata?.role,
          active_from: updated.user.app_metadata?.active_from || null,
          active_until: updated.user.app_metadata?.active_until || null,
          created_at: updated.user.created_at
        }
      });
    }

    if (req.method === 'DELETE') {
      const url = new URL(req.url);
      const userId = String(payload.userId || url.searchParams.get('userId') || '').trim();
      if (!userId) return jsonResponse({ error: 'userId is required.' }, 400);

      const { data: targetData, error: targetErr } = await adminClient.auth.admin.getUserById(userId);
      if (targetErr || !targetData?.user) return jsonResponse({ error: 'User not found.' }, 404);
      if (targetData.user.app_metadata?.role === 'admin' || targetData.user.id === caller.id) {
        return jsonResponse({ error: 'Admin accounts cannot be deleted here.' }, 403);
      }

      const { error: delErr } = await adminClient.auth.admin.deleteUser(userId);
      if (delErr) return jsonResponse({ error: delErr.message }, 400);
      return jsonResponse({ deleted: true, id: userId });
    }

    return jsonResponse({ error: 'Method not allowed.' }, 405);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : 'Unexpected server error.' }, 500);
  }
});
