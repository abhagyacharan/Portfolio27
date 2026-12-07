import { GlassCard, PillLink, SectionHeading, Tag } from '@/components/ui';

// Temporary foundation stub; replaced by the real home page.
export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-[44px] leading-[1.05] font-normal tracking-[-0.02em]">
        <em className="font-serif text-[1.12em] tracking-[-0.01em]">Aela</em> Bhagya Charan
      </h1>
      <p className="mt-3.5 text-base text-muted">
        Full-stack developer building AI-first products.
      </p>
      <p className="mt-1.5 text-[13px] text-dim">Hyderabad, India</p>

      <section className="mt-12">
        <SectionHeading>Selected work</SectionHeading>
        <GlassCard>
          <b className="font-medium">Project placeholder</b>
          <p className="mt-1.5 text-[13.5px] text-muted">
            A glass card with a tag, for eyeballing the tokens.
          </p>
          <div className="mt-3 flex gap-1.5">
            <Tag>Next.js</Tag>
          </div>
        </GlassCard>
      </section>

      <div className="mt-8 flex gap-2.5">
        <PillLink href="/about" variant="solid">
          Get in touch
        </PillLink>
        <PillLink href="/projects">Projects</PillLink>
      </div>
    </main>
  );
}
