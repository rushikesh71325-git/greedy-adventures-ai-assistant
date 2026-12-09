import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function AdminSignInPage() {
  return (
    <main id="main" className="ga-admin-signin">
      <Suspense fallback={<p>Loading...</p>}>
        <SignIn
          path="/admin/sign-in"
          fallbackRedirectUrl="/admin"
          appearance={{
            elements: {
              footer: { display: "none" },
            },
          }}
        />
      </Suspense>
    </main>
  );
}
