import Image from "next/image";
import { ExternalLink } from "./ExternalLink";
import { Rail } from "./Rail";

const SITE_URL = "https://greedyadventures.com";

interface Destination {
  slug: string;
  name: string;
  image: string;
  alt: string;
  flag: string;
  altitude?: string;
  from?: string;
}

const DESTINATIONS: Destination[] = [
  {
    slug: "pattaya",
    name: "Pattaya",
    image: "/images/destinations/pattaya.jpg",
    alt: "The carved wooden Sanctuary of Truth temple in Pattaya",
    flag: "/flags/1x1/th.svg",
    altitude: "13,000 ft",
    from: "฿9,500",
  },
  {
    slug: "nepal",
    name: "Nepal",
    image: "/images/destinations/nepal.jpg",
    alt: "The snow-capped Machapuchare peak above Pokhara, Nepal",
    flag: "/flags/1x1/np.svg",
    altitude: "10,000 ft",
    from: "US$400",
  },
  {
    slug: "mount-abu",
    name: "Mount Abu",
    image: "/images/destinations/mount-abu.jpg",
    alt: "Nakki Lake and the hills of Mount Abu",
    flag: "/flags/1x1/in.svg",
    altitude: "10,000 ft",
    from: "₹29,999",
  },
  {
    slug: "dubai",
    name: "Dubai",
    image: "/images/destinations/dubai.jpg",
    alt: "A tandem skydiver in freefall above Palm Jumeirah, Dubai",
    flag: "/flags/1x1/ae.svg",
    altitude: "13,000 ft",
    from: "AED 2,199",
  },
  {
    slug: "indonesia",
    name: "Indonesia",
    image: "/images/destinations/indonesia.jpg",
    alt: "A multi-tiered Balinese temple reflected in a calm lake in Bali, Indonesia",
    flag: "/flags/1x1/id.svg",
  },
  {
    slug: "russia",
    name: "Russia",
    image: "/images/destinations/russia.jpg",
    alt: "Saint Basil’s Cathedral in Moscow, Russia, lit up against the night sky",
    flag: "/flags/1x1/ru.svg",
  },
];

export function DestinationsSection() {
  return (
    <section className="wrap places-block" id="destinations">
      <Rail
        head={<h2>Where to next?</h2>}
        headClassName="places-head"
        rowClassName="places"
        label="Destinations"
      >
        {DESTINATIONS.map((dest) => (
          <ExternalLink
            key={dest.slug}
            href={`${SITE_URL}/destinations/${dest.slug}`}
            className="place"
          >
            <Image
              src={dest.image}
              alt={dest.alt}
              width={400}
              height={640}
              sizes="(max-width: 600px) 44vw, (max-width: 960px) 25vw, 200px"
              className="place-img"
            />
            <div className="place-body">
              <Image
                className="place-flag"
                src={dest.flag}
                alt=""
                width={20}
                height={20}
              />
              <h3 className="place-name">{dest.name}</h3>
              <dl className="place-spec">
                {dest.altitude && (
                  <div>
                    <dt>Altitude</dt>
                    <dd>{dest.altitude}</dd>
                  </div>
                )}
                {dest.from && (
                  <div>
                    <dt>From</dt>
                    <dd>{dest.from}</dd>
                  </div>
                )}
              </dl>
            </div>
          </ExternalLink>
        ))}
      </Rail>
    </section>
  );
}
