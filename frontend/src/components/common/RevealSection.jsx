import { useScrollReveal } from '../../hooks/useScrollReveal';
import { cn } from '../../utils/cn';

export function RevealSection({ children, className, id, ...props }) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section
      ref={ref}
      id={id}
      className={cn('reveal-on-scroll', isVisible && 'is-visible', className)}
      {...props}
    >
      {children}
    </section>
  );
}
