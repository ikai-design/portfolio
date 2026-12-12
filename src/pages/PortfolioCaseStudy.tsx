import { Fragment, type ReactNode } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { AppLink } from '../components/site/AppLink';
import styles from '../styles/site.module.css';
import { CaseStudyFigure } from '../components/site/CaseStudyFigure';
import { CaseStudyPager } from '../components/site/CaseStudyPager';
import { CaseTrackAccordion } from '../components/site/CaseTrackAccordion';
import { MAILTO } from '../components/site/SiteHeader';
import {
  LEDE_PROGRAM_MAP_LINK_TOKEN,
  PORTFOLIO_CASES,
  SSR_CWS_LINK_TOKEN,
  SSR_SITE_LINK_TOKEN,
} from '../data/portfolioCases';
import { isCasePasswordProtected } from '../config/lockedCases';
import { CASE_VIDEO_PLAYBACK_RATE } from '../config/media';
import { useScrollReveal } from '../lib/useScrollReveal';

const CALENDLY_30 = 'https://cal.com/eugene-vo-zjgfze/30min';

const SSR_SITE_URL = 'https://simple-screen-recorder.com/';
const SSR_CWS_URL =
  'https://chromewebstore.google.com/detail/simple-screen-recorder/iohegjmhpfcldjhpjnafinbbjoaakooi';

type InlineLinkSpec = { token: string; href: string; label: string; external?: boolean };

const INLINE_LINK_SPECS: InlineLinkSpec[] = [
  {
    token: LEDE_PROGRAM_MAP_LINK_TOKEN,
    href: '#program-map',
    label: 'Program map',
  },
  {
    token: SSR_SITE_LINK_TOKEN,
    href: SSR_SITE_URL,
    label: 'simple-screen-recorder.com',
    external: true,
  },
  {
    token: SSR_CWS_LINK_TOKEN,
    href: SSR_CWS_URL,
    label: 'Chrome Web Store',
    external: true,
  },
];

function renderCaseCopyWithInlineLinks(text: string): ReactNode {
  for (const spec of INLINE_LINK_SPECS) {
    if (!text.includes(spec.token)) continue;

    const parts = text.split(spec.token);
    return parts.map((part, index) => (
      <Fragment key={`${spec.token}-${index}`}>
        {part ? renderCaseCopyWithInlineLinks(part) : null}
        {index < parts.length - 1 ? (
          <a
            href={spec.href}
            className={styles.inlineLink}
            {...(spec.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {spec.label}
          </a>
        ) : null}
      </Fragment>
    ));
  }

  return text;
}

function renderLedeWithOptionalProgramMapLink(lede: string) {
  return renderCaseCopyWithInlineLinks(lede);
}

const PUBLIC_TEASER_TEMPLATE = [
  'Scope: high-stakes product problem with clear user and business impact.',
  'Execution: end-to-end product design with PM and engineering through shipped UI.',
  'Impact: measurable movement where safe to share; full detail on request via email.',
];

const MAX_TEASER_BULLETS = 3;

function parseGlanceLine(line: string): { label: string; body: string } {
  const idx = line.indexOf(':');
  if (idx === -1) return { label: '', body: line };
  return {
    label: line.slice(0, idx).trim(),
    body: line.slice(idx + 1).trim(),
  };
}

export default function PortfolioCaseStudy() {
  const { slug } = useParams<{ slug: string }>();
  const data = slug ? PORTFOLIO_CASES[slug] : undefined;
  const locked = Boolean(slug && isCasePasswordProtected(slug));

  // Stacks reveal their figures one by one; their wrappers are skipped so nothing animates twice.
  useScrollReveal(
    [
      `.${styles.pageEnter} > :not(.${styles.caseTopTeaser}):not(.${styles.caseStream}):not(.${styles.caseLockedTeaserStack})`,
      `.${styles.caseTopTeaser} > :not(.${styles.caseTopTeaserStack})`,
      `.${styles.caseTopTeaserStack} > *`,
      `.${styles.caseLockedTeaserStack} > *`,
      `.${styles.caseStream} > *`,
    ],
    slug,
  );

  if (!slug) {
    return <Navigate to="/" replace />;
  }

  if (!data) {
    return (
      <>
        <AppLink className={styles.backLink} to="/">
          ← Back
        </AppLink>
        <h1 className={styles.pageTitle}>This case is not available</h1>
        <p className={styles.caseLockIntro}>
          The project link may be outdated. Please return to the homepage or contact me for access
          to full case decks shared on request via email.
        </p>
        <AppLink className={styles.ctaLink} to="/contact">
          Contact →
        </AppLink>
      </>
    );
  }

  const teaserBullets = (data.teaserBullets ?? PUBLIC_TEASER_TEMPLATE).slice(0, MAX_TEASER_BULLETS);
  const teaserPlaybackRate = CASE_VIDEO_PLAYBACK_RATE;

  return (
    <>
      <AppLink className={styles.backLink} to="/">
        ← Back
      </AppLink>
      <h1 className={styles.pageTitle}>{data.eyebrow ?? data.title}</h1>
      {data.period ? <p className={styles.pageEyebrow}>{data.period}</p> : null}
      <section className={styles.caseTopTeaser} aria-label="Case teaser highlights">
        <CaseStudyFigure
          aspectRatio={data.hero.aspectRatio}
          badge={data.hero.badge}
          caption={data.hero.caption}
          src={data.hero.src}
          videoSrc={data.hero.videoSrc}
          videoPoster={data.hero.videoPoster}
          alt={data.hero.alt}
          loading="eager"
          playbackRate={teaserPlaybackRate}
          allowLightbox
        />

        {locked && data.lockedTeaserAfterHero?.length ? (
          <div className={styles.caseTopTeaserStack}>
            {data.lockedTeaserAfterHero.map((spec, i) => (
              <CaseStudyFigure
                key={`after-hero-${spec.badge}-${i}`}
                aspectRatio={spec.aspectRatio}
                badge={spec.badge}
                caption={spec.caption}
                src={spec.src}
                videoSrc={spec.videoSrc}
                videoPoster={spec.videoPoster}
                alt={spec.alt ?? ''}
                loading={i === 0 ? 'eager' : 'lazy'}
                playbackRate={teaserPlaybackRate}
                allowLightbox
              />
            ))}
          </div>
        ) : null}
      </section>

      {locked ? (
        <>
          <p className={styles.pageLede}>{renderLedeWithOptionalProgramMapLink(data.lede)}</p>

          <section className={styles.caseTeaser}>
            <h2 className={styles.caseBlockHead}>At a glance</h2>
            <div className={styles.caseGlanceGrid}>
              {teaserBullets.map((line) => {
                const { label, body } = parseGlanceLine(line);
                return (
                  <div key={line} className={styles.caseGlanceItem}>
                    {label ? <p className={styles.caseGlanceLabel}>{label}</p> : null}
                    <p className={styles.caseGlanceBody}>{body}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {data.publicTracks?.length ? (
            <section id="program-map" className={styles.caseTrackMap} aria-label="Program map">
              <h2 className={styles.caseBlockHead}>Program map</h2>
              <p className={styles.caseTrackMapHint}>
                Expand a stream and the preview on the right updates with that work.
              </p>
              <CaseTrackAccordion
                tracks={data.publicTracks}
                playbackRate={teaserPlaybackRate}
                allowLightbox
                placeholderTone={data.visualPlaceholderTone}
              />
            </section>
          ) : null}

          {data.lockedTeaserFigures?.length ? (
            <div className={styles.caseLockedTeaserStack}>
              {data.lockedTeaserFigures.map((spec, i) => (
                <CaseStudyFigure
                  key={`${spec.badge}-${i}`}
                  aspectRatio={spec.aspectRatio}
                  badge={spec.badge}
                  caption={spec.caption}
                  src={spec.src}
                  videoSrc={spec.videoSrc}
                  videoPoster={spec.videoPoster}
                  alt={spec.alt ?? ''}
                  loading="lazy"
                  playbackRate={teaserPlaybackRate}
                  allowLightbox
                />
              ))}
            </div>
          ) : null}

          <section className={styles.caseAccessGate}>
            <p className={styles.caseLockIntro}>
              Full case decks (process, decisions, and outcomes) are shared on request via{' '}
              <a href={MAILTO}>email</a>.
            </p>
            <ul className={styles.caseAccessChecklist}>
              <li>Include your role, company, and the case area you want to review.</li>
              <li>Typical response time: within 24 hours on business days.</li>
              <li>You receive an NDA-aware PDF / Figma summary tailored to the streams you name.</li>
            </ul>
            {data.lockDisclaimer ? (
              <p className={styles.caseLockIntro}>{data.lockDisclaimer}</p>
            ) : null}
            <div className={styles.ctaRow}>
              <a
                className={styles.contactLink}
                href={CALENDLY_30}
                target="_blank"
                rel="noopener noreferrer"
              >
                Book a 30-min intro call
              </a>
              <a className={styles.ctaLink} href={MAILTO}>
                Request full case deck via email
              </a>
            </div>
          </section>
        </>
      ) : (
        <>
          {data.throughLine ? (
            <section className={styles.caseThroughLine} aria-label={data.throughLine.title}>
              <h2 className={styles.caseBlockHead}>{data.throughLine.title}</h2>
              {data.throughLine.paragraphs.map((p, i) => (
                <p key={i} className={styles.prose}>
                  {p}
                </p>
              ))}
            </section>
          ) : null}

          {data.publicTracks?.length ? (
            <section id="program-map" className={styles.caseTrackMap} aria-label="Program map">
              <h2 className={styles.caseBlockHead}>Program map</h2>
              <p className={styles.caseTrackMapHint}>
                Expand a stream and the preview on the right updates with that work.
              </p>
              <CaseTrackAccordion
                tracks={data.publicTracks}
                playbackRate={teaserPlaybackRate}
                allowLightbox
                placeholderTone={data.visualPlaceholderTone}
              />
            </section>
          ) : null}

          <section className={styles.caseTeaser}>
            <h2 className={styles.caseBlockHead}>At a glance</h2>
            <div className={styles.caseGlanceGrid}>
              {teaserBullets.map((line) => {
                const { label, body } = parseGlanceLine(line);
                return (
                  <div key={line} className={styles.caseGlanceItem}>
                    {label ? <p className={styles.caseGlanceLabel}>{label}</p> : null}
                    <p className={styles.caseGlanceBody}>{body}</p>
                  </div>
                );
              })}
            </div>
          </section>
          <p className={styles.pageLede}>{renderLedeWithOptionalProgramMapLink(data.lede)}</p>

          <div className={`${styles.caseStream} ${data.cta ? styles.caseStreamBeforeNext : ''}`}>
            {data.body.map((block, i) => {
              if (block.kind === 'text') {
                return (
                  <div key={`text-${i}`} className={styles.caseTextBlock}>
                    {block.heading ? (
                      <h2 className={styles.caseBlockHead}>{block.heading}</h2>
                    ) : null}
                    {block.paragraphs.map((p, j) => (
                      <p key={j} className={styles.prose}>
                        {renderCaseCopyWithInlineLinks(p)}
                      </p>
                    ))}
                  </div>
                );
              }

              if (block.kind === 'quote') {
                return (
                  <figure key={`quote-${i}`} className={styles.caseQuote}>
                    <blockquote className={styles.caseQuoteText}>{block.text}</blockquote>
                    <figcaption className={styles.caseQuoteAttr}>{block.attribution}</figcaption>
                  </figure>
                );
              }

              if (block.kind === 'shipList') {
                return (
                  <div key={`ship-${i}`} className={styles.caseShipList}>
                    {block.heading ? (
                      <h2 className={styles.caseBlockHead}>{block.heading}</h2>
                    ) : null}
                    <dl className={styles.caseShipRows}>
                      {block.rows.map((row, j) => (
                        <div key={j} className={styles.caseShipRow}>
                          <dt className={styles.caseShipSignal}>{row.signal}</dt>
                          <dd className={styles.caseShipShipped}>{row.shipped}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              }

              return (
                <CaseStudyFigure
                  key={`fig-${i}`}
                  aspectRatio={block.spec.aspectRatio}
                  badge={block.spec.badge}
                  caption={block.spec.caption}
                  src={block.spec.src}
                  videoSrc={block.spec.videoSrc}
                  videoPoster={block.spec.videoPoster}
                  alt={block.spec.alt}
                  loading="lazy"
                  playbackRate={teaserPlaybackRate}
                  allowLightbox
                />
              );
            })}
          </div>

          {data.cta ? (
            <section className={styles.caseNextSteps} aria-label="Next steps">
              <div className={styles.ctaRow}>
                <a
                  className={styles.contactLink}
                  href={CALENDLY_30}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Book a 30-min intro call
                </a>
                <AppLink className={styles.ctaLink} to={data.cta.to}>
                  {data.cta.label}
                </AppLink>
              </div>
            </section>
          ) : null}
        </>
      )}

      <CaseStudyPager slug={slug} />
    </>
  );
}
