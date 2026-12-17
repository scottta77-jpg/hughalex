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
      [700, 444],
      [706, 434],
      [721, 429],
      [750, 426],
      [785, 425],
      [825, 427],
      [862, 431],
      [891, 436],
      [904, 442],
      [908, 452],
      [907, 470],
      [903, 492],
      [897, 514],
      [889, 535],
      [878, 551],
      [861, 562],
      [836, 567],
      [805, 569],
      [773, 568],
      [744, 563],
      [725, 554],
      [713, 539],
      [706, 519],
      [702, 494],
      [700, 468],
    ],
    [
      [962, 451],
      [967, 441],
      [982, 435],
      [1012, 429],
      [1050, 425],
      [1091, 424],
      [1128, 426],
      [1152, 430],
      [1165, 437],
      [1170, 449],
      [1171, 472],
      [1169, 499],
      [1165, 523],
      [1158, 542],
      [1145, 555],
      [1124, 563],
      [1096, 568],
      [1062, 569],
      [1029, 567],
      [1004, 560],
      [988, 550],
      [978, 534],
      [971, 513],
      [966, 491],
      [963, 470],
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
          eyebrow="Faith. Soul. Purpose."
          headline={"A voice\nof hope."}
          headlineNote="Shaped by faith."
          cardRelease={{
            title: "One Day",
            audioSrc: `${MEDIA_BASE}/one-day.mp3`,
            href: "https://hughalexander.bandcamp.com/track/one-day",
          }}
          description="Hugh Alexander stepped away from music to serve in ministry. When he returned to the studio, his faith in Christ shaped what he sang"
          cardText="Hugh Alexander recorded ‘One Day’ during lockdown in Spain, a song calling for unity and hope."
          imageSrc={`${MEDIA_BASE}/hero-portrait-mobile-1600.webp`}
          imageAlt="Portrait of Hugh Alexander."
          diffuseSrc={`${MEDIA_BASE}/hero-diffuse-1600.webp`}
          depthSrc={`${MEDIA_BASE}/hero-depth-1600.webp`}
          alphaSrc={`${MEDIA_BASE}/hero-alpha-1600.webp`}
          lensMaskSrc={`${MEDIA_BASE}/hero-lens-1600.webp`}
          lensOutline={LENS_OUTLINE}
          lensOpacity={0.78}
          lensPivot={[0.497, 0.633]}
          lensTintSrc={`${MEDIA_BASE}/hero-tint-1600.webp`}
          lensLogoSrc=""
          reflectionSrc={`${MEDIA_BASE}/hero-video-poster-1600.webp`}
          reflectionVideoSrc={`${MEDIA_BASE}/hero-music-video.mp4`}
          wordmarkSrcs={[]}
          signatureText="Hugh Alexander"
          cardImageSrc={`${MEDIA_BASE}/card-one-day-1600.webp`}
          cardImageAlt="Cover art for One Day by Hugh Alexander."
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
          heroCardAriaLabel="Explore One Day by Hugh Alexander"
          heroCardTargetIndex={1}
          heroCardImageSrc={`${MEDIA_BASE}/card-one-day-1600.webp`}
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
          title={"A CALL FOR UNITY.\nRECORDED IN\nA SINGLE DAY."}
          description="During lockdown in Spain, Hugh watched the protests that followed George Floyd’s killing. He wrote ‘One Day’ in response and recorded the music and vocals in a single day."
          items={[
            {
              imageSrc: `${MEDIA_BASE}/stack-extra-writing-studio-800.webp`,
              imageAlt: "Hugh Alexander writing a song in the studio",
            },
            {
              imageSrc: `${MEDIA_BASE}/stack-extra-recording-vocals-800.webp`,
              imageAlt: "Hugh Alexander recording vocals at a studio microphone",
            },
            {
              imageSrc: `${MEDIA_BASE}/stack-extra-studio-portrait-800.webp`,
              imageAlt: "Hugh Alexander seated in the recording studio",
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
                  src: `${MEDIA_BASE}/stack-extra-live-worship-1600.webp`,
                  alt: "Hugh Alexander singing on stage with one hand raised",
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
                  src: `${MEDIA_BASE}/stack-blood-speaks-1600.webp`,
                  alt: "Cover art for The Blood Speaks for Me by Hugh Alexander",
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
                  src: `${MEDIA_BASE}/stack-extra-seated-table-1600.webp`,
                  alt: "Hugh Alexander seated at a studio table with a microphone",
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
                  src: `${MEDIA_BASE}/stack-extra-light-jacket-1600.webp`,
                  alt: "Hugh Alexander smiling outdoors in a light jacket",
                },
                {
                  src: `${MEDIA_BASE}/stack-extra-recording-vocals-1600.webp`,
                  alt: "Hugh Alexander recording vocals at a studio microphone",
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
              imageSrc: `${MEDIA_BASE}/cover-christmas-home-1600.webp`,
              imageAlt: "Cover art for I’m Coming Home This Christmas by Hugh Alexander.",
            },
            {
              imageSrc: `${MEDIA_BASE}/cover-lilac-home-1600.webp`,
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
          title={"FROM THE STUDIO\nTO THE STAGE"}
          items={[
            {
              title: "Rehearsal room",
              imageSrc: `${MEDIA_BASE}/marquee-extra-holding-mic-800.webp`,
              imageAlt: "Hugh Alexander smiling with a microphone in the rehearsal room",
            },
            {
              title: "At the studio mic",
              imageSrc: `${MEDIA_BASE}/marquee-at-the-studio-mic-800.webp`,
              imageAlt: "Hugh Alexander wearing sunglasses beside a gold studio microphone",
            },
            {
              title: "In the vocal booth",
              imageSrc: `${MEDIA_BASE}/marquee-recording-vocals-800.webp`,
              imageAlt: "Hugh Alexander recording vocals with headphones in the studio",
            },
            {
              title: "The Blood Speaks",
              imageSrc: `${MEDIA_BASE}/cover-blood-speaks-800.webp`,
              imageAlt: "Cover art for The Blood Speaks for Me by Hugh Alexander",
            },
            {
              title: "Soul for Your Soul",
              imageSrc: `${MEDIA_BASE}/cover-soul-for-your-soul-800.webp`,
              imageAlt: "Soul for Your Soul album cover",
            },
            {
              title: "In the studio",
              imageSrc: `${MEDIA_BASE}/marquee-in-the-studio-800.webp`,
              imageAlt: "Hugh Alexander seated in the recording studio",
            },
            {
              title: "Love Will Lead You Home",
              imageSrc: `${MEDIA_BASE}/marquee-love-will-lead-you-home-800.webp`,
              imageAlt: "Love Will Lead You Home cover art featuring Hugh Alexander in lilac stage light",
            },
            {
              title: "Writing in the studio",
              imageSrc: `${MEDIA_BASE}/marquee-extra-writing-studio-800.webp`,
              imageAlt: "Hugh Alexander writing lyrics in a notebook at the studio desk",
            },
            {
              title: "Live on stage",
              imageSrc: `${MEDIA_BASE}/marquee-live-on-stage-800.webp`,
              imageAlt: "Hugh Alexander singing live on stage under blue lights",
            },
            {
              title: "Behind the songs",
              imageSrc: `${MEDIA_BASE}/marquee-extra-seated-table-800.webp`,
              imageAlt: "Hugh Alexander speaking at a studio microphone",
            },
            {
              title: "Outdoors",
              imageSrc: `${MEDIA_BASE}/marquee-extra-light-jacket-800.webp`,
              imageAlt: "Hugh Alexander smiling outdoors in a cream blazer",
            },
            {
              title: "Home for Christmas",
              imageSrc: `${MEDIA_BASE}/marquee-im-coming-home-this-christmas-800.webp`,
              imageAlt: "Cover art for I’m Coming Home This Christmas by Hugh Alexander",
            },
            {
              title: "My Breakthrough",
              imageSrc: `${MEDIA_BASE}/marquee-cover-my-breakthrough-800.webp`,
              imageAlt: "My Breakthrough cover art, featuring JC Mellow",
            },
            {
              title: "Between sessions",
              imageSrc: `${MEDIA_BASE}/marquee-between-sessions-800.webp`,
              imageAlt: "Hugh Alexander smiling in a yellow pullover",
            },
            {
              title: "Peace and Unity",
              imageSrc: `${MEDIA_BASE}/marquee-cover-peace-and-unity-800.webp`,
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
          panelImageSrc={`${MEDIA_BASE}/panel-releases-cutout-800.webp`}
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
