import { adminClient } from "@/lib/supabase/server";
import { Empty, PageHead, Panel, Table } from "@/components/admin/ui";
import { assertAdminPage } from "@/lib/admin";

export default async function Logs() {
  await assertAdminPage();
  const { data } = await adminClient()!.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <>
      <PageHead title="Activity log" sub="Every change made in the admin panel (last 200)." />
      <Panel>
        {data?.length ? (
          <Table head={["When", "Who", "Action", "Details"]}>
            {data.map((l) => (
              <tr key={l.id}>
                <td className="whitespace-nowrap px-3 py-2 text-[13px] text-muted">{new Date(l.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                <td className="px-3 py-2 text-[13px]">{l.actor_email}</td>
                <td className="px-3 py-2 font-mono text-[12px]">{l.action}</td>
                <td className="max-w-[360px] truncate px-3 py-2 font-mono text-[11px] text-muted" title={JSON.stringify(l.details)}>{JSON.stringify(l.details)}</td>
              </tr>
            ))}
          </Table>
        ) : <Empty>No activity yet.</Empty>}
      </Panel>
    </>
  );
}
