import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';

export default function ChristmasShare({ english }: { english: boolean }) {
  const [message, setMessage] = useState('');
  const [manualUrl, setManualUrl] = useState('');
  const [bounce, setBounce] = useState(false);

  useEffect(() => {
    const target = document.querySelector('.xmas-course-notice');
    if (!target || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setBounce(true);
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  async function share() {
    const url = `${window.location.origin}${english ? '/en' : ''}/events/christmas-2026/`;
    const title = english ? 'Christmas at RIORIO' : '리오리오 크리스마스 코스';
    setMessage('');
    setManualUrl('');
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage(english ? 'Link copied.' : '링크를 복사했습니다.');
    } catch {
      setManualUrl(url);
      setMessage(english ? 'Copy the link below.' : '아래 링크를 복사해 주세요.');
    }
  }

  return <div className="xmas-share">
    {(message || manualUrl) && <div className="xmas-share-message" role="status">{message}{manualUrl && <input aria-label={english ? 'Share link' : '공유 링크'} readOnly value={manualUrl} onFocus={event => event.currentTarget.select()} />}</div>}
    <button type="button" className={`xmas-share-button${bounce ? ' xmas-share-bounce' : ''}`} onClick={share} aria-label={english ? 'Share Christmas event' : '크리스마스 행사 공유하기'}><Mail size={24} strokeWidth={1.5} aria-hidden="true" /></button>
  </div>;
}
