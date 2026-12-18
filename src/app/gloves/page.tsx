import type { Metadata } from 'next';
import Link from 'next/link';
import Logo from '@/components/Logo';
import GloveSizeForm from '@/components/GloveSizeForm';
import gloves from '@/data/member-gloves.json';
import siteData from '@/data/site.json';
import { isMemberCode, normalizeMemberCode } from '@/lib/member-gloves';

export const metadata: Metadata = {
  title: 'Member Christmas Glove',
  description: 'For Baby Draw members: pick the size of your free Christmas golf glove.',
  robots: { index: false, follow: false },
};

const details = [
  ['The glove', 'Custom golf glove, 100% sheepskin leather'],
  ['In stock', "Men's M, L and XL, left hand"],
  ['Other sizes', 'Pick “Other size” and tell us. Ben will buy one for you.'],
  ['Pick up', `At the studio, ${gloves.pickup}`],
];

export default async function GlovesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const code = normalizeMemberCode((await searchParams).m);
  const isMember = code !== null && isMemberCode(code);

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-carbon-0 text-ink">
      <header className="border-b border-[var(--hairline)] bg-[rgba(7,9,8,.94)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" aria-label="BABYDRAW GOLF home" className="shrink-0">
            <Logo color="white" height={36} className="h-8 w-auto" />
          </Link>
          <span className="font-data text-[11px] font-medium uppercase tracking-[.14em] text-ink-mute">Members only</span>
        </div>
      </header>

      <main className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(69,240,166,.13),transparent_42%)]" />
        <div className="relative mx-auto max-w-3xl px-5 py-12 md:py-16">
          <p className="font-data text-[11px] font-medium uppercase tracking-[.18em] text-trace-soft">Christmas 2026</p>
          <h1 className="mt-4 text-[clamp(2.4rem,8vw,4.5rem)]">Your Christmas glove</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-body md:text-lg">
            Thank you for being a Baby Draw member. This Christmas every member gets a free custom golf glove
            from us, made of 100% sheepskin leather. Pick your size and we&apos;ll have it ready at the studio.
          </p>

          <div className="mt-9">
            {isMember && code ? (
              <GloveSizeForm code={code} sizes={gloves.sizes} pickup={gloves.pickup} chooseBy={gloves.chooseBy} />
            ) : (
              <section className="rounded-card border border-line bg-carbon-2 p-6 shadow-[var(--shadow-card)] md:p-8">
                <h2 className="text-3xl md:text-4xl">This page is for members</h2>
                <p className="mt-4 text-base leading-relaxed text-ink-body">
                  Please open it from the personal link in your email from {siteData.email}. Can&apos;t find the
                  email? Write to{' '}
                  <a href={`mailto:${siteData.email}`} className="text-trace-soft underline-offset-4 hover:underline">
                    {siteData.email}
                  </a>{' '}
                  and we&apos;ll send your link again.
                </p>
                <p className="mt-4 text-base text-ink-body">
                  Not a member yet?{' '}
                  <Link href="/memberships" className="text-trace-soft underline-offset-4 hover:underline">
                    See memberships
                  </Link>
                </p>
              </section>
            )}
          </div>

          <dl className="mt-10 grid gap-x-8 gap-y-5 border-t border-[var(--hairline)] pt-8 sm:grid-cols-2">
            {details.map(([term, detail]) => (
              <div key={term}>
                <dt className="font-data text-[11px] font-medium uppercase tracking-[.14em] text-ink-mute">{term}</dt>
                <dd className="mt-1.5 text-base text-ink-body">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>

      <footer className="border-t border-[var(--hairline)] bg-carbon-1">
        <div className="mx-auto max-w-3xl px-5 py-8 text-sm text-ink-mute">
          <p>{siteData.address.full}</p>
          <p className="mt-1">
            <a href={`mailto:${siteData.email}`} className="text-trace-soft hover:underline">{siteData.email}</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
