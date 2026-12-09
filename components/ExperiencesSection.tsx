import packagesData from "@/data/packages.json";
import { PackageCard, type PackageItem } from "./PackageCard";
import { Rail } from "./Rail";

const EXPERIENCES = (packagesData as PackageItem[]).filter(
  (item) => item.type === "tandem"
);

export function ExperiencesSection() {
  return (
    <section className="wrap block" id="experiences">
      <Rail
        head={
          <div>
            <p className="label">Experiences</p>
            <h2 className="h2">Pick your first jump</h2>
          </div>
        }
        headClassName="block-head"
        rowClassName="courses"
        label="Skydiving experiences"
      >
        {EXPERIENCES.map((item) => (
          <PackageCard key={item.slug} item={item} />
        ))}
      </Rail>
    </section>
  );
}
