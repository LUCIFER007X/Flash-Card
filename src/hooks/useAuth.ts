import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { syncWithCloud } from '@/storage/cloudSync';
import { isSupabaseConfigured, supabase } from '@/storage/supabase';

export type CloudSyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export interface UseAuthOptions {
  onSynced?: () => Promise<void> | void;
}

export interface UseAuthResult {
  configured: boolean;
  loading: boolean;
  user: User | null;
  syncState: CloudSyncState;
  lastSyncedAt: number | null;
  syncError: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
  scheduleSync: () => void;
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'อีเมลนี้ถูกใช้งานแล้ว กรุณาเข้าสู่ระบบแทน';
  }
  if (lower.includes('password should be at least')) {
    return 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
  }
  if (lower.includes('email not confirmed')) {
    return 'บัญชีนี้ยังติดสถานะยืนยันอีเมล — กรุณาปิด "Confirm email" ใน Supabase Auth Providers';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'รูปแบบอีเมลไม่ถูกต้อง';
  }
  if (lower.includes('rate limit')) {
    return 'ลองบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่';
  }
  return message || 'ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่';
}

const SYNC_DEBOUNCE_MS = 2000;

export function useAuth(options: UseAuthOptions = {}): UseAuthResult {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [syncState, setSyncState] = useState<CloudSyncState>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const userRef = useRef<User | null>(null);
  const onSyncedRef = useRef(options.onSynced);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const pendingSyncRef = useRef(false);

  useEffect(() => {
    onSyncedRef.current = options.onSynced;
  }, [options.onSynced]);

  const runSync = useCallback(async (userId: string) => {
    if (!supabase) {
      return;
    }
    if (inFlightRef.current) {
      pendingSyncRef.current = true;
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncState('offline');
      return;
    }

    inFlightRef.current = true;
    try {
      do {
        pendingSyncRef.current = false;
        setSyncState('syncing');
        setSyncError(null);
        const { syncedAt } = await syncWithCloud(userId);
        setLastSyncedAt(syncedAt);
        setSyncState('synced');
        await onSyncedRef.current?.();
      } while (pendingSyncRef.current && userRef.current?.id === userId);
    } catch (err) {
      pendingSyncRef.current = false;
      const offline = typeof navigator !== 'undefined' && !navigator.onLine;
      setSyncState(offline ? 'offline' : 'error');
      setSyncError(
        err instanceof Error ? err.message : 'ไม่สามารถซิงก์ข้อมูลกับคลาวด์ได้',
      );
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  const syncNow = useCallback(async () => {
    const activeUser = userRef.current;
    if (!activeUser) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    await runSync(activeUser.id);
  }, [runSync]);

  const scheduleSync = useCallback(() => {
    const activeUser = userRef.current;
    if (!supabase || !activeUser) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      if (userRef.current) {
        void runSync(userRef.current.id);
      }
    }, SYNC_DEBOUNCE_MS);
  }, [runSync]);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const nextUser = data.session?.user ?? null;
      userRef.current = nextUser;
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        void runSync(nextUser.id);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const prevUserId = userRef.current?.id ?? null;
      const nextUser = session?.user ?? null;
      userRef.current = nextUser;
      setUser(nextUser);
      setLoading(false);

      if (nextUser && nextUser.id !== prevUserId) {
        void runSync(nextUser.id);
      } else if (!nextUser) {
        setSyncState('idle');
        setLastSyncedAt(null);
        setSyncError(null);
      }
    });

    const handleOnline = () => {
      if (userRef.current) {
        void runSync(userRef.current.id);
      }
    };
    window.addEventListener('online', handleOnline);

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
      window.removeEventListener('online', handleOnline);
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [runSync]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { ok: false, error: 'ยังไม่ได้ตั้งค่า Supabase' };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    return { ok: true };
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return { ok: false, error: 'ยังไม่ได้ตั้งค่า Supabase' };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: translateAuthError(error.message) };
    }
    if (!data.session) {
      return {
        ok: false,
        error:
          'สมัครสมาชิกแล้ว แต่ Supabase ยังเปิด "Confirm email" อยู่ — กรุณาปิดใน Supabase Dashboard → Authentication → Providers → Email เพื่อล็อกอินได้ทันทีโดยไม่ต้องยืนยันอีเมล',
      };
    }
    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const hadPending = debounceTimerRef.current !== null || pendingSyncRef.current;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    pendingSyncRef.current = false;
    if (hadPending && userRef.current) {
      await runSync(userRef.current.id).catch(() => {});
    }
    await supabase.auth.signOut();
  }, [runSync]);

  return {
    configured: isSupabaseConfigured,
    loading,
    user,
    syncState,
    lastSyncedAt,
    syncError,
    signIn,
    signUp,
    signOut,
    syncNow,
    scheduleSync,
  };
}
