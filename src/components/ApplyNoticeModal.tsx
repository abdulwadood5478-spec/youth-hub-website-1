import { X, ExternalLink, Settings } from 'lucide-react';
import { AuthUser } from '../types';

interface ApplyNoticeModalProps {
  open: boolean;
  user: AuthUser | null;
  onClose: () => void;
  onOpenAdminSettings: () => void;
  onOpenAdminLogin: () => void;
}

export function ApplyNoticeModal({
  open,
  user,
  onClose,
  onOpenAdminSettings,
  onOpenAdminLogin,
}: ApplyNoticeModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#15171A]/55 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-label="Apply Now External Portal Setup"
    >
      <div className="w-full max-w-md bg-[#FAF7F2] border border-[#E5DDD0] rounded-3xl shadow-2xl p-6 sm:p-7 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2563EB]/10 text-[#2563EB]">
              <ExternalLink className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-[24px] font-normal text-[#1D1F22] leading-tight">
                Apply Now Portal Link
              </h2>
              <p className="text-[12.5px] text-[#6B645C]">Ready to connect</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notice"
            className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[#565A5F] hover:bg-[#EDE7DD] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[14px] leading-relaxed text-[#565A5F]">
          The external application portal URL has not been linked yet. Once the administrator pastes the official submission link inside{' '}
          <span className="font-semibold text-[#1D1F22]">Admin Panel → System Settings</span>, every{' '}
          <span className="font-semibold text-[#1D1F22]">Apply Now</span> button across the header, loan cards, calculator, and bottom section will open that portal directly.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          {user?.role === 'admin' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdminSettings();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13.5px] font-semibold cursor-pointer transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Set Portal Link Now</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdminLogin();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#1D1F22] hover:bg-[#32363B] text-white text-[13.5px] font-semibold cursor-pointer transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Admin Sign In</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-full border border-[#DFD6C7] bg-white text-[#1D1F22] hover:bg-[#EDE7DD] text-[13.5px] font-medium cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
