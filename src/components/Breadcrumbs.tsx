import Link from "next/link";
import { breadcrumbSchema, type Crumb } from "../lib/schema";
import JsonLd from "./JsonLd";

export default function Breadcrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <ol className="flex flex-wrap gap-x-2 text-[17px] text-soft">
        {crumbs.map(([name, path], i) => (
          <li key={path} className="flex gap-x-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === crumbs.length - 1 ? (
              <span aria-current="page">{name}</span>
            ) : (
              <Link href={path} className="underline decoration-clay underline-offset-[6px] transition-colors hover:text-walnut">{name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
