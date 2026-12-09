import Image from "next/image";
import type { CSSProperties } from "react";
import { ExternalLink } from "./ExternalLink";

export interface PackageInclusion {
  icon: string;
  text: string;
}

export interface PackageItem {
  slug: string;
  type: "tandem" | "course";
  name: string;
  price: number;
  currency: string;
  priceDisplay: string;
  duration: string;
  inclusions: PackageInclusion[];
  location: string;
  flag: string;
  image: string;
  alt: string;
  url: string;
}

export function PackageCard({ item }: { item: PackageItem }) {
  return (
    <ExternalLink href={item.url} className="course">
      <div className="course-img">
        <Image
          src={item.image}
          alt={item.alt}
          width={520}
          height={650}
          sizes="(max-width: 760px) 62vw, (max-width: 960px) 33vw, 240px"
        />
        <span className="course-tag">{item.duration}</span>
      </div>
      <div className="course-body">
        <h3 title={item.name}>{item.name}</h3>
        <div className="course-meta">
          {item.inclusions.map((inc) => (
            <span key={inc.text} title={inc.text}>
              <i
                className="ph"
                style={
                  {
                    "--ph": `url(/icons/ph/${inc.icon}.svg)`,
                  } as CSSProperties
                }
                aria-hidden="true"
              />
              <span className="fit">{inc.text}</span>
            </span>
          ))}
        </div>
        <div className="course-foot">
          <p className="course-price">
            From <strong>{item.priceDisplay}</strong>
          </p>
          <span className="course-loc" title={item.location}>
            <Image
              className="flag"
              src={item.flag}
              alt=""
              width={18}
              height={13}
            />
            <span className="fit">{item.location}</span>
          </span>
        </div>
      </div>
    </ExternalLink>
  );
}
