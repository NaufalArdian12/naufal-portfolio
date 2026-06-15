import { createSignal, onMount, onCleanup } from 'solid-js';

export default function ReadingProgress() {
  const [progress, setProgress] = createSignal(0);

  onMount(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const maxScroll = docHeight - winHeight;
      const currentProgress = maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0;
      setProgress(currentProgress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    onCleanup(() => {
      window.removeEventListener('scroll', handleScroll);
    });
  });

  return (
    <div class="fixed top-0 left-0 w-full h-[3px] bg-transparent z-[100] pointer-events-none">
      <div 
        class="h-full bg-gradient-to-r from-[#0048BF] to-blue-400 transition-all duration-100 ease-out" 
        style={{ width: `${progress()}%` }}
      ></div>
    </div>
  );
}
