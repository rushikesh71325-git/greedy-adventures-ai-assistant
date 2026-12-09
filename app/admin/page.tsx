import { SignOutButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { requireAdminUser } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
import { ALL_PACKAGES } from "@/lib/packages";

interface BookingRow {
  ref: string;
  package_id: string;
  travel_date: string;
  name: string;
  phone: string;
  note: string | null;
  status: string;
  created_at: string;
}

interface CallbackRow {
  name: string;
  phone: string;
  note: string | null;
  created_at: string;
}

const PACKAGE_NAME_BY_ID = new Map(ALL_PACKAGES.map((p) => [p.slug, p.name]));

const TRAVEL_DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const CREATED_IST_FMT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

function formatTravelDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return TRAVEL_DATE_FMT.format(parsed);
}

function formatCreatedIst(isoStr: string): string {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return isoStr;
  return `${CREATED_IST_FMT.format(parsed)} IST`;
}

function getStatusBadgeClass(status: string): string {
  if (status === "confirmed") return "ga-status-badge ga-status-confirmed";
  if (status === "cancelled") return "ga-status-badge ga-status-cancelled";
  return "ga-status-badge ga-status-pending";
}

async function AdminDashboard() {
  const access = await requireAdminUser();

  if (!access.authorized) {
    return (
      <div className="ga-admin-wrap">
        <header className="ga-admin-head">
          <h1>Not authorised</h1>
          <SignOutButton redirectUrl="/admin/sign-in">
            <button type="button" className="btn btn-light ga-admin-signout">
              Sign out
            </button>
          </SignOutButton>
        </header>
        <p className="ga-admin-empty">
          Your account is signed in, but it does not have admin access.
        </p>
      </div>
    );
  }

  const sql = getSql();
  const [bookingRows, callbackRows] = await Promise.all([
    sql.query(
      `SELECT ref, package_id, travel_date::text AS travel_date, name, phone, note, status, created_at::text AS created_at
       FROM bookings
       ORDER BY created_at DESC
       LIMIT 100`
    ),
    sql.query(
      `SELECT name, phone, note, created_at::text AS created_at
       FROM callbacks
       ORDER BY created_at DESC
       LIMIT 100`
    ),
  ]);

  const bookings = bookingRows as unknown as BookingRow[];
  const callbacks = callbackRows as unknown as CallbackRow[];

  return (
    <div className="ga-admin-wrap">
      <header className="ga-admin-head">
        <h1>Admin</h1>
        <SignOutButton redirectUrl="/admin/sign-in">
          <button type="button" className="btn btn-light ga-admin-signout">
            Sign out
          </button>
        </SignOutButton>
      </header>

      <section className="ga-admin-sec" aria-labelledby="bookingsHeading">
        <h2 id="bookingsHeading">Bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="ga-admin-empty">No bookings yet</p>
        ) : (
          <div className="ga-admin-table-wrap">
            <table className="ga-admin-table">
              <thead>
                <tr>
                  <th scope="col">Ref</th>
                  <th scope="col">Package</th>
                  <th scope="col">Date</th>
                  <th scope="col">Name</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Note</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((row) => (
                  <tr key={row.ref}>
                    <td className="ga-admin-mono">{row.ref}</td>
                    <td>
                      {PACKAGE_NAME_BY_ID.get(row.package_id) ?? row.package_id}
                    </td>
                    <td>{formatTravelDate(row.travel_date)}</td>
                    <td>{row.name}</td>
                    <td>{row.phone}</td>
                    <td className="ga-admin-note">{row.note ?? "—"}</td>
                    <td>
                      <span className={getStatusBadgeClass(row.status)}>
                        {row.status}
                      </span>
                    </td>
                    <td>{formatCreatedIst(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ga-admin-sec" aria-labelledby="callbacksHeading">
        <h2 id="callbacksHeading">Callbacks ({callbacks.length})</h2>
        {callbacks.length === 0 ? (
          <p className="ga-admin-empty">No callbacks yet</p>
        ) : (
          <div className="ga-admin-table-wrap">
            <table className="ga-admin-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Note</th>
                  <th scope="col">Created</th>
                </tr>
              </thead>
              <tbody>
                {callbacks.map((row, index) => (
                  <tr key={`${row.created_at}-${index}`}>
                    <td>{row.name}</td>
                    <td>{row.phone}</td>
                    <td className="ga-admin-note">{row.note ?? "—"}</td>
                    <td>{formatCreatedIst(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <main id="main">
      <Suspense
        fallback={
          <div className="ga-admin-wrap">
            <p className="ga-admin-empty">Loading...</p>
          </div>
        }
      >
        <AdminDashboard />
      </Suspense>
    </main>
  );
}
