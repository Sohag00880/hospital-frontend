const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;

test("OPD completes and reopens patients individually and in bulk", async ({ page }) => {
  const doctorId = "44444444-4444-4444-8444-444444444444";
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  const errors = [], writes = [];
  page.on("pageerror", error => errors.push(error.message));
  const rows = [
    { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", patientName: "Ayesha Patient", status: "booked" },
    { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", patientName: "Bilal Patient", status: "booked" },
    { id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", patientName: "Chaya Patient", status: "completed", completedAt: new Date().toISOString() },
    { id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", patientName: "Cancelled Patient", status: "cancelled" },
  ].map((row, index) => ({ ...row, doctorId, doctorName: "Dr Test", date, mrn: String(index + 1).padStart(6, "0"), ageYears: 30, gender: "female", visitType: "new", amount: "500.00", createdAt: new Date().toISOString(), revision: 1, checkedInAt: ["booked", "completed"].includes(row.status) ? new Date().toISOString() : null }));
  await page.route("**/api/v1/**", async route => {
    const request = route.request(), url = new URL(request.url()), path = url.pathname.replace(/^.*\/api\/v1/, "");
    const send = (data, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify({ success: status === 200, data }) });
    if (path.startsWith("/auth/")) return send({ user: { id: "11111111-1111-4111-8111-111111111111", tenantId: "22222222-2222-4222-8222-222222222222", fullName: "OPD Staff" }, accessToken: "fixture", permissions: ["appointment.view", "appointment.update"], roles: ["tenant_admin"], isPlatformAdmin: false });
    if (path === "/branding/appearance") return send({ displayName: "Hospital" });
    if (path === "/appointments/doctors") return send([{ id: doctorId, fullName: "Dr Test" }]);
    if (path === "/appointments/schedules") return send([]);
    if (path === "/appointments/opd" && request.method() === "GET") {
      const search = (url.searchParams.get("search") || "").toLowerCase();
      const items = rows.filter(row => row.checkedInAt && (!search || `${row.patientName} ${row.mrn}`.toLowerCase().includes(search)));
      const counts = {}, amounts = {};
      for (const row of items) { counts[row.status] = (counts[row.status] || 0) + 1; amounts[row.status] = { amount: String(counts[row.status] * 500) }; }
      return send({ items, total: items.length, counts, amounts, page: 1, pageSize: 20 });
    }
    if (request.method() === "POST" && path.startsWith("/appointments/")) {
      const body = request.postDataJSON(), operation = path.split("/").at(-1), row = rows.find(item => path.includes(item.id));
      writes.push({ path, body });
      if (!row) return send(null, 404);
      if (operation === "complete") { row.status = "completed"; row.completedAt = new Date().toISOString(); }
      else if (operation === "reopen") { row.status = "booked"; row.completedAt = null; }
      else return send(null, 404);
      row.revision++;
      return send(row);
    }
    return send(null);
  });
  await page.goto("/opd");
  await expect(page.getByRole("button", { name: /print|save pdf/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Live queue|In consultation|Waiting/i })).toHaveCount(0);
  await expect(page.getByRole("row").filter({ hasText: "Ayesha Patient" })).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "Cancelled Patient" })).toHaveCount(0);

  await page.getByRole("row").filter({ hasText: "Ayesha Patient" }).getByRole("button", { name: "Complete", exact: true }).click();
  await expect(page.getByRole("row").filter({ hasText: "Ayesha Patient" }).getByText("Completed")).toBeVisible();
  await page.getByRole("row").filter({ hasText: "Chaya Patient" }).getByRole("button", { name: "Mark incomplete", exact: true }).click();
  await expect(page.getByRole("row").filter({ hasText: "Chaya Patient" }).getByText("Incomplete")).toBeVisible();

  await page.getByRole("button", { name: "Select all incomplete" }).click();
  await page.getByRole("button", { name: "Complete selected" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Ayesha Patient" }).getByText("Completed")).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "Bilal Patient" }).getByText("Completed")).toBeVisible();

  await page.getByRole("button", { name: "Select all completed" }).click();
  await page.getByRole("button", { name: "Mark selected incomplete" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Chaya Patient" }).getByText("Incomplete")).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
  expect(writes.filter(write => write.path.endsWith("/complete"))).toHaveLength(3);
  expect(writes.filter(write => write.path.endsWith("/reopen"))).toHaveLength(3);
  expect(errors).toEqual([]);
});
