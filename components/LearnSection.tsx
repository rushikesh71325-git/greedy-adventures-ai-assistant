import packagesData from "@/data/packages.json";
import { PackageCard, type PackageItem } from "./PackageCard";
import { Rail } from "./Rail";

const COURSES = (packagesData as PackageItem[]).filter(
  (item) => item.type === "course"
);

export function LearnSection() {
  return (
    <section className="wrap block" id="learn">
      <Rail
        head={
          <div>
            <p className="label">Learn</p>
            <h2 className="h2">Ready to jump on your own?</h2>
          </div>
        }
        headClassName="block-head"
        rowClassName="courses"
        label="Skydiving courses"
      >
        {COURSES.map((item) => (
          <PackageCard key={item.slug} item={item} />
        ))}
      </Rail>
    </section>
  );
}
