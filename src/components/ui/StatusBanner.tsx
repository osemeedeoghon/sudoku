import type { StatusTone } from '../../state';
import styles from './StatusBanner.module.css';

interface StatusBannerProps {
  tone: StatusTone;
  children: React.ReactNode;
  onDismiss?: () => void;
}

const ICONS: Record<StatusTone, string> = {
  info: 'ℹ',
  success: '✓',
  warning: '!',
  error: '✕',
};

/** Inline message announced politely to screen readers (assertively for errors). */
export function StatusBanner({ tone, children, onDismiss }: StatusBannerProps) {
  return (
    <div className={`${styles.banner} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.icon} aria-hidden="true">
        {ICONS[tone]}
      </span>
      <p className={styles.text}>{children}</p>
      {onDismiss && (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label="Dismiss message">
          ×
        </button>
      )}
    </div>
  );
}
