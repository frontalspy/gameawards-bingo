/** Square "pixel" confetti, so it matches the rest of the hard-edged design. */
export function confettiBurst(origin: DOMRect, colors: string[]): void {
  navigator.vibrate?.([25, 50, 25, 50, 60]);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 70; i++) {
    const bit = document.createElement("div");
    bit.className = "confetto";
    bit.style.background = colors[i % colors.length] ?? "#fff";
    bit.style.left = `${origin.left + origin.width / 2}px`;
    bit.style.top = `${origin.top + 30}px`;
    document.body.appendChild(bit);
    const dx = (Math.random() - 0.5) * origin.width * 1.1;
    const dy = 120 + Math.random() * 320;
    const rot = Math.random() * 540 - 270;
    const animation = bit.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: 1100 + Math.random() * 700,
        easing: "cubic-bezier(.17,.67,.35,1)",
      }
    );
    animation.onfinish = () => bit.remove();
  }
}
