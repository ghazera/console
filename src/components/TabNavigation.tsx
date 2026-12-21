import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";

/** The indicator moves; tab buttons retain their layout and native focus behavior. */
export function TabNavigation({
  active,
  children,
}: {
  active: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const nav = ref.current!;
    const indicator = nav.querySelector<HTMLElement>(".tab-indicator")!;
    const selected = nav.querySelector<HTMLElement>('[aria-current="page"]');
    const measure = () => {
      indicator.style.opacity = selected ? "1" : "0";
      if (!selected) return;
      // Preserve fractional pixels at non-integer TV and text scales.
      const tab = selected.getBoundingClientRect();
      indicator.style.width = `${tab.width}px`;
      indicator.style.transform = `translateX(${tab.left - nav.getBoundingClientRect().left}px)`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    if (selected) observer.observe(selected);
    return () => observer.disconnect();
  }, [active]);
  return (
    <nav
      ref={ref}
      className="tabs animated-tabs"
      aria-label="Navigation principale"
    >
      {children}
      <span className="tab-indicator" aria-hidden="true" />
    </nav>
  );
}

export function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return (
    <time className="clock">
      {now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}
