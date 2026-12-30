import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Edit2, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Form,
  FormField,
  FormLabel,
  Input,
  Pagination,
  SearchBar,
  Skeleton,
  useToast
} from "../../../shared/components";
import { api, type ApiClient } from "../../../shared/services";

const emptyClient: Omit<ApiClient, "id"> = {
  name: "",
  industry: "",
  website: "",
  isPublished: false
};

export default function ClientsPanel() {
  const toast = useToast();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [form, setForm] = useState<Omit<ApiClient, "id"> | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "clients", page, search],
    queryFn: () => api.clients({ page, search: search || undefined })
  });

  const saveMut = useMutation({
    mutationFn: (d: Omit<ApiClient, "id">) => {
      const payload = { ...d, website: d.website?.trim() ? d.website.trim() : null };
      return editId
        ? api.updateClient(editId, payload as Partial<Omit<ApiClient, "id">>)
        : api.createClient(payload as Omit<ApiClient, "id">);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "clients"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      setForm(null);
      setEditId(null);
      toast("success", editId ? "Client updated." : "Client added.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Save failed.")
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.deleteClient(id),
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ["admin", "clients"] });
      void qc.invalidateQueries({ queryKey: ["public-content"] });
      toast("success", "Client deleted.");
    },
    onError: (e) => toast("error", e instanceof Error ? e.message : "Delete failed.")
  });

  const openEdit = (c: ApiClient) => {
    setEditId(c.id);
    setForm({
      name: c.name,
      industry: c.industry,
      website: c.website ?? "",
      isPublished: c.isPublished
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form || !form.name.trim() || !form.industry.trim()) {
      toast("error", "Name and industry are required.");
      return;
    }
    saveMut.mutate(form);
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSearch={(v) => {
            setSearch(v);
            setPage(1);
          }}
        />
        <Button
          type="button"
          className="gap-2"
          onClick={() => {
            setEditId(null);
            setForm({ ...emptyClient });
          }}
        >
          <Plus size={16} /> New Client
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState icon={Building2} title="Could not load clients" message="Check your connection and try again.">
          <Button onClick={() => void refetch()}>Retry</Button>
        </EmptyState>
      ) : !data?.data?.length ? (
        <EmptyState
          icon={Building2}
          title="No clients yet"
          message="Add client names displayed in the trust strip on /work."
        />
      ) : (
        <div className="grid gap-3">
          {data.data.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-surface p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink">{c.name}</p>
                  <Badge variant={c.isPublished ? "green" : "gray"}>{c.isPublished ? "Published" : "Draft"}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {c.industry}
                  {c.website ? ` · ${c.website}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" type="button" onClick={() => openEdit(c)} aria-label="Edit client">
                  <Edit2 size={15} />
                </Button>
                <Button variant="outline" type="button" onClick={() => setDeleteId(c.id)} aria-label="Delete client">
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          ))}
          <Pagination page={page} total={data.total} limit={data.limit} onPage={setPage} />
        </div>
      )}

      <Dialog open={form !== null} onClose={() => setForm(null)} title={editId ? "Edit Client" : "New Client"}>
        {form && (
          <Form onSubmit={handleSubmit} className="grid gap-4">
            <FormField name="name">
              <FormLabel required>Client Name</FormLabel>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </FormField>
            <FormField name="industry">
              <FormLabel required>Industry</FormLabel>
              <Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} required />
            </FormField>
            <FormField name="website">
              <FormLabel>Website URL</FormLabel>
              <Input
                type="url"
                placeholder="https://example.com"
                value={form.website ?? ""}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </FormField>
            <Checkbox
              checked={form.isPublished}
              label="Published"
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" type="button" onClick={() => setForm(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saveMut.isPending}>
                Save
              </Button>
            </div>
          </Form>
        )}
      </Dialog>

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Client?"
        description="This will permanently remove this client from the database."
        loading={deleteMut.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
      />
    </div>
  );
}
