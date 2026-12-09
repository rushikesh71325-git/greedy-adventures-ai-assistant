import Image from "next/image";
import type { CSSProperties } from "react";
import type { PackageItem } from "@/lib/packages";
import { ExternalLink } from "./ExternalLink";

export type { PackageInclusion, PackageItem } from "@/lib/packages";

export function PackageCard({
  item,
  inChat = false,
}: {
  item: PackageItem;
  inChat?: boolean;
}) {
  const imageAlt = item.alt || `${item.name} in ${item.location}`;

  const body = (
    <>
      <div className="course-img">
        <Image
          src={item.image}
          alt={imageAlt}
          width={520}
          height={650}
          sizes={
            inChat
              ? "(max-width: 600px) 85vw, 340px"
              : "(max-width: 760px) 62vw, (max-width: 960px) 33vw, 240px"
          }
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

        {inChat && item.included && item.included.length > 0 && (
          <ul className="ga-card-included">
            {item.included.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}

        {inChat && item.destinationCardPrice && (
          <p className="ga-card-conflict">
            Homepage card lists {item.destinationCardPrice}
            {item.destinationCardAltitude
              ? ` (${item.destinationCardAltitude})`
              : ""}
            ; package page lists {item.priceDisplay}.
          </p>
        )}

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

        {inChat && (
          <ExternalLink
            href={item.url}
            className="ga-card-link"
            aria-label={`View ${item.name} on the Greedy Adventures site`}
          >
            View
          </ExternalLink>
        )}
      </div>
    </>
  );

  if (inChat) {
    return <div className="course ga-chat-pkg">{body}</div>;
  }

  return (
    <ExternalLink href={item.url} className="course">
      {body}
    </ExternalLink>
  );
}
