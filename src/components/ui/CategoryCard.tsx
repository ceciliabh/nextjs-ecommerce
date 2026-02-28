import Link from "next/link";

interface Props {
  title: string;
  emoji: string;
  href: string;
}

export default function CategoryCard({ title, emoji, href }: Props) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center justify-center 
                 bg-white border border-gray-100 
                 rounded-2xl p-6 shadow-sm 
                 hover:shadow-md hover:-translate-y-1 
                 transition-all duration-300"
    >
      <span className="text-3xl mb-3">{emoji}</span>
      <span className="text-sm font-medium text-gray-700">
        {title}
      </span>
    </Link>
  );
}