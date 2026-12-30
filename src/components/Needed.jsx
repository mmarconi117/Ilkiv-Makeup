// A note for us about missing content. Shows with "npm run dev", never on the live site.
export default function Needed({ children }) {
  if (!import.meta.env.DEV) return null;
  return <p className="needed">Still needed: {children}</p>;
}
