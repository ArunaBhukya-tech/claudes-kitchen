const items = [
  'Hyderabadi Dum Biryani',
  'Butter Chicken',
  'Masala Dosa',
  'Paneer Tikka',
  'Garlic Naan',
  'Chicken 65',
  'Dal Tadka',
  'Masala Chai',
];

export default function Marquee() {
  const row = [...items, ...items]; // duplicated for a seamless loop
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.map((t, i) => (
          <span key={i}>
            {t}
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}
