import { SmoothScroll } from "./components/SmoothScroll";
import { PEBBLE_TILE, TEXTURES, textureUrl } from "./components/PebbleTexture";
import LoaderEmblemFill from "./components/LoaderEmblemFill";
import NavbarSlantMenu, { type NavLinkItem, type SocialItem } from "./components/NavbarSlantMenu";
import HeroPortraitSignatureDepth, {
  type LensOutline,
} from "./components/HeroPortraitSignatureDepth";
import GalleryCardField from "./components/GalleryCardField";
import AboutQuotePolaroids from "./components/AboutQuotePolaroids";
import FeaturesPartnerStage from "./components/FeaturesPartnerStage";
import CtaStripAccordionHold from "./components/CtaStripAccordionHold";
import TestimonialPolaroidMarquee from "./components/TestimonialPolaroidMarquee";
import FooterRecordPanel from "./components/FooterRecordPanel";

const MEDIA_BASE = "/media/hugh";
const AGENCY_URL = "https://cornerstonedg.com";
const ENQUIRY_MAILTO =
  "mailto:info@hughalexandermusic.com?subject=Music%20enquiry%20for%20Hugh%20Alexander";
const BANDCAMP_SUNSHINE_EMBED =
  "https://bandcamp.com/EmbeddedPlayer/track=3676830922/size=large/bgcol=FFFFFF/linkcol=0687f5/tracklist=false/transparent=true/";
const BANDCAMP_SUNSHINE_URL = "https://hughalexander.bandcamp.com/track/its-the-sunshine";
const APPLE_SUNSHINE_URL =
  "https://music.apple.com/gb/album/its-the-sunshine-single/1893631585";
const BLOOD_SPEAKS_YOUTUBE_URL = "https://www.youtube.com/watch?v=_TCYPuxq8GI";

const TRACK_LINK_CLASS =
  "underline decoration-foreground/40 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground";

const EMBLEM_PATHS = [
  "M13.73 4.87A17.3 17.3 0 0 1 33.48 30.15L31.14 28.8A14.6 14.6 0 0 0 14.48 7.47Z M23.27 38.13A17.3 17.3 0 0 1 3.52 12.85L5.86 14.2A14.6 14.6 0 0 0 22.52 35.53Z",
  "M11.9 5.45C8.55 6.95 6.2 10.35 6.2 14.3V28.4H9.15V22.8H14.85V28.4H17.6V14.2H14.85V20.0H9.15V14.1C9.15 10.95 10.15 8.0 11.9 5.45Z",
  "M22.3 14.2H25.65L30.2 26.2C31.25 29.0 30.8 33.4 26.1 36.3C27.85 33.4 28.35 29.8 27.2 26.5L26.85 25.55H20.85L19.65 28.4H16.8L22.3 14.2Z M23.9 17.65L21.85 22.85H25.85L23.9 17.65Z",
];

const NAV_ITEMS: NavLinkItem[] = [
  { name: "Home", href: "#hero" },
  { name: "Music", href: "#gallery" },
  { name: "Story", href: "#about" },
  { name: "Song Notes", href: "#cta" },
  { name: "Releases", href: "#services" },
  { name: "Journal", href: "#testimonial" },
  { name: "Contact", href: "#footer" },
];

const SOCIALS: SocialItem[] = [
  {
    label: "Hugh Alexander on Instagram",
    href: "https://www.instagram.com/hughalexander247/",
    icon: "instagram",
  },
  {
    label: "Hugh Alexander on Spotify",
    href: "https://open.spotify.com/artist/2fLJtOgGiO2jVaYgS2qyXs",
    icon: "spotify",
  },
  {
    label: "Watch Hugh Alexander on YouTube",
    href: "https://www.youtube.com/@spiritandlife",
    icon: "youtube",
  },
  {
    label: "Buy Hugh Alexander’s music on Bandcamp",
    href: "https://hughalexander.bandcamp.com/",
    icon: "bandcamp",
  },
];

const LEGAL_LINKS = [
  { text: "Privacy", href: "#" },
  { text: "Terms", href: "#" },
];

const LENS_OUTLINE: LensOutline = {
  size: [1880, 1352],
  lenses: [
    [
      [702, 295],
      [718, 290],
      [742, 286],
      [768, 283],
      [791, 283],
      [798, 286],
      [801, 300],
      [802, 316],
      [800, 332],
      [795, 344],
      [786, 350],
      [770, 354],
      [752, 355],
      [733, 354],
      [718, 351],
      [711, 343],
      [706, 328],
      [703, 311],
    ],
    [
      [833, 279],
      [854, 274],
      [882, 270],
      [912, 266],
      [938, 264],
      [947, 266],
      [951, 279],
      [952, 296],
      [951, 313],
      [947, 325],
      [937, 331],
      [919, 335],
      [898, 337],
      [876, 337],
      [860, 335],
      [851, 329],
      [845, 317],
      [839, 301],
      [835, 289],
    ],
  ],
};

export default function App() {
  const currentYear = new Date().getFullYear();

  return (
    <main
      data-button="default"
      data-card="filled"
      data-pattern="none"
      className="relative isolate overflow-x-clip bg-background text-foreground"
      style={{
        backgroundImage: textureUrl(TEXTURES.pebble),
        backgroundSize: `${PEBBLE_TILE} ${PEBBLE_TILE}`,
        backgroundBlendMode: "multiply",
      }}
    >
      <SmoothScroll />
      <div id="hero" aria-hidden="true" className="pointer-events-none absolute left-0 top-0" />
      <div className="kit-pattern" aria-hidden="true" />

      <LoaderEmblemFill
        fillDuration={1.2}
        exit="hero"
        emblem={[
          { d: EMBLEM_PATHS[0], top: 4.5, bottom: 38.5, start: 0.06 },
          { d: EMBLEM_PATHS[1], top: 5.4, bottom: 28.5, start: 0.36 },
          { d: EMBLEM_PATHS[2], top: 14.2, bottom: 36.4, start: 0.58 },
        ]}
      />

      <div data-section="navbar" className="contents">
        <NavbarSlantMenu
          brand="Hugh Alexander"
          homeAriaLabel="Hugh Alexander, home"
          emblem={EMBLEM_PATHS}
          navItems={NAV_ITEMS}
          socials={SOCIALS}
          copyright="© Hugh Alexander"
          note="Gospel, Soul & Reggae"
          legalLinks={LEGAL_LINKS}
          credit="Built by Cornerstone Digital"
          creditHref={AGENCY_URL}
          sound={false}
          menuButtonClassName="cursor-pointer"
        />
      </div>

      <div data-section="hero" className="contents">
        <HeroPortraitSignatureDepth
          title="Hugh Alexander"
          heading="Hugh Alexander"
          backgroundText="HUGH"
          description="Hugh Alexander brings British soul and reggae to gospel. He writes, produces and sings songs about faith when life gets hard."
          cardText="Hugh Alexander’s reggae single finds a reason to give thanks, even on the days when the sun is hard to see."
          imageSrc={`${MEDIA_BASE}/hero-portrait-mobile-1600.webp`}
          imageAlt="Portrait of Hugh Alexander."
          diffuseSrc={`${MEDIA_BASE}/hero-diffuse-1600.webp`}
          depthSrc={`${MEDIA_BASE}/hero-depth-1600.webp`}
          alphaSrc={`${MEDIA_BASE}/hero-alpha-1600.webp`}
          lensMaskSrc={`${MEDIA_BASE}/hero-lens-1600.webp`}
          lensOutline={LENS_OUTLINE}
          lensOpacity={0.26}
          lensTintSrc={`${MEDIA_BASE}/hero-tint-1600.webp`}
          lensLogoSrc=""
          reflectionSrc={`${MEDIA_BASE}/photo-outdoor-mic-1600.webp`}
          reflectionVideoSrc={`${MEDIA_BASE}/hero-reflection.mp4`}
          wordmarkSrcs={[]}
          signatureText="Hugh Alexander"
          cardImageSrc={`${MEDIA_BASE}/card-its-the-sunshine-1600.webp`}
          cardImageAlt="Cover art for It’s the Sunshine by Hugh Alexander."
        />
      </div>

      <div
        data-section="gallery"
        data-scene
        className="contents [--fog:var(--background)]"
      >
        <GalleryCardField
          gold
          mobileFlow
          scopeWipe
          syncYears
          title="A LIFE IN SONG"
          heroCardAriaLabel="Play It’s the Sunshine by Hugh Alexander"
          heroCardTargetIndex={4}
          heroCardImageSrc={`${MEDIA_BASE}/card-its-the-sunshine-1600.webp`}
          items={[
            {
              marker: "1980s",
              title: "The Soul Years",
              stat: "1980s · Writing for the British soul scene",
              imageSrc: `${MEDIA_BASE}/card-soul-years-800.webp`,
              imageAlt: "Studio portrait of Hugh Alexander at the mixing desk.",
            },
            {
              marker: "2020",
              title: "One Day",
              stat: "2020 · A return to the studio",
              playLabel: "Explore One Day, Hugh Alexander’s return to recording",
              href: "#one-day",
              imageSrc: `${MEDIA_BASE}/card-one-day-800.webp`,
              imageAlt: "Cover art for One Day by Hugh Alexander.",
            },
            {
              marker: "2021",
              title: "Soul for Your Soul",
              stat: "2021 · An album made in lockdown",
              playLabel: "Play The Blood Speaks for Me by Hugh Alexander",
              youtubeId: "_TCYPuxq8GI",
              playerTitle: "The Blood Speaks for Me by Hugh Alexander",
              closeLabel: "Close video",
              externalUrl: BLOOD_SPEAKS_YOUTUBE_URL,
              externalLabel: "Watch on YouTube",
              imageSrc: `${MEDIA_BASE}/card-soul-for-your-soul-800.webp`,
              imageAlt: "Soul for Your Soul album cover by Hugh Alexander.",
            },
            {
              marker: "2025",
              title: "God Is Real",
              stat: "2025 · Gospel meets neo-soul",
              playLabel: "Explore God Is Real and Hugh Alexander’s recent singles",
              href: "#studio",
              imageSrc: `${MEDIA_BASE}/card-god-is-real-800.webp`,
              imageAlt: "Cover art for God Is Real by Hugh Alexander.",
            },
            {
              marker: "2026",
              title: "It’s the Sunshine",
              stat: "2026 · Reggae praise for brighter days",
              playLabel: "Play It’s the Sunshine by Hugh Alexander",
              bandcampEmbedUrl: BANDCAMP_SUNSHINE_EMBED,
              playerTitle: "It’s the Sunshine by Hugh Alexander on Bandcamp",
              closeLabel: "Close audio player",
              externalUrl: BANDCAMP_SUNSHINE_URL,
              externalLabel: "Listen on Bandcamp",
              secondaryUrl: APPLE_SUNSHINE_URL,
              secondaryLabel: "Listen on Apple Music",
              imageSrc: `${MEDIA_BASE}/card-its-the-sunshine-800.webp`,
              imageAlt: "Cover art for It’s the Sunshine by Hugh Alexander.",
            },
          ]}
        />
      </div>

      <div data-section="about" data-scene className="[--fog:var(--background)]">
        <AboutQuotePolaroids
          overlap={221}
          pageTexture
          title="ONE DAY BROUGHT HIM BACK TO THE STUDIO."
          description="During lockdown in Spain, Hugh watched the protests that followed George Floyd’s killing. He wrote ‘One Day’ in response and recorded the music and vocals in a single day."
          items={[
            {
              imageSrc: `${MEDIA_BASE}/photo-outdoor-mic-800.webp`,
              imageAlt: "Hugh Alexander singing at an outdoor microphone in Spain",
            },
            {
              imageSrc: `${MEDIA_BASE}/still-one-day-story-800.webp`,
              imageAlt: "Still from Hugh Alexander’s One Day music video",
            },
            {
              imageSrc: `${MEDIA_BASE}/photo-studio-headshot-800.webp`,
              imageAlt: "Studio headshot of Hugh Alexander wearing glasses",
            },
          ]}
        />
      </div>

      <div id="services" data-section="services" data-scene>
        <FeaturesPartnerStage
          handoff={60}
          dotProgress
          pageTexture
          title="Releases"
          items={[
            {
              id: "the-band",
              title: "The Soul Years",
              description:
                "Hugh started writing at 14 and got his first record deal as part of Pebbles and PJ. He went on to write for the British soul scene.",
              images: [
                {
                  src: `${MEDIA_BASE}/releases-cutout-1600.webp`,
                  alt: "Portrait of Hugh Alexander",
                },
              ],
              kind: "cutout",
              bleed: true,
            },
            {
              id: "one-day",
              title: "One Day",
              description: (
                <p>
                  Hugh recorded{" "}
                  <a
                    href="https://hughalexander.bandcamp.com/track/one-day"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TRACK_LINK_CLASS}
                  >
                    ‘One Day’
                  </a>{" "}
                  during lockdown in Spain. The 2021{" "}
                  <a
                    href="https://hughalexander.bandcamp.com/track/one-day-freedom-mix"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TRACK_LINK_CLASS}
                  >
                    Freedom Mix
                  </a>{" "}
                  revisits the song and its call for unity.
                </p>
              ),
              images: [
                {
                  src: `${MEDIA_BASE}/stack-one-day-1600.webp`,
                  alt: "Cover art for One Day by Hugh Alexander",
                },
                {
                  src: `${MEDIA_BASE}/stack-one-day-freedom-mix-1600.webp`,
                  alt: "Cover art for Hugh Alexander’s One Day Freedom Mix",
                },
              ],
              kind: "pair",
            },
            {
              id: "soul-for-your-soul",
              title: "The Lockdown Album",
              description: (
                <p>
                  Hugh made{" "}
                  <a
                    href="https://music.apple.com/gb/album/soul-for-your-soul/1574054254"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TRACK_LINK_CLASS}
                  >
                    ‘Soul for Your Soul’
                  </a>{" "}
                  during lockdown. The 2021 album brings together songs about faith, holding on and
                  finding hope in a difficult year.
                </p>
              ),
              images: [
                {
                  src: `${MEDIA_BASE}/stack-soul-for-your-soul-1600.webp`,
                  alt: "Soul for Your Soul album cover by Hugh Alexander",
                },
                {
                  src: `${MEDIA_BASE}/stack-outdoor-mic-1600.webp`,
                  alt: "Hugh Alexander at an outdoor microphone",
                },
              ],
              kind: "pair",
            },
            {
              id: "giving",
              title: "For the Grieving",
              description: (
                <p>
                  Hugh wrote{" "}
                  <a
                    href="https://hughalexander.bandcamp.com/track/youre-always-around"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TRACK_LINK_CLASS}
                  >
                    ‘You’re Always Around’
                  </a>{" "}
                  after losing his mum. It’s a song about finding God’s grace in the middle of
                  grief.
                </p>
              ),
              images: [
                {
                  src: `${MEDIA_BASE}/stack-youre-always-around-1600.webp`,
                  alt: "Cover art for You’re Always Around by Hugh Alexander",
                },
                {
                  src: `${MEDIA_BASE}/stack-love-will-lead-you-home-1600.webp`,
                  alt: "Cover art for Love Will Lead You Home by Hugh Alexander",
                },
              ],
              kind: "pair",
            },
            {
              id: "studio",
              title: "Recent Singles",
              description: (
                <p>
                  <a
                    href="https://hughalexander.bandcamp.com/track/god-is-real"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={TRACK_LINK_CLASS}
                  >
                    ‘God Is Real’
                  </a>{" "}
                  pairs gospel with lush strings and a 1950s-style bassline. On{" "}
                  <a
                    href="https://www.youtube.com/watch?v=ZGO5DsrM1Y8"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="My Breakthrough by Hugh Alexander featuring JC Mellow"
                    className={TRACK_LINK_CLASS}
                  >
                    ‘My Breakthrough’
                  </a>
                  , Hugh is joined by JC Mellow.
                </p>
              ),
              images: [
                {
                  src: `${MEDIA_BASE}/stack-god-is-real-1600.webp`,
                  alt: "Cover art for God Is Real by Hugh Alexander",
                },
                {
                  src: `${MEDIA_BASE}/stack-my-breakthrough-1600.webp`,
                  alt: "My Breakthrough cover art, featuring JC Mellow",
                },
              ],
              kind: "pair",
            },
            {
              id: "bookings",
              title: "Book Hugh",
              description: (
                <>
                  <p>
                    For guest singing, music collaborations or press enquiries, get in touch with
                    Hugh. Tell him what you have in mind.
                  </p>
                  <p className="text-foreground/90">
                    For live music enquiries, include the event date and location.
                  </p>
                  <div className="pt-1">
                    <a
                      href={ENQUIRY_MAILTO}
                      className="inline-flex items-center gap-2 font-mono text-[0.75rem] font-bold uppercase tracking-[0.12em] text-accent underline decoration-accent/50 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                    >
                      <span>Email Hugh</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </>
              ),
              images: [
                {
                  src: `${MEDIA_BASE}/stack-studio-headshot-1600.webp`,
                  alt: "Studio headshot of Hugh Alexander wearing glasses",
                },
                {
                  src: `${MEDIA_BASE}/stack-smiling-1600.webp`,
                  alt: "Hugh Alexander smiling with his arms open",
                },
              ],
              kind: "pair",
            },
          ]}
          logos={[]}
          button={{ text: "View all", href: "#ventures" }}
        />
      </div>

      <div data-section="cta">
        <CtaStripAccordionHold
          underlay={60}
          title="The stories behind the songs"
          name="For the Grieving"
          description="After losing his mum, Hugh turned what he was feeling into ‘You’re Always Around’."
          items={[
            {
              imageSrc: `${MEDIA_BASE}/cover-youre-always-around-1600.webp`,
              imageAlt: "Cover art for You’re Always Around by Hugh Alexander.",
            },
            {
              imageSrc: `${MEDIA_BASE}/cover-im-coming-home-this-christmas-1600.webp`,
              imageAlt: "Cover art for I’m Coming Home This Christmas by Hugh Alexander.",
            },
            {
              imageSrc: `${MEDIA_BASE}/cover-love-will-lead-you-home-1600.webp`,
              imageAlt: "Cover art for Love Will Lead You Home by Hugh Alexander.",
            },
            {
              imageSrc: `${MEDIA_BASE}/cover-peace-and-unity-1600.webp`,
              imageAlt: "Cover art for Peace and Unity by Hugh Alexander.",
            },
            {
              imageSrc: `${MEDIA_BASE}/cover-one-day-1600.webp`,
              imageAlt: "Cover art for One Day by Hugh Alexander.",
            },
          ]}
          primaryButton={{ text: "Learn more", href: "#giving" }}
        />
      </div>

      <div id="testimonial" data-section="testimonial">
        <TestimonialPolaroidMarquee
          joinFooter
          title="Songs for the days we live through"
          items={[
            {
              title: "It’s the Sunshine",
              imageSrc: `${MEDIA_BASE}/cover-its-the-sunshine-800.webp`,
              imageAlt: "Cover art for It’s the Sunshine by Hugh Alexander",
            },
            {
              title: "One Day at the mic",
              imageSrc: `${MEDIA_BASE}/photo-outdoor-mic-800.webp`,
              imageAlt: "Hugh Alexander at an outdoor microphone",
            },
            {
              title: "One Day on film",
              imageSrc: `${MEDIA_BASE}/still-one-day-film-800.webp`,
              imageAlt: "Still from Hugh Alexander’s One Day music video",
            },
            {
              title: "The Blood Speaks",
              imageSrc: `${MEDIA_BASE}/still-blood-speaks-800.webp`,
              imageAlt: "Still from The Blood Speaks for Me by Hugh Alexander",
            },
            {
              title: "Soul for Your Soul",
              imageSrc: `${MEDIA_BASE}/cover-soul-for-your-soul-800.webp`,
              imageAlt: "Soul for Your Soul album cover",
            },
            {
              title: "Off stage",
              imageSrc: `${MEDIA_BASE}/photo-off-stage-800.webp`,
              imageAlt: "Candid photograph of Hugh Alexander seated at a table",
            },
            {
              title: "God Is Real",
              imageSrc: `${MEDIA_BASE}/cover-god-is-real-800.webp`,
              imageAlt: "Cover art for God Is Real by Hugh Alexander",
            },
            {
              title: "Love Will Lead You Home",
              imageSrc: `${MEDIA_BASE}/still-love-home-800.webp`,
              imageAlt: "Still from the Love Will Lead You Home music video",
            },
            {
              title: "Sing Like a Child",
              imageSrc: `${MEDIA_BASE}/cover-sing-like-a-child-800.webp`,
              imageAlt: "Cover art for Don’t Give Up – Sing Like a Child",
            },
            {
              title: "Freedom Mix",
              imageSrc: `${MEDIA_BASE}/cover-one-day-freedom-mix-800.webp`,
              imageAlt: "Cover art for Hugh Alexander’s One Day Freedom Mix",
            },
            {
              title: "You’re Always Around",
              imageSrc: `${MEDIA_BASE}/cover-youre-always-around-800.webp`,
              imageAlt: "Cover art for You’re Always Around",
            },
            {
              title: "Studio portrait",
              imageSrc: `${MEDIA_BASE}/photo-studio-headshot-800.webp`,
              imageAlt: "Studio headshot of Hugh Alexander wearing glasses",
            },
            {
              title: "Home for Christmas",
              imageSrc: `${MEDIA_BASE}/cover-im-coming-home-this-christmas-800.webp`,
              imageAlt: "Cover art for I’m Coming Home This Christmas",
            },
            {
              title: "My Breakthrough",
              imageSrc: `${MEDIA_BASE}/cover-my-breakthrough-800.webp`,
              imageAlt: "My Breakthrough cover art, featuring JC Mellow",
            },
            {
              title: "On camera",
              imageSrc: `${MEDIA_BASE}/photo-smiling-800.webp`,
              imageAlt: "Hugh Alexander smiling with his arms open",
            },
            {
              title: "Peace and Unity",
              imageSrc: `${MEDIA_BASE}/cover-peace-and-unity-800.webp`,
              imageAlt: "Peace and Unity cover art by Hugh Alexander",
            },
          ]}
        />
      </div>

      <div id="footer" data-section="footer">
        <FooterRecordPanel
          title="Let’s talk music and collaboration"
          primaryButton={{ text: "BOOK", href: "#bookings" }}
          imageSrc={`${MEDIA_BASE}/footer-outdoor-mic-1600.webp`}
          imageAlt="Hugh Alexander at an outdoor microphone"
          panelImageSrc={`${MEDIA_BASE}/panel-cutout-800.webp`}
          panelImageAlt="Portrait of Hugh Alexander"
          navItems={NAV_ITEMS}
          socials={SOCIALS}
          emblem={EMBLEM_PATHS}
          logos={[]}
          lightUntilInView
          glassPanel
          note="Gospel, Soul & Reggae"
          copyright={`© ${currentYear} Hugh Alexander`}
          legalLinks={LEGAL_LINKS}
          credit="Built by Cornerstone Digital"
          creditHref={AGENCY_URL}
        />
      </div>
    </main>
  );
}
