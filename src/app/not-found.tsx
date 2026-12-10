import Link from "next/link";

import { getLang } from "@/lib/server-lang";
import { S } from "@/lib/strings";

export default async function NotFound() {
  const lang = await getLang();
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <p className="tnum text-large-title text-label-2">404</p>
      <h1 className="mt-2 text-title-2 text-label">{S.notFound.title[lang]}</h1>
      <p className="mt-1 text-body text-label-2">{S.notFound.body[lang]}</p>
      <Link href="/" className="mt-6 inline-flex h-9 items-center rounded-full bg-tint-fill px-4 text-subhead font-semibold text-white">
        {S.notFound.back[lang]}
      </Link>
    </div>
  );
}
