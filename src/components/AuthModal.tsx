import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { X, AlertCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { AuthUser } from '../types';
import { auth, googleProvider, PERMANENT_ADMIN_EMAILS } from '../lib/firebase';
import { syncSignedInUserProfile } from '../lib/firestoreStore';

interface AuthModalProps {
  open: boolean;
  initialView: 'login' | 'admin';
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

export function AuthModal({
  open,
  initialView,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const isAdminPrompt = initialView === 'admin';

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const synced = await syncSignedInUserProfile(
        fbUser.uid,
        fbUser.displayName ?? 'Applicant',
        fbUser.email ?? '',
        Boolean(fbUser.emailVerified)
      );
      if (isAdminPrompt && synced.role !== 'admin') {
        setError(
          `Signed in as ${synced.email}. Only the permanent administrator accounts (${PERMANENT_ADMIN_EMAILS.join(', ')}) can open the Admin Control Center.`
        );
        onAuthenticated(synced);
        return;
      }
      onAuthenticated(synced);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in window was closed before completing.');
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#15171A]/55 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-label="Account Authentication"
    >
      <div className="w-full max-w-md bg-[#FAF7F2] border border-[#E5DDD0] rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5DDD0]">
          <div>
            <h2 className="font-display text-[26px] font-normal text-[#1D1F22] leading-tight">
              {isAdminPrompt ? 'Administrator Access' : 'Sign In to Cloud Portal'}
            </h2>
            <p className="text-[12.5px] text-[#6B645C] mt-0.5">
              Digital Business Hub &amp; Agriculture Finance Scheme
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-[#565A5F] hover:bg-[#EDE7DD] hover:text-[#1D1F22] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2 text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white border border-[#E5DDD0] rounded-2xl p-4 space-y-2.5 text-[13.5px] text-[#3F4348] leading-relaxed">
            <div className="flex items-center gap-2 font-semibold text-[#013D1C]">
              {isAdminPrompt ? (
                <ShieldCheck className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isAdminPrompt
                  ? 'Shared Cloud Admin Verification'
                  : 'One Shared Database Across All Devices'}
              </span>
            </div>
            <p className="text-[13px] text-[#52565E]">
              {isAdminPrompt
                ? 'Sign in with either approved permanent administrator Google account to view every application submitted by all visitors, update statuses, and configure the live Apply Now link.'
                : 'Sign in with Google to save your pre-qualification applications to the central cloud database. Signing in with either approved admin account opens the Admin Control Center automatically.'}
            </p>
            <p className="text-[11.5px] text-[#013D1C] font-mono bg-[#F3F6F1] border border-[#D4E2D8] rounded-lg px-3 py-2 break-all">
              Approved Admins: {PERMANENT_ADMIN_EMAILS.join(' · ')}
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="w-full h-12 rounded-full bg-[#1D1F22] hover:bg-[#013D1C] disabled:opacity-60 text-white text-[14.5px] font-semibold transition-colors inline-flex items-center justify-center gap-3 cursor-pointer shadow-sm"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.9-5H1.1v3.1C3.1 21.3 7.2 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.1 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.1C.4 8.2 0 10.1 0 12s.4 3.8 1.1 5.4l4-3.1Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.2 0 3.1 2.7 1.1 6.6l4 3.1c1-2.9 3.7-4.9 6.9-4.9Z"
              />
            </svg>
            <span>{busy ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <p className="text-[12px] text-center text-[#6B645C]">
            Secured with Firebase Authentication &amp; Cloud Firestore security rules. No passwords are stored in the browser.
          </p>
        </div>
      </div>
    </div>
  );
}
